#!/usr/bin/env python3
"""Build data/places.json: hand-checked dog rules + geometry from OpenStreetMap.

Run:  python3 build.py            (uses data/osm-raw.json if present)
      python3 build.py --refetch  (download fresh map data)
"""
import json, math, sys, time, urllib.parse, urllib.request
from pathlib import Path

HERE = Path(__file__).parent
RAW = HERE / "data" / "osm-raw.json"
AMEN = HERE / "data" / "osm-amenities.json"
OUT = HERE / "data" / "places.json"
CHECKED = "2026-12-31"

QUERY = """[out:json][timeout:180];
area["boundary"="administrative"]["name"="Bass Coast Shire"]->.a;
(
 way["natural"~"^(coastline|beach)$"](area.a);
 way["leisure"~"^(park|recreation_ground|dog_park)$"](area.a);
 way["highway"]["name"="Lovers Lane"](area.a);
 way["leisure"="nature_reserve"]["name"~"Nature Conservation Reserve"](area.a);
 relation["boundary"="administrative"]["name"="Bass Coast Shire"];
 relation["name"="Phillip Island Nature Park"];
 relation["name"~"^(Bass Coast Rail Trail|George Bass Coastal Walk)$"];
);
out geom;"""

# Facilities near the places: toilets, water, bins, poo bags, parking, shelter, vets, accessible bits,
# fences around dog parks, and paths that reach the coast (beach access tracks).
AMEN_QUERY = """[out:json][timeout:240];
area["boundary"="administrative"]["name"="Bass Coast Shire"]->.a;
way["natural"="coastline"](area.a)->.coast;
(
 nwr["amenity"~"^(toilets|drinking_water|water_point|waste_basket|shelter|parking|veterinary)$"](area.a);
 nwr["vending"="excrement_bags"](area.a);
 nwr["amenity"="parking_space"]["parking_space"="disabled"](area.a);
 nwr["changing_places"="yes"](area.a);
)->.f;
.f out center tags;
way(around.coast:150)["highway"~"^(footway|path|steps|track|cycleway)$"](area.a);
out geom tags;
way["leisure"="dog_park"](area.a)->.dp;
.dp out geom tags;
way(around.dp:5)["barrier"="fence"];
out geom tags;"""


def hm(t):
    h, m = t.split(":")
    return int(h) * 60 + int(m)


def win(state, season=None, hours=None, **kw):
    w = {"s": state, **kw}
    if season:
        w["season"] = season
    if hours:
        w["hours"] = [[hm(a), hm(b)] for a, b in hours]
    return w


# ---------------------------------------------------------------- rules
SUMMER = [["12-01", "01-31"]]
RULES = {
    "off": {"base": "off", "text": "Off-lead at all times."},
    "on": {"base": "on", "text": "Dogs welcome, on lead at all times."},
    "no": {"base": "no", "text": "No dogs at any time."},
    "ask": {"base": "ask", "text": "Dog rule not confirmed. Read the signs before going in."},
    "sum_10_6": {"base": "off", "text": "Off-lead, except 1 Dec to 31 Jan, 10am to 6pm: on lead.",
                 "windows": [win("on", SUMMER, [("10:00", "18:00")])]},
    "pi_10_6": {"base": "off",
                "text": "Off-lead, except 1 Dec to 31 Jan and Easter school holidays, 10am to 6pm: on lead.",
                "windows": [win("on", SUMMER, [("10:00", "18:00")], easter=True)]},
    "inv_off_9_6": {"base": "off", "text": "Off-lead, except 1 Dec to 31 Jan, 9am to 6pm: on lead.",
                    "windows": [win("on", SUMMER, [("09:00", "18:00")])]},
    "pi_ban": {"base": "on",
               "text": "On lead. No dogs 1 Dec to 30 Apr, 10am to 5pm and 8pm to 7am.",
               "windows": [win("no", [["12-01", "04-30"]],
                               [("00:00", "07:00"), ("10:00", "17:00"), ("20:00", "24:00")])]},
    "inv_ban": {"base": "on",
                "text": "On lead. No dogs 1 Dec to 28 Feb and Easter school holidays, 9am to 6pm.",
                "windows": [win("no", [["12-01", "02-29"]], [("09:00", "18:00")], easter=True)]},
    "cp_ban": {"base": "on", "text": "On lead. No dogs 1 Dec to 14 Apr, 9am to 6pm.",
               "windows": [win("no", [["12-01", "04-14"]], [("09:00", "18:00")])]},
    "cp_off": {"base": "off",
               "text": "Off-lead area. No dogs 1 Dec to 14 Apr, 9am to 6pm (see note).",
               "windows": [win("on", SUMMER, [("10:00", "18:00")]),
                           win("no", [["12-01", "04-14"]], [("09:00", "18:00")])]},
    "wondog": {"base": "off",
               "text": "Off-lead, closed for dog club training: Sundays 9am to noon, and "
                       "Wednesdays 5.30pm to 6.30pm during daylight saving.",
               "windows": [win("no", hours=[("09:00", "12:00")], weekdays=[0]),
                           win("no", hours=[("17:30", "18:30")], weekdays=[3], dst=True)]},
}

SOURCES = {
    "council": ["Bass Coast Shire: Where can I walk my dog?",
                "https://www.basscoast.vic.gov.au/Living-in-Bass-Coast/Pets-and-Animals/Where-can-I-walk-my-dog"],
    "pinp": ["Nature Parks and Council brochure 2025 (Phillip Island)",
             "https://www.penguins.org.au/assets/conservation/regulations/Where-can-I-walk-my-dog-2025.pdf"],
    "parks": ["Parks Victoria site pages (Yallock-Bulluk)",
              "https://www.parks.vic.gov.au/places-to-see/parks/yallock-bulluk-marine-and-coastal-park"],
    "news": ["South Gippsland Sentinel-Times: They'll tell you how to walk the dog",
             "https://www.sgst.com.au/theyll-tell-you-how-to-walk-the-dog/"],
    "dogpark": ["Sentinel-Times: Inverloch fenced dog park opens",
                "https://www.sgst.com.au/council-says-dog-beach-access-wont-change-as-dog-park-opens/"],
    "walks": ["Victoria Walks: Bass Coast walks", "https://www.victoriawalks.org.au/bass-coast-walks/"],
    "rail": ["Visit Gippsland: Bass Coast Rail Trail",
             "https://www.visitgippsland.com.au/products/bass-coast-rail-trail"],
    "osm": ["OpenStreetMap (location only)", "https://www.openstreetmap.org/copyright"],
    "visitpi": ["Visit Phillip Island: pet friendly",
                "https://www.visitphillipisland.com.au/planning-your-trip/pet-friendly"],
    "travelnuity": ["Travelnuity: dog friendly Phillip Island",
                    "https://www.travelnuity.com/dog-friendly-phillip-island/"],
    "offwewag": ["Off We Wag: dog friendly places to eat", "https://offwewag.com.au/places-to-eat/"],
    "local": ["Local report, January 2027 (no web listing yet)", ""],
    "verandah": ["Verandah Retreat guide",
                 "https://www.verandahretreat.com.au/phillip-island-guide/dog-friendly-phillip-island"],
}


# Access notes for particular places (source: Visit Phillip Island accessibility page, modified 2026-11-05,
# https://www.visitphillipisland.com.au/planning-your-trip/accessibility). Keyed by place name.
ACCESS = {
    "Smiths Beach and YCW": "Accessible parking bays, a recently upgraded beach access ramp, accessible toilets including a Changing "
           "Places room, accessible picnic tables and a drinking water station. Patrolled mid-December to mid-February.",
    "Cowes Main Beach (Mussel Rocks to Erehwon Point)": "Ramp access to the beach from the foreshore. Esplanade works may affect access; Anderson Boat Ramp can be "
           "easier. Changing Places rooms nearby at Phillip Island Health Hub (50-54 Church St) and behind Berninneit (56 Church St).",
}

# ---------------------------------------------------------------- geometry
def dist(a, b):
    k = math.cos(math.radians(a[0]))
    return math.hypot(a[0] - b[0], (a[1] - b[1]) * k) * 111_195


def join(ways):
    """Chain ways that share end points into longer lines / rings."""
    pool = [list(w) for w in ways if len(w) > 1]
    out = []
    while pool:
        line = pool.pop()
        grown = True
        while grown and line[0] != line[-1]:
            grown = False
            for i, w in enumerate(pool):
                if w[0] == line[-1]:
                    line += w[1:]
                elif w[-1] == line[-1]:
                    line += w[::-1][1:]
                elif w[-1] == line[0]:
                    line = w[:-1] + line
                elif w[0] == line[0]:
                    line = w[::-1][:-1] + line
                else:
                    continue
                pool.pop(i)
                grown = True
                break
        out.append(line)
    return out


def densify(line, step=10):
    out = [line[0]]
    for a, b in zip(line, line[1:]):
        n = max(1, int(dist(a, b) // step) + 1)
        out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    return out


def coast_between(chains, a, b):
    """The stretch of coastline between the points nearest a and b."""
    best = None
    for c in chains:
        i = min(range(len(c)), key=lambda k: dist(c[k], a))
        j = min(range(len(c)), key=lambda k: dist(c[k], b))
        score = dist(c[i], a) + dist(c[j], b)
        if best is None or score < best[0]:
            best = (score, c, i, j)
    score, c, i, j = best
    lo, hi = sorted((i, j))
    seg = c[lo:hi + 1]
    if c[0] == c[-1]:  # island: take the shorter way round
        other = c[hi:] + c[1:lo + 1]
        if len(other) < len(seg):
            seg = other
    return seg, score


def rnd(line):
    return [[round(p[0], 5), round(p[1], 5)] for p in line]


def pts(el):
    return [(p["lat"], p["lon"]) for p in el.get("geometry", [])]


def thin(line, gap=8):
    keep = [line[0]]
    for p in line[1:-1]:
        if dist(keep[-1], p) >= gap:
            keep.append(p)
    return keep + [line[-1]]


# ---------------------------------------------------------------- facilities
def seg_dist(q, a, b):
    """Metres from q to the segment a-b (flat-earth, fine at this scale)."""
    k = math.cos(math.radians(q[0])) * 111_195
    ax, ay, bx, by, qx, qy = a[1] * k, a[0] * 111_195, b[1] * k, b[0] * 111_195, q[1] * k, q[0] * 111_195
    dx, dy = bx - ax, by - ay
    t = 0 if dx == dy == 0 else max(0, min(1, ((qx - ax) * dx + (qy - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(qx - ax - t * dx, qy - ay - t * dy)


def inside(q, ring):
    hit = False
    for (y1, x1), (y2, x2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > q[0]) != (y2 > q[0]) and q[1] < x1 + (q[0] - y1) * (x2 - x1) / (y2 - y1):
            hit = not hit
    return hit


def place_dist(p, q):
    if p["geom"] == "point":
        return dist(p["coords"][0], q)
    best = math.inf
    for ring in p["coords"]:
        if p["geom"] == "poly" and len(ring) > 2 and inside(q, ring):
            return 0
        for a, b in zip(ring, ring[1:]):
            best = min(best, seg_dist(q, a, b))
    return best


# ---------------------------------------------------------------- no-dog coastline (Phillip Island)
PI_BOX = (-38.585, -38.42, 145.08, 145.37)  # s, n, w, e: the island, Churchill Island and Rhyll Inlet, not San Remo


def no_dog_coast(coast, rings, lines, near_m=30, min_m=80, box=PI_BOX, beach_rings=(), beach_near_m=60):
    """Stretches of coastline inside (or within near_m of) a no-dogs area, plus no-dog beach lines.
    box (s, n, w, e) limits it to part of the shire; None means all of Bass Coast.
    beach_rings: no-dog beach areas, whose sand can sit further from the mapped coastline (beach_near_m)."""
    s, n, w, e = box or (-90, 90, -180, 180)
    inbox = lambda q: s < q[0] < n and w < q[1] < e
    cell = 0.004  # grid of ring edges, so each coast point only checks edges close by
    grid = {}
    for ring, lim in [(r, near_m) for r in rings] + [(r, beach_near_m) for r in beach_rings]:
        for a, b in zip(ring, ring[1:] + ring[:1]):
            for gy in range(int(min(a[0], b[0]) // cell) - 1, int(max(a[0], b[0]) // cell) + 2):
                for gx in range(int(min(a[1], b[1]) // cell) - 1, int(max(a[1], b[1]) // cell) + 2):
                    grid.setdefault((gy, gx), []).append((a, b, lim))
    every = list(rings) + list(beach_rings)
    def banned(q):
        if any(inside(q, r) for r in every):
            return True
        return any(seg_dist(q, a, b) < lim for a, b, lim in grid.get((int(q[0] // cell), int(q[1] // cell)), []))
    runs = []
    for c in coast:
        if not any(inbox(q) for q in c[::20]):
            continue
        cur = []
        for q in thin(c, 20):
            if inbox(q) and banned(q):
                cur.append(q)
            else:
                if len(cur) > 1:
                    runs.append(cur)
                cur = []
        if len(cur) > 1:
            runs.append(cur)
    out = [r for r in runs if sum(dist(a, b) for a, b in zip(r, r[1:])) >= min_m]
    return out + [l for l in lines if len(l) > 1]


RADIUS = {"toilet": 400, "park": 300, "water": 250, "bin": 150, "bags": 200, "shelter": 200, "dispark": 300}


def facilities(places):
    """Add nearby facilities (from OpenStreetMap) to each place; return the facility and vet lists."""
    els = json.loads(AMEN.read_text())["elements"]
    fac, vets, paths, fences, dogparks = [], [], [], [], []
    for e in els:
        t = e.get("tags", {})
        at = (e["lat"], e["lon"]) if "lat" in e else (e["center"]["lat"], e["center"]["lon"]) if "center" in e else None
        a = t.get("amenity")
        if e["type"] == "way" and "geometry" in e and t.get("highway"):
            paths.append((pts(e), t)); continue
        if e["type"] == "way" and t.get("barrier") == "fence":
            fences.append(pts(e)); continue
        if e["type"] == "way" and t.get("leisure") == "dog_park" and "geometry" in e:
            dogparks.append(pts(e)); continue
        if not at or t.get("access") in ("private", "no", "customers"):
            continue
        w = t.get("wheelchair")
        flags = ("a" if w in ("yes", "designated") else "l" if w == "limited" else "") + ("c" if t.get("changing_places") == "yes" else "")
        kind = {"toilets": "toilet", "drinking_water": "water", "water_point": "water", "waste_basket": "bin",
                "shelter": "shelter", "parking": "park", "parking_space": "dispark"}.get(a)
        if t.get("vending") == "excrement_bags":
            kind = "bags"
        if a == "parking" and (t.get("capacity:disabled") not in (None, "0", "no")):
            flags += "a"
        if a == "parking_space" and t.get("parking_space") != "disabled":
            kind = None
        if a == "veterinary":
            vets.append({"name": t.get("name", "Vet"), "lat": round(at[0], 5), "lng": round(at[1], 5),
                         "phone": t.get("phone") or t.get("contact:phone"),
                         "addr": " ".join(x for x in (t.get("addr:housenumber"), t.get("addr:street"), t.get("addr:suburb") or t.get("addr:city")) if x) or None,
                         "hours": t.get("opening_hours"), "web": t.get("website") or t.get("contact:website")})
            continue
        if kind:
            fac.append([kind, round(at[0], 5), round(at[1], 5), flags, t.get("name") or ""])
    stats = {}
    for p in places:
        if p["kind"] in ("reserve", "venue"):
            continue
        near = []
        for i, (kind, lat, lng, flags, name) in enumerate(fac):
            d = place_dist(p, (lat, lng))
            if d <= RADIUS[kind]:
                near.append([i, round(d)])
        near.sort(key=lambda x: x[1])
        per = {}
        p["near"] = [n for n in near if per.setdefault(fac[n[0]][0], []).append(n) or len(per[fac[n[0]][0]]) <= 12]
        if p["kind"] == "beach":   # paths whose one end touches the beach and the other leads away
            acc = []
            for line, t in paths:
                ends = [line[0], line[-1]]
                d0, d1 = (place_dist(p, e) for e in ends)
                near_end, far = (ends[0], d1) if d0 <= d1 else (ends[1], d0)
                if min(d0, d1) <= 35 and far >= min(d0, d1) + 40:
                    if any(dist(near_end, (a[0], a[1])) < 25 for a in acc):
                        continue
                    flags = ("s" if t.get("highway") == "steps" else "") + \
                            ("a" if t.get("wheelchair") in ("yes", "designated") else "x" if t.get("wheelchair") == "no" else "")
                    acc.append([round(near_end[0], 5), round(near_end[1], 5), flags, t.get("name") or ""])
            p["acc"] = acc[:25]
        if p["kind"] == "offpark":
            fenced = "fenced" in p["name"].lower() or any(
                place_dist(p, q) < 12 for f in fences for q in f) if p["geom"] == "poly" else "fenced" in p["name"].lower()
            p["fenced"] = bool(fenced)
        for kind in {fac[i][0] for i, _ in p["near"]}:
            stats[kind] = stats.get(kind, 0) + 1
    print("places with each facility:", stats, "| vets:", len(vets))
    return fac, vets


def fetch():
    req = urllib.request.Request(
        "https://overpass-api.de/api/interpreter",
        data=urllib.parse.urlencode({"data": QUERY}).encode(),
        headers={"User-Agent": "dogwalk-mapper/0.1"})
    with urllib.request.urlopen(req, timeout=240) as r:
        RAW.write_bytes(r.read())


def fetch_amenities():
    req = urllib.request.Request(
        "https://overpass-api.de/api/interpreter",
        data=urllib.parse.urlencode({"data": AMEN_QUERY}).encode(),
        headers={"User-Agent": "dogwalk-mapper/0.1"})
    with urllib.request.urlopen(req, timeout=300) as r:
        AMEN.write_bytes(r.read())


def main():
    if "--refetch" in sys.argv or not RAW.exists():
        fetch()
    if "--refetch" in sys.argv or not AMEN.exists():
        fetch_amenities()
    els = json.loads(RAW.read_text())["elements"]
    tag = lambda e: e.get("tags", {})
    coast = [densify(c) for c in join([pts(e) for e in els if tag(e).get("natural") == "coastline"])]
    by_name = {}
    for e in els:
        if tag(e).get("name") and e["type"] == "way":
            by_name.setdefault(tag(e)["name"], []).append(e)
    rel = {tag(e)["name"]: e for e in els if e["type"] == "relation" and tag(e).get("name")}

    places, lengths = [], []

    def add(name, town, kind, rule, geom, coords, src, note=None, approx=False):
        p = {"id": f"p{len(places)}", "name": name, "town": town, "kind": kind, "rule": rule,
             "geom": geom, "coords": coords, "src": src}
        if note:
            p["note"] = note
        if approx:
            p["approx"] = True
        places.append(p)

    def stretch(name, town, rule, a, b, src, note=None, approx=False):
        seg, miss = coast_between(coast, a, b)
        length = sum(dist(p, q) for p, q in zip(seg, seg[1:]))
        lengths.append((name, round(length), round(miss)))
        add(name, town, "beach", rule, "line", [rnd(thin(seg))], src, note, approx)

    def named_shape(name, town, kind, rule, osm_name, src, note=None):
        ways = by_name.get(osm_name)
        if not ways:
            print("MISSING shape:", osm_name)
            return
        add(name, town, kind, rule, "poly", [rnd(pts(w)) for w in ways], src, note)

    def point(name, town, kind, rule, at, src, note=None, approx=False):
        add(name, town, kind, rule, "point", [list(at)], src, note, approx)

    SIGN = "Boundary drawn from street names. Signs at the access track set the exact ends."

    # ---- off-lead beaches
    stretch("Ventnor off-lead beach (Graydens Rd to Ventnor Beach Rd)", "Ventnor", "off",
            (-38.4622, 145.1826), (-38.4652, 145.1765), ["council", "pinp"], SIGN)
    stretch("Cowes West off-lead beach", "Cowes", "pi_10_6",
            (-38.4502, 145.2203), (-38.4489, 145.2340), ["council", "pinp"],
            "The brochure adds Easter holidays; the Council web page does not. The stricter version is used.")
    stretch("Cape Woolamai off-lead beach (Cleeland Bight)", "Cape Woolamai", "pi_10_6",
            (-38.5299, 145.3420), (-38.5325, 145.3400), ["council", "pinp"],
            "The brochure adds Easter holidays; the Council web page does not. The stricter version is used.")
    stretch("Foots Beach off-lead (Back Beach Rd stairs to Jetty Beach)", "San Remo", "sum_10_6",
            (-38.5297, 145.3708), (-38.5212, 145.3643), ["council"],
            "Lead on within 50 m of a signed wildlife refuge.")
    stretch("Corinella off-lead beach", "Corinella", "off",
            (-38.4150, 145.4255), (-38.4220, 145.4300), ["council"], SIGN, True)
    stretch("Grantville off-lead beach (Swan St to Grantville Hall)", "Grantville", "off",
            (-38.4003, 145.5328), (-38.4037, 145.5300), ["council"], SIGN, True)
    stretch("Coronet Bay off-lead beach (Norsemens Rd to Kowloon Cres)", "Coronet Bay", "off",
            (-38.4318, 145.4340), (-38.4350, 145.4338), ["council"], SIGN, True)
    stretch("Tenby Point off-lead beach", "Tenby Point", "off",
            (-38.4079, 145.4778), (-38.4079, 145.4785), ["council"],
            "A very short stretch (about 65 m), east of the access track.", True)
    stretch("Inverloch off-lead beach (Wave St to Ozone St)", "Inverloch", "inv_off_9_6",
            (-38.6479, 145.7054), (-38.6477, 145.7085), ["council"], SIGN, True)
    stretch("Inverloch inlet off-lead beach (Grandview Grove to Cuttriss St)", "Inverloch", "off",
            (-38.6343, 145.7348), (-38.6343, 145.7406), ["council"], SIGN, True)
    add("First Surf Beach off-lead area (Whale Rock, east)", "Cape Paterson", "beach", "cp_off", "line",
        [[[-38.6786, 145.6060], [-38.6784, 145.6073], [-38.6781, 145.6087]]], ["council"],
            "Council's page conflicts with itself: it bans dogs on First Surf Beach 9am to 6pm "
            "(1 Dec to 14 Apr) but also calls this area on-lead 10am to 6pm in Dec and Jan. "
            "The stricter rule is shown. Check the sign.", True)
    stretch("Kilcunda off-lead beach (below the caravan park)", "Kilcunda", "off",
            (-38.5518, 145.4757), (-38.5524, 145.4743), ["council"], SIGN, True)

    # ---- seasonal-ban beaches
    pi = ["council", "pinp"]
    blue = "Extent read from the brochure map, so ends are approximate."
    stretch("Ventnor west beaches", "Ventnor", "pi_ban", (-38.4960, 145.1480), (-38.4652, 145.1765), pi, blue, True)
    stretch("Ventnor to Cowes West beaches", "Ventnor", "pi_ban", (-38.4622, 145.1826), (-38.4502, 145.2203), pi, blue, True)
    stretch("Silverleaves beaches (east of Erehwon Point)", "Cowes", "pi_ban",
            (-38.4478, 145.2445), (-38.4530, 145.2750), pi, blue, True)
    stretch("Rhyll Beach", "Rhyll", "pi_ban", (-38.4632, 145.3015), (-38.4706, 145.2997), pi,
            "McIlwraith Rd to Hastings St.", True)
    stretch("Cape Woolamai Safety Beach (north)", "Cape Woolamai", "pi_ban",
            (-38.5299, 145.3420), (-38.5200, 145.3430), pi, approx=True)
    stretch("Cape Woolamai Safety Beach (south)", "Cape Woolamai", "pi_ban",
            (-38.5360, 145.3375), (-38.5325, 145.3400), pi, approx=True)
    stretch("Smiths Beach and YCW", "Smiths Beach", "pi_ban", (-38.5058, 145.2440), (-38.5048, 145.2620), pi, blue, True)
    stretch("Surf Beach to Colonnades", "Surf Beach", "pi_ban", (-38.5095, 145.2850), (-38.5200, 145.3150), pi, blue, True)
    stretch("Newhaven foreshore", "Newhaven", "pi_ban", (-38.5060, 145.3580), (-38.5170, 145.3610), ["pinp"], blue, True)
    stretch("Inverloch surf beach (Wave St to Wreck Creek)", "Inverloch", "inv_ban",
            (-38.6479, 145.7052), (-38.6523, 145.6874), ["council"], approx=True)
    stretch("Inverloch inlet (Venus St to Bay St car park)", "Inverloch", "inv_ban",
            (-38.6385, 145.7190), (-38.6355, 145.7322), ["council"], approx=True)
    stretch("Inverloch inlet (Cuttriss St to caravan park)", "Inverloch", "inv_ban",
            (-38.6343, 145.7406), (-38.6345, 145.7441), ["council"], approx=True)
    for osm, label in [("Second Surf Beach", "Second Surf Beach"), ("First Surf Beach", "First Surf Beach (outside off-lead area)")]:
        named_shape(label, "Cape Paterson", "beach", "cp_ban", osm, ["council"])
    point("Bay Beach, Cape Paterson", "Cape Paterson", "beach", "cp_ban", (-38.6757, 145.6135), ["council"], approx=True)

    # ---- always banned
    stretch("Cowes Main Beach (Mussel Rocks to Erehwon Point)", "Cowes", "no",
            (-38.4489, 145.2340), (-38.4478, 145.2445), pi, approx=True)
    stretch("San Remo Jetty Beach precinct (jetty to bridge)", "San Remo", "no",
            (-38.5212, 145.3643), (-38.5204, 145.3678), ["council"], approx=True)
    stretch("Inverloch: caravan park to Screw Creek", "Inverloch", "no",
            (-38.6345, 145.7443), (-38.6341, 145.7536), ["council"], "Closed to dogs for wildlife.", True)
    for osm in ["Eagles Nest", "Shack Bay", "Twin Reefs", "The Oaks", "The Oaks East"]:
        named_shape(osm, "Bunurong coast", "beach", "no", osm, ["parks"])

    # ---- council / state beaches: always on lead
    for osm in ["Kilcunda West 1 Beach", "Kilcunda East Beach"]:
        named_shape(osm, "Kilcunda", "beach", "on", osm, ["council"])
    for osm, label in [("Baxters Beach", "Baxters Beach"), ("Williamsons Beach", "Williamsons Beach"),
                       ("Undertow Bay", "Undertow Bay"), ("The Caves", "The Caves"),
                       ("Wreck Bay", "Wreck Bay (Harmers Haven)"), ("Powlett River East", "Powlett River East"),
                       ("Powlett River West", "Powlett River West")]:
        named_shape(label, "Yallock-Bulluk park", "beach", "on", osm, ["parks"])

    # ---- off-lead parks
    named_shape("Blue Gum Reserve (80-120 Dunsmore Rd)", "Cowes", "offpark", "off", "Blue Gum Reserve", ["council", "pinp"])
    point("Strickland Street fenced dog park", "Wonthaggi", "offpark", "wondog", (-38.5990, 145.5961), ["council"])
    point("Headland Way fenced dog park", "Inverloch", "offpark", "off", (-38.6322, 145.7075), ["dogpark"],
          "Opened 2026. Pin is approximate.", True)
    reserves = by_name.get("Dog Off Leash Reserve", [])
    for w in reserves:
        south = pts(w)[0][0] < -38.636
        add("Endeavour Place off-lead reserve" if south else "Inlet Court off-lead reserve", "Inverloch",
            "offpark", "off", "poly", [rnd(pts(w))], ["council"])
    point("Glen Forbes Recreation Reserve (1720 Dalyston-Glen Forbes Rd)", "Glen Forbes", "offpark", "off",
          (-38.4593, 145.5438), ["council"], "Pin is approximate.", True)

    # ---- walks
    for name, src in [("Bass Coast Rail Trail", ["rail", "council"]), ("George Bass Coastal Walk", ["walks", "parks"])]:
        lines = join([[(p["lat"], p["lon"]) for p in m.get("geometry", [])]
                      for m in rel[name]["members"] if m["type"] == "way"])
        add(name, "Anderson to Wonthaggi" if "Rail" in name else "San Remo to Kilcunda", "walk", "on", "line",
            [rnd(thin(l, 15)) for l in lines], src)
    if "Lovers Lane" in by_name:
        add("Lovers Walk shared path", "Cowes", "walk", "pi_ban", "line",
            [rnd(pts(w)) for w in by_name["Lovers Lane"]], ["news"],
            "Rule as reported by local news and posted on signs. Council was reviewing it; check the sign.", True)
    point("State Coal Mine grounds (above ground)", "Wonthaggi", "walk", "on", (-38.6217, 145.5968), ["travelnuity"])

    # ---- town parks and recreation reserves (shire-wide on-lead rule)
    skip = ("Dog Off Leash", "Blue Gum", "Churchill", "Coast", "Education", "Playground", "Cape Farm")
    park_count = 0
    for e in els:
        t = tag(e)
        name = t.get("name")
        if e["type"] != "way" or t.get("leisure") not in ("park", "recreation_ground") or not name:
            continue
        if any(s in name for s in skip):
            continue
        add(name, "", "park", "on", "poly", [rnd(pts(e))], ["council", "osm"],
            "Public land, so the shire-wide on-lead rule applies. Keep clear of play and sport areas.")
        park_count += 1
    eco = by_name.get("Ecovillage Dog Park")
    if eco:
        add("Ecovillage Dog Park", "Cape Paterson", "offpark", "ask", "poly", [rnd(pts(w)) for w in eco], ["osm"],
            "On the map data but not on Council's off-lead list. May be for residents only.")

    # ---- no-dog reserves and unconfirmed reserves
    pinp = rel["Phillip Island Nature Park"]
    rings = join([[(p["lat"], p["lon"]) for p in m.get("geometry", [])]
                  for m in pinp["members"] if m["type"] == "way"])
    add("Phillip Island Nature Parks reserves", "Phillip Island", "reserve", "no", "poly",
        [rnd(thin(r, 20)) for r in rings], ["pinp"],
        "No dogs in most Nature Parks reserves and beaches, including Summerland, Cape Woolamai, "
        "Churchill Island and Rhyll Inlet (and 200 m from its shore). Signed on-lead beaches are drawn separately.")
    for e in els:
        t = tag(e)
        if e["type"] == "way" and t.get("leisure") == "nature_reserve":
            add(t["name"], "", "reserve", "ask", "poly", [rnd(thin(pts(e), 15))], ["osm"],
                "Nature conservation reserves often ban dogs. Read the entry sign.")

    # ---- dog friendly businesses (third-party listings)
    ring = "Listed as dog friendly (usually outdoor seating). Not checked by us: ring ahead."
    for name, town, at, src in [
        ("Phillip Island Winery", "Ventnor", (-38.50094, 145.19869), ["visitpi"]),
        ("Isola di Capri", "Cowes", (-38.4482, 145.23867), ["visitpi"]),
        ("Shearwaters & Bandicoot wine bar", "Cowes", (-38.44858, 145.23923), ["visitpi"]),
        ("Purple Hen Wines", "Rhyll", (-38.49412, 145.29141), ["travelnuity"]),
        ("Ocean Reach Brewing", "Cowes", (-38.44974, 145.23925), ["travelnuity"]),
        ("Rusty Water Brewery", "Cowes", (-38.48639, 145.26123), ["travelnuity"]),
        ("G'Day Tiger", "Cowes", (-38.44909, 145.23873), ["verandah"]),
        ("Waterboy Cafe", "Cowes", (-38.45004, 145.23966), ["offwewag"]),
        ("Esplanade Hotel", "Inverloch", (-38.63419, 145.72889), ["offwewag"]),
        ("San Remo Fisherman's Co-op", "San Remo", (-38.52101, 145.36465), ["travelnuity"]),
        ("Wetlands Farm (was Wild Food Farm)", "Rhyll", (-38.46497, 145.29668), ["local"]),
    ]:
        point(name, town, "venue", "on", at, src, ring)

    boundary = join([[(p["lat"], p["lon"]) for p in m.get("geometry", [])]
                     for m in rel["Bass Coast Shire"]["members"] if m["type"] == "way" and m.get("role") != "inner"
                     and m.get("geometry")])
    fac, vets = facilities(places)
    no_lines = [ring for p in places if p["rule"] == "no" and p["geom"] == "line" and p["town"] != "San Remo"
                for ring in p["coords"] if all(PI_BOX[0] < q[0] < PI_BOX[1] and PI_BOX[2] < q[1] < PI_BOX[3] for q in ring)]
    nodog = no_dog_coast(coast, rings, no_lines)
    print(len(nodog), "no-dog coast stretches on Phillip Island,",
          round(sum(dist(a, b) for r in nodog for a, b in zip(r, r[1:])) / 1000, 1), "km")
    # all of Bass Coast: the Nature Parks, every always-no beach area and every always-no beach line
    beach_rings = [ring for p in places if p["rule"] == "no" and p["geom"] == "poly" and p["kind"] == "beach"
                   for ring in p["coords"]]
    shire_lines = [ring for p in places if p["rule"] == "no" and p["geom"] == "line" for ring in p["coords"]]
    nodog_all = no_dog_coast(coast, rings, shire_lines, box=None, beach_rings=beach_rings)
    print(len(nodog_all), "no-dog coast stretches in all of Bass Coast,",
          round(sum(dist(a, b) for r in nodog_all for a, b in zip(r, r[1:])) / 1000, 1), "km")
    for p in places:
        if p["name"] in ACCESS:
            p["access"] = ACCESS[p["name"]]
    OUT.write_text(json.dumps({
        "checked": CHECKED, "built": time.strftime("%Y-%m-%d"), "rules": RULES, "sources": SOURCES,
        "boundary": [rnd(thin(b, 40)) for b in boundary], "places": places,
        "facilities": fac, "vets": vets, "nodogcoast": [rnd(thin(r, 15)) for r in nodog],
        "nodogshire": [rnd(thin(r, 15)) for r in nodog_all]}, separators=(",", ":")))
    for name, length, miss in lengths:
        print(f"{length:6d} m  miss {miss:4d} m  {name}")
    print(len(places), "places,", park_count, "town parks,", OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
