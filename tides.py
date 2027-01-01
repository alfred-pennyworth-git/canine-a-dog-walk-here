#!/usr/bin/env python3
"""Fetch Bureau of Meteorology tide predictions for the Western Port stations into data/tides.json.

Run each December (or whenever): python3 tides.py
Times are stored as minutes since 1970 (UTC); the app shows them in Victorian time.
Conditions of use: https://www.bom.gov.au/oceanography/projects/ntc/vic_tide_tables.shtml
"""
import datetime as dt, json, re, time, urllib.request
from pathlib import Path

OUT = Path(__file__).parent / "data" / "tides.json"
STATIONS = {  # BoM code: (short id, name, lat, lng)
    "VIC_TP018": ("cowes", "Cowes Jetty", -38.45, 145.25),
    "VIC_TP029": ("sanremo", "San Remo", -38.5333, 145.3833),
    "VIC_TP019": ("eliz", "Elizabeth Island (near Corinella)", -38.4167, 145.3667),
}
URL = ("https://www.bom.gov.au/australia/tides/scripts/getTidesTable.php?type=tide&aac={aac}&date={d}&days={n}"
       "&region=VIC&offset=0&offsetName=&tz=Australia%2FMelbourne&tz_js=AEDT")
ROW = re.compile(r'data-time-utc="([^"]+)"[^>]*class="localtime (high|low)-tide".*?class="height \2-tide">([\d.]+) m', re.S)


def get(aac, day, n):
    req = urllib.request.Request(URL.format(aac=aac, d=day.strftime("%d-%m-%Y"), n=n),
                                 headers={"User-Agent": "Mozilla/5.0 dogwalk-mapper/0.1",
                                          "Referer": "https://www.bom.gov.au/australia/tides/"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8", "replace")


def main():
    start = dt.date.today().replace(day=1)
    end = (start + dt.timedelta(days=400)).replace(day=1)
    out = {"source": "Bureau of Meteorology tide predictions", "fetched": dt.date.today().isoformat(),
           "from": start.isoformat(), "to": end.isoformat(), "stations": {}}
    for aac, (sid, name, lat, lng) in STATIONS.items():
        events, day = {}, start
        while day < end:
            # The Bureau's tables are split by year: a request that crosses 1 January loses the new-year days,
            # so no request crosses a month end.
            next_month = (day.replace(day=28) + dt.timedelta(days=4)).replace(day=1)
            n = min(7, (next_month - day).days)
            html = get(aac, day, n)
            for utc, kind, h in ROW.findall(html):
                t = dt.datetime.fromisoformat(utc.replace("Z", "+00:00"))
                events[int(t.timestamp() // 60)] = [1 if kind == "high" else 0, round(float(h) * 100)]
            day += dt.timedelta(days=n)
            time.sleep(1.2)
        ev = [[m, *events[m]] for m in sorted(events)]
        days = sorted({dt.datetime.fromtimestamp(m * 60, dt.timezone(dt.timedelta(hours=10))).date() for m in events})
        gaps = [(a, b) for a, b in zip(days, days[1:]) if (b - a).days > 1]
        if gaps:
            raise SystemExit(f"{name}: missing days {gaps}")
        out["stations"][sid] = {"name": name, "lat": lat, "lng": lng, "events": ev}
        print(f"{name}: {len(ev)} tides, {dt.datetime.utcfromtimestamp(ev[0][0] * 60):%Y-%m-%d} to {dt.datetime.utcfromtimestamp(ev[-1][0] * 60):%Y-%m-%d}")
    OUT.write_text(json.dumps(out, separators=(",", ":")))
    print(OUT, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
