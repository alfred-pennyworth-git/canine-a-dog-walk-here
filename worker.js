// Cloudflare Worker for Canine a Dog Walk Here?
// Files in dist/ are served by Cloudflare directly (this code never runs for them). This code answers /api/:
//   snake sightings (public for 24 hours: a spot and a time only), and alerts for saved places
//   (the phone sends its push address and the times; a cron every 5 minutes sends what is due).
// Storage: D1 database bound as DB. Tables are created on first use. trial_server.py is the same API in Python.
import { newVapidJwk, sendPush, vapidKeys } from './push.js';

const DAY = 86400e3;
const BOX = { s: -38.95, n: -38.2, w: 145.0, e: 146.0 };
const SUBJECT = 'mailto:canineadogwalkhere@proton.me';
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS snakes (id TEXT PRIMARY KEY, lat REAL, lng REAL, t INTEGER, gone INTEGER DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS subs (id TEXT PRIMARY KEY, endpoint TEXT, p256dh TEXT, auth TEXT, updated INTEGER)',
  'CREATE TABLE IF NOT EXISTS alerts (sub TEXT, at INTEGER, title TEXT, body TEXT, url TEXT, tag TEXT)',
  'CREATE INDEX IF NOT EXISTS alerts_at ON alerts (at)',
  'CREATE INDEX IF NOT EXISTS alerts_sub ON alerts (sub)',
  'CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, t INTEGER, n INTEGER)',
  'CREATE TABLE IF NOT EXISTS config (k TEXT PRIMARY KEY, v TEXT)'
];

let ready = null;
const setup = env => (ready ??= env.DB.batch(SCHEMA.map(s => env.DB.prepare(s)))
  // added later: a hash of the reporter's removal key (errors harmlessly once the column exists)
  .then(() => env.DB.prepare('ALTER TABLE snakes ADD COLUMN del TEXT').run().catch(() => {}))
  .catch(e => { ready = null; throw e; }));
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

// At most `max` actions per `win` ms for one key (keys hold a hash of the connection, never the address).
async function allow(env, key, max, win) {
  const now = Date.now();
  const row = await env.DB.prepare('SELECT t, n FROM hits WHERE k = ?').bind(key).first();
  if (row && now - row.t < win) {
    if (row.n >= max) return false;
    await env.DB.prepare('UPDATE hits SET n = n + 1 WHERE k = ?').bind(key).run();
    return true;
  }
  await env.DB.prepare('INSERT OR REPLACE INTO hits (k, t, n) VALUES (?, ?, 1)').bind(key, now).run();
  return true;
}

let vapid = null;
async function getVapid(env) {
  if (vapid) return vapid;
  let row = await env.DB.prepare("SELECT v FROM config WHERE k = 'vapid'").first();
  if (!row) {
    await env.DB.prepare("INSERT OR IGNORE INTO config (k, v) VALUES ('vapid', ?)").bind(JSON.stringify(await newVapidJwk())).run();
    row = await env.DB.prepare("SELECT v FROM config WHERE k = 'vapid'").first();
  }
  return (vapid = await vapidKeys(JSON.parse(row.v)));
}

// A random secret that changes every day, so the scrambled connection codes used against spam can't be turned
// back into internet addresses (a plain hash of an address and the date could be, by trying every address).
let salt = null;
async function daySalt(env) {
  const d = new Date().toISOString().slice(0, 10);
  if (salt?.d === d) return salt.s;
  const row = await env.DB.prepare("SELECT v FROM config WHERE k = 'salt'").first();
  let v = row ? JSON.parse(row.v) : null;
  if (!v || v.d !== d) {
    v = { d, s: [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join('') };
    await env.DB.prepare("INSERT OR REPLACE INTO config (k, v) VALUES ('salt', ?)").bind(JSON.stringify(v)).run();
  }
  return (salt = v).s;
}

async function api(request, env, path) {
  await setup(env);
  const who = (await sha((await daySalt(env)) + (request.headers.get('cf-connecting-ip') || ''))).slice(0, 16);

  if (request.method === 'GET' && path === '/api/snakes') {
    const { results } = await env.DB.prepare('SELECT id, lat, lng, t, gone FROM snakes WHERE t > ? ORDER BY t DESC LIMIT 200').bind(Date.now() - DAY).all();
    return json({ reports: results });
  }
  if (request.method === 'GET' && path === '/api/alerts/key') return json({ key: (await getVapid(env)).pub });
  if (request.method !== 'POST') return json({ error: 'Not found' }, 404);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }

  if (path === '/api/snakes') {
    const lat = +body.lat, lng = +body.lng;
    if (!(lat > BOX.s && lat < BOX.n && lng > BOX.w && lng < BOX.e)) return json({ error: 'That spot is outside Bass Coast.' }, 400);
    if (!(await allow(env, 's:' + who, 1, 120e3))) return json({ error: 'Please wait a few minutes before sending another report.' }, 429);
    const report = { id: crypto.randomUUID().slice(0, 12), lat: Math.round(lat * 1e5) / 1e5, lng: Math.round(lng * 1e5) / 1e5, t: Date.now(), gone: 0 };
    // the reporter's phone keeps this key so it can remove its own report at once; only its hash is stored
    const key = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
    await env.DB.prepare('INSERT INTO snakes (id, lat, lng, t, gone, del) VALUES (?, ?, ?, ?, 0, ?)').bind(report.id, report.lat, report.lng, report.t, await sha(key)).run();
    return json({ ...report, key }, 201);
  }
  const gone = path.match(/^\/api\/snakes\/([a-z0-9-]{1,40})\/gone$/);
  if (gone) {
    // the reporter (with its key) removes it at once; anyone else adds a vote, and two votes remove it
    if (typeof body.key === 'string' && body.key.length <= 64) {
      const r = await env.DB.prepare('DELETE FROM snakes WHERE id = ? AND del = ?').bind(gone[1], await sha(body.key)).run();
      if (r.meta?.changes) return json({ ok: true, removed: true });
    }
    if (!(await allow(env, `g:${who}:${gone[1]}`, 1, DAY))) return json({ ok: true, already: true });
    await env.DB.batch([env.DB.prepare('UPDATE snakes SET gone = gone + 1 WHERE id = ?').bind(gone[1]),
      env.DB.prepare('DELETE FROM snakes WHERE id = ? AND gone >= 2').bind(gone[1])]);
    const left = await env.DB.prepare('SELECT id FROM snakes WHERE id = ?').bind(gone[1]).first();
    return json({ ok: true, removed: !left });
  }

  if (path === '/api/alerts' || path === '/api/alerts/remove') {
    if (!(await allow(env, 'a:' + who, 30, 3600e3))) return json({ error: 'Too many changes. Try again in an hour.' }, 429);
    const sub = body.sub || {};
    let host = '';
    try { host = new URL(sub.endpoint).hostname; } catch {}
    if (!/^https:/.test(sub.endpoint || '') || !PUSH_HOSTS.test(host)) return json({ error: 'This phone\'s notification service is not supported.' }, 400);
    const id = (await sha(sub.endpoint)).slice(0, 32);
    if (path === '/api/alerts/remove') {
      await env.DB.batch([env.DB.prepare('DELETE FROM alerts WHERE sub = ?').bind(id), env.DB.prepare('DELETE FROM subs WHERE id = ?').bind(id)]);
      return json({ ok: true });
    }
    const p256dh = clean(sub.keys?.p256dh, 120), auth = clean(sub.keys?.auth, 40);
    if (!/^[\w-]{80,100}$/.test(p256dh) || !/^[\w-]{16,30}$/.test(auth)) return json({ error: 'Bad request' }, 400);
    const now = Date.now();
    const items = (Array.isArray(body.items) ? body.items : []).slice(0, 60)
      .map(i => ({ at: Math.round(+i.at), title: clean(i.title, 90), body: clean(i.body, 240), url: /^#[\w-]{1,40}$/.test(i.url) ? i.url : './', tag: clean(i.tag, 40) }))
      .filter(i => i.at > now - 3600e3 && i.at < now + 400 * DAY && i.title);
    await env.DB.batch([
      env.DB.prepare('INSERT OR REPLACE INTO subs (id, endpoint, p256dh, auth, updated) VALUES (?, ?, ?, ?, ?)').bind(id, sub.endpoint, p256dh, auth, now),
      env.DB.prepare('DELETE FROM alerts WHERE sub = ?').bind(id),
      ...items.map(i => env.DB.prepare('INSERT INTO alerts (sub, at, title, body, url, tag) VALUES (?, ?, ?, ?, ?, ?)').bind(id, i.at, i.title, i.body, i.url, i.tag))
    ]);
    return json({ ok: true, count: items.length });
  }
  return json({ error: 'Not found' }, 404);
}

// Every 5 minutes: send due alerts (at most 40 phones a run, the free plan's limit is 50 outside requests), tidy up.
async function tick(env) {
  await setup(env);
  const now = Date.now();
  const { results } = await env.DB.prepare(
    'SELECT a.rowid AS rid, a.sub, a.at, a.title, a.body, a.url, a.tag, s.endpoint, s.p256dh, s.auth FROM alerts a JOIN subs s ON s.id = a.sub WHERE a.at <= ? ORDER BY a.at LIMIT 300'
  ).bind(now).all();
  const bySub = new Map();
  for (const r of results) (bySub.get(r.sub) || bySub.set(r.sub, []).get(r.sub)).push(r);
  const keys = bySub.size ? await getVapid(env) : null;
  const done = [], dead = [];
  for (const [sub, list] of [...bySub].slice(0, 40)) {
    const msg = list.length === 1 ? { title: list[0].title, body: list[0].body, url: list[0].url, tag: list[0].tag }
      : { title: `Dog rules change tomorrow at ${list.length} saved places`, body: list.map(r => r.title.replace(/^Rules change tomorrow at /, '')).join(', '), url: './', tag: 'season' };
    let status = 0;
    try { status = await sendPush(list[0], msg, keys, SUBJECT); } catch {}
    if (status === 404 || status === 410) dead.push(sub);
    else if ((status >= 200 && status < 300) || now - list[0].at > 12 * 3600e3) done.push(...list.map(r => r.rid)); // else retry next run
  }
  const stmts = [
    ...done.map(rid => env.DB.prepare('DELETE FROM alerts WHERE rowid = ?').bind(rid)),
    ...dead.flatMap(id => [env.DB.prepare('DELETE FROM alerts WHERE sub = ?').bind(id), env.DB.prepare('DELETE FROM subs WHERE id = ?').bind(id)]),
    env.DB.prepare('DELETE FROM snakes WHERE t < ?').bind(now - DAY),
    env.DB.prepare('DELETE FROM hits WHERE t < ?').bind(now - DAY),
    env.DB.prepare('DELETE FROM alerts WHERE at < ?').bind(now - 2 * DAY),
    env.DB.prepare('DELETE FROM alerts WHERE sub IN (SELECT id FROM subs WHERE updated < ?)').bind(now - 400 * DAY),
    env.DB.prepare('DELETE FROM subs WHERE updated < ?').bind(now - 400 * DAY)
  ];
  await env.DB.batch(stmts);
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    // Visit count: one POST per app open. Stores a day total per country and nothing else (no address, cookie or ID).
    if (path === '/api/open') {
      if (request.method !== 'POST') return new Response(null, { status: 405 });
      try { env.OPENS?.writeDataPoint({ indexes: [new Date().toISOString().slice(0, 10)], blobs: [request.cf?.country || '??'], doubles: [1] }); } catch (e) { console.error(e); }
      return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
    }
    if (path.startsWith('/api/')) {
      if (!env.DB) return json({ error: 'The database is not set up yet.' }, 503);
      try { return await api(request, env, path); } catch (e) { console.error(e); return json({ error: 'Something went wrong. Try again soon.' }, 500); }
    }
    return env.ASSETS.fetch(request);
  },
  async scheduled(event, env, ctx) {
    if (env.DB) ctx.waitUntil(tick(env));
  }
};
