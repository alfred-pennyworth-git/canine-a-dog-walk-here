#!/usr/bin/env python3
"""Trial server: serves dist/ and the same API as worker.js (Cloudflare), with SQLite in place of D1.

Run: python3 trial_server.py [port]   (listens on 127.0.0.1; default port 8492)
Data: ~/.local/share/dogwalk/ (dogwalk.db, vapid.pem), or the folder in DOGWALK_DATA.
Snake reports are a spot and a time, dropped after 24 hours. Alerts: a thread sends due ones every minute.
"""
import hashlib, json, os, re, secrets, sqlite3, sys, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

import webpush

ROOT = Path(__file__).parent / "dist"
DATA = Path(os.environ.get("DOGWALK_DATA") or Path.home() / ".local" / "share" / "dogwalk")
DAY = 86400_000
BOXES = [(-38.95, -38.2, 145.0, 146.0), (-38.60, -38.10, 144.60, 145.30)]  # Bass Coast, Mornington Peninsula
SUBJECT = "mailto:canineadogwalkhere@proton.me"
PUSH_HOSTS = re.compile(r"(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$")
SCHEMA = """
CREATE TABLE IF NOT EXISTS snakes (id TEXT PRIMARY KEY, lat REAL, lng REAL, t INTEGER, gone INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS subs (id TEXT PRIMARY KEY, endpoint TEXT, p256dh TEXT, auth TEXT, updated INTEGER);
CREATE TABLE IF NOT EXISTS alerts (sub TEXT, at INTEGER, title TEXT, body TEXT, url TEXT, tag TEXT);
CREATE INDEX IF NOT EXISTS alerts_at ON alerts (at);
CREATE INDEX IF NOT EXISTS alerts_sub ON alerts (sub);
CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, t INTEGER, n INTEGER);
"""
TEST_PUSH = os.environ.get("DOGWALK_TEST_PUSH") == "1"  # tests only: allow a fake push service on 127.0.0.1
TICK = float(os.environ.get("DOGWALK_TICK") or 60)
lock = threading.Lock()
DATA.mkdir(parents=True, exist_ok=True)
db = sqlite3.connect(DATA / "dogwalk.db", check_same_thread=False, isolation_level=None)
db.row_factory = sqlite3.Row
db.executescript(SCHEMA)
try:  # added later: a hash of the reporter's removal key
    db.execute("ALTER TABLE snakes ADD COLUMN del TEXT")
except sqlite3.OperationalError:
    pass
VAPID = webpush.load_or_make_key(DATA / "vapid.pem")
VAPID_PUB = webpush.b64u(webpush.raw_public(VAPID))


def now_ms():
    return int(time.time() * 1000)


def clean(s, n):
    return re.sub(r"[\x00-\x1f<>]", "", str(s if s is not None else "")).strip()[:n]


def allow(key, most, window_ms):
    """At most `most` actions per window for one key (a hash of the connection, never the address)."""
    t = now_ms()
    row = db.execute("SELECT t, n FROM hits WHERE k = ?", (key,)).fetchone()
    if row and t - row["t"] < window_ms:
        if row["n"] >= most:
            return False
        db.execute("UPDATE hits SET n = n + 1 WHERE k = ?", (key,))
        return True
    db.execute("INSERT OR REPLACE INTO hits (k, t, n) VALUES (?, ?, 1)", (key, t))
    return True


def tick():
    """Send due alerts and tidy up. Same rules as worker.js."""
    t = now_ms()
    with lock:
        rows = db.execute("SELECT a.rowid AS rid, a.sub, a.at, a.title, a.body, a.url, a.tag, s.endpoint, s.p256dh, s.auth "
                          "FROM alerts a JOIN subs s ON s.id = a.sub WHERE a.at <= ? ORDER BY a.at LIMIT 300", (t,)).fetchall()
    by_sub = {}
    for r in rows:
        by_sub.setdefault(r["sub"], []).append(r)
    done, dead = [], []
    for sub, items in list(by_sub.items())[:40]:
        if len(items) == 1:
            msg = {k: items[0][k] for k in ("title", "body", "url", "tag")}
        else:
            msg = {"title": f"Dog rules change tomorrow at {len(items)} saved places",
                   "body": ", ".join(re.sub(r"^Rules change tomorrow at ", "", r["title"]) for r in items), "url": "./", "tag": "season"}
        status = webpush.send(dict(items[0]), msg, VAPID, SUBJECT)
        print(f"alert to {urlsplit(items[0]['endpoint']).netloc}: {status}", flush=True)
        if status in (404, 410):
            dead.append(sub)
        elif 200 <= status < 300 or t - items[0]["at"] > 12 * 3600_000:
            done += [r["rid"] for r in items]
    with lock:
        for rid in done:
            db.execute("DELETE FROM alerts WHERE rowid = ?", (rid,))
        for sub in dead:
            db.execute("DELETE FROM alerts WHERE sub = ?", (sub,))
            db.execute("DELETE FROM subs WHERE id = ?", (sub,))
        db.execute("DELETE FROM snakes WHERE t < ?", (t - DAY,))
        db.execute("DELETE FROM hits WHERE t < ?", (t - DAY,))
        db.execute("DELETE FROM alerts WHERE at < ?", (t - 2 * DAY,))
        db.execute("DELETE FROM alerts WHERE sub IN (SELECT id FROM subs WHERE updated < ?)", (t - 400 * DAY,))
        db.execute("DELETE FROM subs WHERE updated < ?", (t - 400 * DAY,))


def sender():
    while True:
        try:
            tick()
        except Exception as e:  # keep the thread alive; the next minute retries
            print("tick failed:", e, flush=True)
        time.sleep(TICK)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_json(self, body, status=200):
        raw = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def who(self):
        ip = self.headers.get("X-Forwarded-For") or self.client_address[0]
        return hashlib.sha256((ip + time.strftime("%Y-%m-%d", time.gmtime())).encode()).hexdigest()[:16]

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/snakes":
            with lock:
                rows = db.execute("SELECT id, lat, lng, t, gone FROM snakes WHERE t > ? ORDER BY t DESC LIMIT 200", (now_ms() - DAY,)).fetchall()
            return self.send_json({"reports": [dict(r) for r in rows]})
        if path == "/api/alerts/key":
            return self.send_json({"key": VAPID_PUB})
        if path.startswith("/api/"):
            return self.send_json({"error": "Not found"}, 404)
        if self.headers.get("Range") and self.send_range():
            return
        return super().do_GET()

    def send_range(self):
        """Byte ranges, which the map library uses to read the map file (Cloudflare does this itself)."""
        path = Path(self.translate_path(self.path))
        m = re.fullmatch(r"bytes=(\d+)-(\d*)", self.headers.get("Range", "").strip())
        if not m or not path.is_file():
            return False
        size = path.stat().st_size
        start, end = int(m[1]), min(int(m[2]) if m[2] else size - 1, size - 1)
        if start >= size or end < start:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return True
        with open(path, "rb") as f:
            f.seek(start)
            body = f.read(end - start + 1)
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(str(path)))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        self.wfile.write(body)
        return True

    def do_POST(self):
        path = self.path.split("?")[0]
        try:
            body = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 64000)) or b"{}")
            if not isinstance(body, dict):
                raise ValueError
        except ValueError:
            return self.send_json({"error": "Bad request"}, 400)
        who = self.who()
        with lock:
            if path == "/api/snakes":
                try:
                    lat, lng = float(body.get("lat")), float(body.get("lng"))
                except (TypeError, ValueError):
                    return self.send_json({"error": "Bad request"}, 400)
                if not any(B[0] < lat < B[1] and B[2] < lng < B[3] for B in BOXES):
                    return self.send_json({"error": "That spot is outside Bass Coast and the Mornington Peninsula."}, 400)
                if not allow("s:" + who, 1, 120_000):
                    return self.send_json({"error": "Please wait a few minutes before sending another report."}, 429)
                report = {"id": secrets.token_hex(6), "lat": round(lat, 5), "lng": round(lng, 5), "t": now_ms(), "gone": 0}
                key = secrets.token_hex(16)  # the reporter's phone keeps it to remove its own report; only the hash is stored
                db.execute("INSERT INTO snakes (id, lat, lng, t, gone, del) VALUES (?, ?, ?, ?, 0, ?)",
                           (report["id"], report["lat"], report["lng"], report["t"], hashlib.sha256(key.encode()).hexdigest()))
                return self.send_json({**report, "key": key}, 201)
            m = re.fullmatch(r"/api/snakes/([a-z0-9-]{1,40})/gone", path)
            if m:
                key = body.get("key")
                if isinstance(key, str) and len(key) <= 64:
                    if db.execute("DELETE FROM snakes WHERE id = ? AND del = ?", (m[1], hashlib.sha256(key.encode()).hexdigest())).rowcount:
                        return self.send_json({"ok": True, "removed": True})
                if not allow(f"g:{who}:{m[1]}", 1, DAY):
                    return self.send_json({"ok": True, "already": True})
                db.execute("UPDATE snakes SET gone = gone + 1 WHERE id = ?", (m[1],))
                db.execute("DELETE FROM snakes WHERE id = ? AND gone >= 2", (m[1],))
                left = db.execute("SELECT id FROM snakes WHERE id = ?", (m[1],)).fetchone()
                return self.send_json({"ok": True, "removed": not left})
            if path in ("/api/alerts", "/api/alerts/remove"):
                if not allow("a:" + who, 30, 3600_000):
                    return self.send_json({"error": "Too many changes. Try again in an hour."}, 429)
                sub = body.get("sub") if isinstance(body.get("sub"), dict) else {}
                endpoint = str(sub.get("endpoint") or "")
                test_ok = TEST_PUSH and endpoint.startswith("http://127.0.0.1:")
                if not test_ok and (not endpoint.startswith("https://") or not PUSH_HOSTS.search(urlsplit(endpoint).hostname or "")):
                    return self.send_json({"error": "This phone's notification service is not supported."}, 400)
                sid = hashlib.sha256(endpoint.encode()).hexdigest()[:32]
                if path == "/api/alerts/remove":
                    db.execute("DELETE FROM alerts WHERE sub = ?", (sid,))
                    db.execute("DELETE FROM subs WHERE id = ?", (sid,))
                    return self.send_json({"ok": True})
                keys = sub.get("keys") if isinstance(sub.get("keys"), dict) else {}
                p256dh, auth = clean(keys.get("p256dh"), 120), clean(keys.get("auth"), 40)
                if not re.fullmatch(r"[\w-]{80,100}", p256dh) or not re.fullmatch(r"[\w-]{16,30}", auth):
                    return self.send_json({"error": "Bad request"}, 400)
                t = now_ms()
                items = []
                for i in (body.get("items") if isinstance(body.get("items"), list) else [])[:60]:
                    if not isinstance(i, dict):
                        continue
                    try:
                        at = round(float(i.get("at")))
                    except (TypeError, ValueError):
                        continue
                    url = i.get("url") if isinstance(i.get("url"), str) and re.fullmatch(r"#[\w-]{1,40}", i.get("url")) else "./"
                    item = (sid, at, clean(i.get("title"), 90), clean(i.get("body"), 240), url, clean(i.get("tag"), 40))
                    if t - 3600_000 < at < t + 400 * DAY and item[2]:
                        items.append(item)
                db.execute("INSERT OR REPLACE INTO subs (id, endpoint, p256dh, auth, updated) VALUES (?, ?, ?, ?, ?)", (sid, endpoint, p256dh, auth, t))
                db.execute("DELETE FROM alerts WHERE sub = ?", (sid,))
                db.executemany("INSERT INTO alerts (sub, at, title, body, url, tag) VALUES (?, ?, ?, ?, ?, ?)", items)
                return self.send_json({"ok": True, "count": len(items)})
        return self.send_json({"error": "Not found"}, 404)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8492
    threading.Thread(target=sender, daemon=True).start()
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
