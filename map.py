#!/usr/bin/env python3
"""Cut a fresh Bass Coast map from the latest Protomaps build (about 10 MB, a few seconds).

Needs the pmtiles tool: https://github.com/protomaps/go-pmtiles/releases (check the sha256 GitHub shows).
Run: python3 map.py /path/to/pmtiles
No pmtiles tool? `python3 pm_extract.py https://build.protomaps.com/KEY.pmtiles data/map-NAME-KEY.pmtiles W,S,E,N 15` does the same
with the standard library only (this is how the Mornington Peninsula map, bbox 144.60,-38.56,145.30,-38.12, was made).
Then change MAPFILE in app.js and the file name in bundle.py, bump the version, and delete the old map file.
Phones download the new map once (the old one is removed from their cache).
"""
import json, subprocess, sys, urllib.request
from pathlib import Path

BBOX = "145.0,-38.75,145.9,-38.2"  # Bass Coast Shire plus a margin; the app's places sit inside 145.10-145.76, -38.68 to -38.37
tool = sys.argv[1] if len(sys.argv) > 1 else "pmtiles"
builds = json.load(urllib.request.urlopen("https://build-metadata.protomaps.dev/builds.json"))
key = builds[-1]["key"]  # e.g. 20261230.pmtiles
out = Path(__file__).parent / "data" / f"map-{key}"
subprocess.run([tool, "extract", f"https://build.protomaps.com/{key}", str(out), f"--bbox={BBOX}", "--maxzoom=15"], check=True)
size = out.stat().st_size
if size > 24 * 1024 * 1024:
    sys.exit(f"{out.name} is {size / 1e6:.1f} MB: over Cloudflare's 25 MiB file limit. Shrink BBOX or use --maxzoom=14.")
print(f"{out.name}: {size / 1e6:.1f} MB")
