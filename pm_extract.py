#!/usr/bin/env python3
"""Cut a bounding box out of a remote PMTiles v3 archive using only the Python standard library.

Same job as `pmtiles extract`, for machines without that tool.
  python3 pm_extract.py SOURCE_URL OUT.pmtiles west,south,east,north [maxzoom]
"""
import gzip, json, math, struct, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor


def get(url, off, n):
    req = urllib.request.Request(url, headers={"Range": f"bytes={off}-{off + n - 1}", "User-Agent": "canine-a-dog-walk-here map build"})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception:
            if attempt == 4:
                raise


def varint(b, i):
    x = s = 0
    while True:
        c = b[i]; i += 1
        x |= (c & 0x7F) << s
        if c < 0x80:
            return x, i
        s += 7


def enc(x):
    out = bytearray()
    while x >= 0x80:
        out.append((x & 0x7F) | 0x80); x >>= 7
    out.append(x)
    return bytes(out)


def read_dir(raw, comp):
    b = gzip.decompress(raw) if comp == 2 else raw
    n, i = varint(b, 0)
    ids, runs, lens, offs = [], [], [], []
    last = 0
    for _ in range(n):
        d, i = varint(b, i); last += d; ids.append(last)
    for _ in range(n):
        v, i = varint(b, i); runs.append(v)
    for _ in range(n):
        v, i = varint(b, i); lens.append(v)
    prev = None
    for k in range(n):
        v, i = varint(b, i)
        offs.append(v - 1 if v else prev[0] + prev[1])
        prev = (offs[-1], lens[k])
    return list(zip(ids, offs, lens, runs))


def write_dir(entries):
    b = bytearray(enc(len(entries)))
    last = 0
    for e in entries:
        b += enc(e[0] - last); last = e[0]
    for e in entries:
        b += enc(e[3])
    for e in entries:
        b += enc(e[2])
    prev = None
    for e in entries:
        b += enc(0 if prev and e[1] == prev[1] + prev[2] else e[1] + 1)
        prev = e
    return gzip.compress(bytes(b), 9)


def tile_id(z, x, y):
    acc = ((1 << (2 * z)) - 1) // 3
    n = 1 << z
    d = 0
    s = n // 2
    while s > 0:
        rx = 1 if x & s else 0
        ry = 1 if y & s else 0
        d += s * s * ((3 * rx) ^ ry)
        if ry == 0:
            if rx == 1:
                x = n - 1 - x; y = n - 1 - y
            x, y = y, x
        s //= 2
    return acc + d


def xy(lon, lat, z):
    n = 1 << z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return min(max(x, 0), n - 1), min(max(y, 0), n - 1)


def main():
    url, out, bbox = sys.argv[1], sys.argv[2], [float(v) for v in sys.argv[3].split(",")]
    maxz = int(sys.argv[4]) if len(sys.argv) > 4 else 15
    h = get(url, 0, 16384)
    assert h[:7] == b"PMTiles" and h[7] == 3
    f = lambda o: struct.unpack_from("<Q", h, o)[0]
    root_o, root_l, meta_o, meta_l, leaf_o, leaf_l, data_o = f(8), f(16), f(24), f(32), f(40), f(48), f(56)
    icomp, tcomp, ttype = h[97], h[98], h[99]
    root = read_dir(h[root_o:root_o + root_l], icomp)
    meta = h[meta_o:meta_o + meta_l] if meta_o + meta_l <= len(h) else get(url, meta_o, meta_l)
    leaves = {}

    def find(entries, tid):
        lo, hi = 0, len(entries) - 1
        while lo <= hi:
            m = (lo + hi) // 2
            if entries[m][0] <= tid:
                lo = m + 1
            else:
                hi = m - 1
        return hi

    def lookup(tid):
        entries = root
        for _ in range(4):
            i = find(entries, tid)
            if i < 0:
                return None
            e = entries[i]
            if e[3] > 0:
                return e if tid < e[0] + e[3] else None
            key = e[1]
            if key not in leaves:
                leaves[key] = read_dir(get(url, leaf_o + e[1], e[2]), icomp)
            entries = leaves[key]
        return None

    w, s, e_, n = bbox
    want = []
    for z in range(maxz + 1):
        x0, y1 = xy(w, s, z); x1, y0 = xy(e_, n, z)
        want += [tile_id(z, x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    want.sort()
    print(len(want), "tiles wanted", file=sys.stderr)
    found = []
    for t in want:  # sequential: leaf directories are cached, so most lookups cost nothing
        e = lookup(t)
        if e:
            found.append((t, e[1], e[2]))
    print(len(found), "tiles exist,", len(leaves), "leaf directories read", file=sys.stderr)
    uniq = {}
    for _, o, l in found:
        uniq.setdefault((o, l), None)
    blobs = list(uniq)
    with ThreadPoolExecutor(12) as ex:
        data = list(ex.map(lambda k: get(url, data_o + k[0], k[1]), blobs))
    new_off, pos, body = {}, 0, bytearray()
    done = {}
    for k, d in zip(blobs, data):
        done[k] = d
    entries = []
    for t, o, l in found:  # written in tile id order; identical blobs are stored once
        k = (o, l)
        if k not in new_off:
            new_off[k] = len(body); body += done[k]
        entries.append((t, new_off[k], l, 1))
    # directories: everything in the root if it fits, else leaves of a few thousand entries
    size = len(entries)
    while True:
        chunks = [entries[i:i + size] for i in range(0, len(entries), size)]
        if len(chunks) == 1:
            rootb, leafb = write_dir(entries), b""
        else:
            lb, rl = [], []
            for c in chunks:
                g = write_dir(c); rl.append((c[0][0], sum(len(x) for x in lb), len(g), 0)); lb.append(g)
            rootb, leafb = write_dir(rl), b"".join(lb)
        if len(rootb) <= 16384 - 127 - 2048:
            break
        size = max(1, size // 2)
    root_off = 127
    meta_off = root_off + len(rootb)
    leaf_off = meta_off + len(meta)
    dat_off = leaf_off + len(leafb)
    lon7 = lambda v: int(round(v * 1e7))
    c_lon, c_lat = (w + e_) / 2, (s + n) / 2
    head = b"PMTiles" + bytes([3]) + struct.pack("<QQQQQQQQQQQ", root_off, len(rootb), meta_off, len(meta), leaf_off, len(leafb),
        dat_off, len(body), sum(1 for _ in entries), len(entries), len(new_off))
    head += bytes([1, icomp, tcomp, ttype, 0, maxz]) + struct.pack("<iiiiBii", lon7(w), lon7(s), lon7(e_), lon7(n), min(maxz, 11), lon7(c_lon), lon7(c_lat))
    assert len(head) == 127, len(head)
    with open(out, "wb") as fh:
        fh.write(head + rootb + meta + leafb + bytes(body))
    print(out, (dat_off + len(body)) / 1e6, "MB", file=sys.stderr)


if __name__ == "__main__":
    main()
