#!/usr/bin/env python3
"""Build data/places-mp.json for Mornington Peninsula Shire.

Unlike Bass Coast, this file holds ONLY what can be confirmed from public pages:
  * Mornington Peninsula National Park and Point Nepean National Park: no dogs at any time
    (Parks Victoria; the Shire's own page says the same).
  * Everything else is "ask" (Check the signs): named beaches and dog parks found on OpenStreetMap,
    shown so people can find them, with a link to the Shire's own dog map for the real rule.
The Shire's dog map is not downloadable. When the Shire supplies its leash-free and dog-prohibited layers
(or a list), replace the "ask" rules here with the real ones.

Run: python3 build_mp.py            (uses data/osm-raw-mp.json if present)
     python3 build_mp.py --refetch  (download fresh map data)
"""
import json, math, sys, time, urllib.parse, urllib.request
from pathlib import Path
from build import join, thin, rnd, pts, dist, inside

HERE = Path(__file__).parent
RAW = HERE / "data" / "osm-raw-mp.json"
OUT = HERE / "data" / "places-mp.json"
CHECKED = "2027-01-02"

QUERY = """[out:json][timeout:180];
area["boundary"="administrative"]["admin_level"="6"]["name"~"Mornington Peninsula"]->.a;
(
 way(area.a)["natural"="beach"]["name"];
 relation(area.a)["natural"="beach"]["name"];
 way(area.a)["leisure"="dog_park"];
 relation["name"~"^(Mornington Peninsula National Park|Point Nepean National Park|Arthurs Seat State Park)$"];
 relation["boundary"="administrative"]["admin_level"="6"]["name"~"Mornington Peninsula"];
 nwr(area.a)["amenity"="veterinary"];
);
out geom;"""

RULES = {
    "no": {"base": "no", "text": "No dogs at any time."},
    "ask": {"base": "ask", "text": "Dog rule not confirmed. Read the signs before going in."},
}
SOURCES = {
    "shire": ["Mornington Peninsula Shire: Dogs on the Peninsula (map of dog controls)",
              "https://www.mornpen.vic.gov.au/Services/Pets-and-animals/Dogs-on-the-Peninsula"],
    "parks": ["Parks Victoria: Mornington Peninsula National Park",
              "https://www.parks.vic.gov.au/places-to-see/parks/mornington-peninsula-national-park"],
    "nepean": ["Parks Victoria: Point Nepean National Park",
               "https://www.parks.vic.gov.au/places-to-see/parks/point-nepean-national-park"],
    "osm": ["OpenStreetMap (location only)", "https://www.openstreetmap.org/copyright"],
}
# Suburb centres, only used to label each place with its nearest town.
TOWNS = {
    "Portsea": (-38.3213, 144.7115), "Sorrento": (-38.3402, 144.7400), "Blairgowrie": (-38.3620, 144.7770),
    "Rye": (-38.3720, 144.8270), "Tootgarook": (-38.3800, 144.8600), "Rosebud": (-38.3570, 144.9080),
    "McCrae": (-38.3510, 144.9420), "Dromana": (-38.3330, 144.9650), "Safety Beach": (-38.3400, 145.0000),
    "Mount Martha": (-38.2750, 145.0280), "Mornington": (-38.2180, 145.0390), "Mount Eliza": (-38.1940, 145.0930),
    "Balcombe": (-38.3000, 145.0700), "Arthurs Seat": (-38.3600, 144.9500), "Flinders": (-38.4740, 145.0230),
    "Cape Schanck": (-38.4930, 144.8870), "Shoreham": (-38.4310, 145.0450), "Balnarring": (-38.3870, 145.1190),
    "Somers": (-38.3890, 145.1750), "Merricks": (-38.4210, 145.0870), "Hastings": (-38.3050, 145.1850),
    "Crib Point": (-38.3610, 145.2020), "Baxter": (-38.1940, 145.1500), "Somerville": (-38.2260, 145.1780),
    "Tyabb": (-38.2650, 145.1900),
}


def town(pt):
    return min(TOWNS, key=lambda k: dist(pt, TOWNS[k]))


def fetch():
    req = urllib.request.Request("https://overpass-api.de/api/interpreter",
                                 data=urllib.parse.urlencode({"data": QUERY}).encode(),
                                 headers={"User-Agent": "canine-a-dog-walk-here build (non-commercial)"})
    RAW.write_text(urllib.request.urlopen(req, timeout=240).read().decode())


def rings(el):
    if el["type"] == "way":
        return [pts(el)]
    return join([pts(m) for m in el.get("members", []) if m.get("geometry") and m.get("role") in ("outer", "")
                 and m["type"] == "way"])


def main():
    if "--refetch" in sys.argv or not RAW.exists():
        fetch()
    els = json.loads(RAW.read_text())["elements"]
    tag = lambda e: e.get("tags", {})
    places = []

    def add(name, kind, rule, geom, coords, src, note=None):
        c = coords[0][0] if geom == "poly" else coords[0][len(coords[0]) // 2] if geom == "line" else coords[0]
        p = {"id": f"p{len(places)}", "name": name, "town": town(c), "kind": kind, "rule": rule,
             "geom": geom, "coords": coords, "src": src}
        if note:
            p["note"] = note
        places.append(p)

    for e in els:
        t = tag(e)
        n = t.get("name", "")
        if n in ("Mornington Peninsula National Park", "Point Nepean National Park"):
            rs = [r for r in rings(e) if len(r) > 3 and r[0] == r[-1]]
            src = ["parks" if n.startswith("Mornington") else "nepean", "shire"]
            add(n, "reserve", "no", "poly", [rnd(thin(r, 60)) for r in rs], src,
                "Managed by Parks Victoria, not the Shire. Dogs are not allowed anywhere in the park at any time, "
                "including the ocean beaches from Flinders to Portsea and in parked cars.")
            places[-1]["town"] = "Flinders to Portsea" if n.startswith("Mornington") else "Portsea"
        elif n == "Arthurs Seat State Park":
            rs = [r for r in rings(e) if len(r) > 3 and r[0] == r[-1]]
            add(n, "reserve", "ask", "poly", [rnd(thin(r, 40)) for r in rs], ["shire", "osm"],
                "Managed by Parks Victoria. The dog rule has not been confirmed: read the signs at each entrance.")
        elif t.get("natural") == "beach":
            rs = rings(e)
            if not rs or len(rs[0]) < 2:
                continue
            geom = "poly" if rs[0][0] == rs[0][-1] and len(rs[0]) > 3 else "line"
            add(n, "beach", "ask", geom, [rnd(thin(r, 8)) for r in rs[:1]], ["shire", "osm"],
                "Rule not confirmed. Many Shire beaches ban dogs 10am to 6pm from 1 December to 28 February, "
                "some are off-lead all year, and beaches run by the State or a local committee have their own rules. "
                "Check the Shire's dog map or the signs.")
        elif t.get("leisure") == "dog_park":
            rs = rings(e)
            if not rs or len(rs[0]) < 4:
                continue
            add(t.get("name") or "Dog park", "offpark", "ask", "poly", [rnd(rs[0])], ["shire", "osm"],
                "Marked as a dog park on OpenStreetMap. Not yet checked against the Shire's list of leash-free areas.")
    # A beach inside a national park is no-dogs too (Parks Victoria: the park is dog prohibited at all times).
    nps = [r for p in places if p["rule"] == "no" and p["geom"] == "poly" for r in p["coords"]]
    for p in places:
        if p["kind"] == "beach" and p["rule"] == "ask":
            c = p["coords"][0][len(p["coords"][0]) // 2]
            if any(inside(c, ring) for ring in nps):
                p["rule"] = "no"
                p["src"] = ["parks", "nepean", "shire"]
                p["note"] = ("On the map this beach sits inside the Mornington Peninsula or Point Nepean National Park boundary "
                             "(from OpenStreetMap). Parks Victoria bans dogs in both parks at all times. "
                             "If a sign says otherwise, the sign wins.")
    seen = {}
    for p in places:
        p["name"] = p["name"].strip()
        if p["name"] in ("Dog park", "Dog area", "Leash-free area"):
            p["name"] = f"{p['name']} ({p['town']})"
        seen[p["name"]] = seen.get(p["name"], 0) + 1
    count = {}
    for p in places:
        if seen[p["name"]] > 1:
            count[p["name"]] = count.get(p["name"], 0) + 1
            p["name"] += f" {count[p['name']]}"
    places.sort(key=lambda p: (p["kind"] != "reserve", p["town"], p["name"]))
    for i, p in enumerate(places):
        p["id"] = f"p{i}"
    vets = []
    for e in els:
        t = tag(e)
        if t.get("amenity") == "veterinary":
            c = (e.get("lat"), e.get("lon")) if e["type"] == "node" else pts(e)[0]
            vets.append({"name": t.get("name", "Vet"), "lat": round(c[0], 5), "lng": round(c[1], 5),
                         "phone": t.get("phone") or t.get("contact:phone"), "addr": t.get("addr:street"),
                         "hours": t.get("opening_hours"), "web": t.get("website")})
    shire = next(e for e in els if e["type"] == "relation" and tag(e).get("boundary") == "administrative")
    boundary = [rnd(thin(r, 60)) for r in rings(shire) if len(r) > 10]
    OUT.write_text(json.dumps({"checked": CHECKED, "built": time.strftime("%Y-%m-%d"), "rules": RULES,
                               "sources": SOURCES, "boundary": boundary, "places": places, "facilities": [],
                               "vets": vets, "nodogcoast": [], "nodogshire": []}, separators=(",", ":")))
    print(len(places), "places,", len(vets), "vets,", OUT.stat().st_size, "bytes")
    for p in places:
        print(f"  {p['rule']:3} {p['kind']:7} {p['town']:18} {p['name']}")


if __name__ == "__main__":
    main()
