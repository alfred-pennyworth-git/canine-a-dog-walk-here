"""Copy only the files the public site needs into dist/ and dist.zip."""
import shutil
from pathlib import Path

ROOT = Path(__file__).parent
FILES = ['index.html', 'style.css', 'rules.js', 'app.js', 'sw.js', 'manifest.webmanifest',
         'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'og-image-2.png', 'og-image.png', 'data/places.json', 'data/places-mp.json', 'data/tides.json',
         'vendor/leaflet.js', 'vendor/leaflet.css', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css',
         'vendor/leaflet-maplibre-gl.js', 'vendor/nunito-latin-wght-normal.woff2',
         'data/map-20261230.pmtiles', 'data/map-mp-20261230.pmtiles', 'vendor/pmtiles.js', 'vendor/basemaps.js',
         *[f'vendor/sprites/{t}{x}.{e}' for t in ('light', 'dark') for x in ('', '@2x') for e in ('json', 'png')],
         *[f'vendor/fonts/{f}/{r}.pbf' for f in ('Noto Sans Regular', 'Noto Sans Medium', 'Noto Sans Italic') for r in ('0-255', '256-511', '8192-8447')],
         'vendor/LICENSE-pmtiles.txt', 'vendor/LICENSE-protomaps-basemaps.txt', 'vendor/LICENSE-protomaps-sprites.txt', 'vendor/LICENSE-noto-sans.txt',
         'vendor/LICENSE-leaflet.txt', 'vendor/LICENSE-maplibre-gl.txt', 'vendor/LICENSE-maplibre-gl-leaflet.txt', 'vendor/LICENSE-nunito.txt']

# The version shown on the About page must match the service worker cache, or phones keep old files.
import re
ver = re.search(r"const VERSION = '([^']+)', RELEASED = '(\d{4}-\d\d-\d\d)'", (ROOT / 'app.js').read_text())
cache = re.search(r"const CACHE = 'dogwalk-([^']+)'", (ROOT / 'sw.js').read_text())
if not ver or not cache or ver[1] != cache[1]:
    raise SystemExit(f"Version mismatch: app.js VERSION {ver and ver[1]!r}, sw.js CACHE {cache and cache[1]!r}. Bump both.")

dist = ROOT / 'dist'
shutil.rmtree(dist, ignore_errors=True)
for name in FILES:
    (dist / name).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(ROOT / name, dist / name)
shutil.make_archive(str(ROOT / 'dist'), 'zip', dist)
print(f'{len(FILES)} files -> dist/ and dist.zip')
