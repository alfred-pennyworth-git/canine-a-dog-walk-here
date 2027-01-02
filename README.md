# Canine a Dog Walk Here?

A map of where dogs can go in Bass Coast Shire, showing what is open right now and counting down to the
next change. Static web page, no server code.

## Design

Coastal and warm: Nunito font, sea-teal header, sand cards. State colours are the Okabe–Ito set (safe for colour
blindness) and every state also has an icon, a word and, on the map, a line pattern (dashed = no dogs, dotted = not
confirmed). Map: a Bass Coast-only Protomaps file, `data/map-YYYYMMDD.pmtiles` (10 MB, zoom 0-15, made by `map.py`), drawn by
MapLibre GL 5.24.2 + maplibre-gl-leaflet 0.1.4 with PMTiles 4.5.0 and the Protomaps basemaps 5.7.2 style (colours
tuned to the app in `LIGHTMAP`/`DARKMAP` in app.js; fonts and icons in vendor/). The page saves the map file to the
`dogwalk-map` cache after the first visit (skipped with Data Saver) and sw.js answers the map's byte-range requests from
it, so the map works offline and no map company sees where people look. Without WebGL it falls back to plain
OpenStreetMap tiles (online only). Icons are Lucide (ISC), pasted
into app.js. Phone: map full screen, list in a drag-up sheet; tapping a place opens its page with a "today" timeline.
Options: text size (Aa) and colours (light by default, then dark, then same as the phone), both remembered. Reduced motion follows the phone setting.
The icon is a dog, from her painted portrait: glare removed and made lifelike with
FLUX.2 klein, her real coat colour taken from a beach photo. `art/stevie-plain.png` is the edit,
`python3 make_icons.py` adds the question mark and writes every icon size.
Map code, its licences and the font are in `vendor/` (same files as the pinned CDN versions; integrity hashes in
index.html), so nothing loads from outside except the map tiles.
Checked with axe-core 4.14 (WCAG 2.1 AA): no violations in the list or place views.

## Features added 2026-12-31 (second round)

- **Favourites**: star a place on its page; favourites sit at the top of the list (stored on the phone only).
- **Seasonal heads-up**: a notice when daytime rules change within 3 weeks (or changed today), with "See that day".
- **Tides** for Western Port beaches (Cowes, Ventnor, Rhyll, San Remo, Newhaven, Cape Woolamai/Cleeland Bight,
  Corinella, Grantville, Coronet Bay, Tenby Point): today's highs and lows and the best time to go (within 2 h of low
  tide, 6 am to 9 pm, while dogs are allowed). Open-coast beaches and Inverloch have no Bureau station, so they say so.
  `python3 tides.py` fetches 13 months from the Bureau of Meteorology into `data/tides.json`; **run it every December**.
  The Bureau's conditions of use require the copyright line and disclaimers shown on the About page.
  Open-Meteo was tested and rejected: at Stony Point it gave a 0.7 m range against the Bureau's 2.5 m.
- **What's there** for each place, from OpenStreetMap (`data/osm-amenities.json`, refreshed by `build.py --refetch`):
  toilets, parking, water, bins, poo bags, shelter, beach access tracks, and fenced or not for dog parks.
  OpenStreetMap is patchy here (69 bins, 1 poo-bag dispenser in the shire), so the app says "none on the map".
- **Access** for each place (accessible toilets and parking nearby, steps on access tracks, checked notes for Smiths
  Beach and Cowes foreshore) and an Access page (free beach wheelchairs, Changing Places). "Easier access" filter.
- **Vets** page: Bass Coast clinics from OpenStreetMap plus the 24-hour hospital in Dandenong.
- **Snakes**: what to do, dog snakebite first aid, and shared sightings that show on the map for 24 hours.
  A report is a spot and a time only. `worker.js` is the Cloudflare version of the API (D1 database bound as `DB`);
  `trial_server.py` is the same API for a trial on your own machine (SQLite in `~/.local/share/dogwalk/dogwalk.db`).
- **About & privacy** page. `CONTACT` in app.js is the app's email, canineadogwalkhere@proton.me (free
  Proton account, set 2026-12-31). It drives
  "Report a problem" on every place and on the About page.

- **Suggest a missing place** (2026-12-31): a page reached from the box under the list, the About page and
  the "no places match" message. Type, name, what dogs may do, where (my location, a map pick, or typed),
  details. "Send by email" opens a prefilled email to `CONTACT`; "Copy the details" is for phones with no
  mail app. Nothing is stored or shown publicly: each one is checked, then it is added to `build.py`.

## Offline map and alerts (0.10, 2026-12-31)

- **Offline map:** see Design. To refresh the map (yearly is plenty): `python3 map.py /path/to/pmtiles`, then follow
  its printed steps. Must stay under 25 MiB (Cloudflare's per-file limit); it is 10 MB.
- **Alerts for saved places:** a notification at 6 pm the evening before a saved place's daytime rules change
  (summer, Easter). The phone works out the times for the next year (`alertItems()` in app.js, the same sampling
  as the seasonal notice) and posts them with its push subscription to `/api/alerts`; it re-sends them when saved
  places change and once a day when the app is opened. The server only stores and sends: `worker.js` (cron every
  5 minutes) or `trial_server.py` (every minute). Several due at once for one phone are combined into one.
  Push: `push.js` (Worker) and `webpush.py` (trial), VAPID + RFC 8291 encryption with no libraries; both match the
  RFC 8291 worked example (`python3 test_push.py`; push.js was checked the same way in Chromium). The VAPID key is
  made on first use (Worker: D1 `config` table; trial: `~/.local/share/dogwalk/vapid.pem`, mode 600).
  Only push services on fcm.googleapis.com, push.services.mozilla.com, push.apple.com and notify.windows.com are
  accepted. iPhone: only once the app is on the Home Screen (iOS 16.4+).
  Tested end to end on the trial server with a fake push service (`DOGWALK_TEST_PUSH=1`, test-only) that decrypted
  the message and checked the signature. Not yet tested: a real phone.

## Versions

`VERSION` and `RELEASED` in app.js show on the About page. For each release, bump them and `CACHE` in
sw.js (`dogwalk-<version>`) together; `bundle.py` refuses to build if they differ. 0.x = trial, 1.0 = public launch.

- 0.16.22, 2 Jan 2027: visits are counted on the site's own Worker (daily total per country, no outside script, no identifiers); Cloudflare Web Analytics removed.
- 0.16.21, 2 Jan 2027: seasonal easter eggs: shearwaters 23 Sep to 28 Apr, whales May to October, plover chicks in summer, seal pups in November and December, koala joeys in spring and summer, goslings June to November, pobblebonks quiet in winter, a full MotoGP grid on the third weekend of October, more surfers and kitesurfers in the summer holidays.
- 0.16.20, 2 Jan 2027: easter eggs: dog walkers on beaches and trails in the town-button areas, dogs on or off lead by each place's own holiday dog-coast rules (off-lead dogs roam up to 40 m from their owner); mangroves show the tide (added in 0.16.19); the Victorian Desalination Plant with its hidden 1.2 km intake and 1.5 km outlet tunnels drawn to scale; V/Line route 515 coaches Lang Lang - Anderson - Cowes and Wonthaggi - Inverloch on the December 2024 timetable (newest copy found).
- 0.16.19, 2 Jan 2027: easter egg: dirt jumps off Boobialla Road near Surf Beach, with three riders jumping (and the odd whip).
- 0.16.18, 2 Jan 2027: the Penguin Parade keeps time (raft offshore from 45 min before sunset, penguins ashore from 10 min after sunset for about 1.5 hours, viewing lights on); pelican feeding at the San Remo co-op daily 12:00 to 12:30 with a fisherman and a crowd of pelicans; the Churchill Island Clydesdales are gone. The ferry follows the real Western Port Ferries timetable (Stony Point, Tankerton, Cowes; weekday, Saturday, Sunday, public holidays, the summer extra) and a Cowes - Wonthaggi bus runs both ways on the PTV timetable; both have lights after dark. Lights on the Phillip Island bridge, on from sunset to sunrise but off from 19 April to 10 May for the shearwater chicks ("Turn off for take off"); pobblebonks and an eastern long-necked turtle at the Rhyll freshwater ponds (sightings from the Atlas of Living Australia); the frogs call more, with "bonk" marks, in dark mode. the easter eggs now show by how much map is on screen, not zoom number, so phones and computers match: 7 km across or less (the flare and lighthouse 14 km at night, the Grand Prix bikes 28 km). With lots on screen they move every other frame, to go easy on phones. Easter eggs: an LPG tanker at the Esso Long Island Point jetty, Hastings; the flare on the Esso stack (glows in dark mode and shows from zoom 12, as seen from Cowes); the Cape Woolamai light, with a sweeping beam in dark mode. New colours setting "day and night", now the default: dark from sunset to sunrise over Bass Coast (worked out on the phone, switches over by itself); anyone who already picked light, dark or same as phone keeps their choice.
- 0.16.17, 2 Jan 2027: easter eggs: surfers at Cape Paterson too; 30 Frenchmen now stroll roads and tracks across French Island (20 more).
- 0.16.16, 2 Jan 2027: About ends with an Acknowledgement of Country (Bunurong people, Millowl) and a small Aboriginal flag. Easter egg: ten Frenchmen (striped shirt, red scarf, beret, baguette) stroll roads across French Island; short-tailed shearwaters swirl in to the Cape Woolamai rookery; Highland cattle on Churchill Island; surfers at Woolamai and Smiths Beach; kitesurfers on Anderson Inlet; a small dinosaur at Eagles Nest; the Cowes, Stony Point and Tankerton ferry on its real route; eastern curlews at Rhyll Inlet.
- 0.16.15, 2 Jan 2027: unannounced easter eggs at zoom 16 or closer (no Updated note; decoration only: not clickable, hidden from screen readers, still with reduced motion): a wombat on Foots Beach, San Remo; hooded plovers (run, stop, peck) on Surf Beach, Kilcunda East, Williamsons and Wreck Bay; little penguins landing at Summerland Beach, with a raft of them floating offshore; swamp wallabies round Ventnor Rd and Flynns Beach Rd; a pair of black swans on Swan Lake; motorcycles racing the Grand Prix Circuit; a humpback pod off Surf Beach; fur seals at the Nobbies; an echidna at Rhyll - Newhaven Rd and Sunderland Bay Rd; koalas at the Koala Conservation Reserve; purple swamphens at Purple Hen Wines; crayfish in Bourne Creek under the Kilcunda Trestle Bridge; great white sharks off the Nobbies; wallabies bound forward; a row of one tiny picture of each at the very end of About (no words, hidden from screen readers); two pelicans at the San Remo feeding spot; eastern barred bandicoots on Churchill Island; a pair of Cape Barren geese at Coghlan Rd and Ellen Rd, Cowes.
- 0.16.14, 2 Jan 2027: About → Install the app shows both buttons to everyone, Install on Android and Install on iPhone or iPad, each opening its own steps pop-up (Android does the real one-tap install where the browser allows it). The banner shows only this device's button; Android without the browser's install option gets Install on Android (steps) instead of text.
- 0.16.13, 2 Jan 2027: the no-dog coastline buttons keep the current zoom (a picked town or part of the island stays picked; zooming keeps them on, leaving the island turns the island one off). Also 0.16.12 (preview only): "Install on iPhone" (or iPad) button in the banner and About opens a pop-up with the Add to Home Screen steps (Apple allows no real install button). The Android button reads "Install app / for Android only"; more space before the About button.
- 0.16.11, 2 Jan 2027: link preview picture redrawn with everything in the middle, so the Facebook app's square crop cuts nothing off (og-image-2.png; new name so Facebook cannot reuse the old one). No Updated note.
- 0.16.10, 2 Jan 2027: link preview picture and text for Facebook and other sites (og-image.png, 1200×630). After an update, a one-off "Updated to version …" note says what is new (WHATSNEW in app.js; first visits see nothing). The wavy line under the header is now a solid line.
- 0.16.9, 2 Jan 2027: About has an Install the app section with Android and iPhone steps, plus the one-tap Install app button where the browser allows it.
- 0.16.8, 2 Jan 2027: Install app button on phones and computers whose browser allows it (Chrome, Edge, Samsung Internet). iPhone keeps the Share instructions.
- 0.16.7, 1 Jan 2027: Access page phone numbers line up, one per line with the town beside each.
- 0.16.6, 1 Jan 2027: About has a Source code section linking the public GitHub repository (AGPL-3.0).
- 0.16.5, 1 Jan 2027: the app's address is now dogwalkhere.au; the old workers.dev address sends people on to it.
- 0.16.4, 1 Jan 2027: filter buttons wrap onto more lines on wide screens (all 13 show; a mouse couldn't scroll
  the row); on phones the row's right edge fades while more filters are off screen.
- 0.16.3, 1 Jan 2027: a phone can remove its own snake report at once ("Remove my report": the server keeps only a
  hash of a key the phone holds for a day); "It's gone" on others' reports now says on screen that one more person is
  needed, or 24 hours. worker.js and trial_server.py add a `del` column to `snakes`.
- 0.16.2, 1 Jan 2027: picking a spot on the map (snake report, suggestion) works when the tap lands on a place;
  before, it opened that place and cancelled the pick. The Snake? page redraws once reports load, so its buttons show.
- 0.16.1, 1 Jan 2027: About's first line ends "no bullshit and no wombats" (was "no crypto and no bullshit").
- 0.16, 1 Jan 2027: design review fixes. Map pins closer than 42 px become one round count that zooms in when
  tapped; pins are out of the Tab order (the list is the keyboard route); dark-mode locate and zoom buttons readable;
  town, part, filter, date and legend controls 44 px; small text at least .8rem; a picked town is solid teal with a
  tick instead of grey; Access buttons' spoken names start with their visible text; shorter search placeholder.
- 0.15, 1 Jan 2027: "No-dog coastline: all of Bass Coast" button under the towns: red stripes on every stretch of
  coast where dogs are never allowed (Nature Parks, Cowes Main Beach, San Remo jetty beach, Inverloch caravan park to
  Screw Creek, Bunurong beaches), other places hidden; picking a town turns it off. build.py writes it as `nodogshire`.
- 0.14.5, 1 Jan 2027: while the No-dog coastline is on, the other places are hidden from the map so only the red
  stripes show; they come back when it is turned off.
- 0.14.4, 1 Jan 2027: No-dog coastline drawn as red and white diagonal stripes; turning it on clears a picked part of
  the island, and picking a part turns it off.
- 0.14.2, 1 Jan 2027: About opens with the no-accounts/no-bullshit line; "The sign at the entrance always wins" on its
  own line in red (list footer and About).
- 0.14.1, 1 Jan 2027: Privacy section starts "a privacy-focused service" and now matches the code (spam codes kept
  up to a day, push services, backup map, Cloudflare hosting). Spam codes use a random daily secret (`daySalt` in
  worker.js) so they can't be reversed to an address; Worker logs (observability) off.
- 0.14, 1 Jan 2027: "No-dog coastline" toggle in the Phillip Island row: orange dashes on the coast where dogs are
  never allowed (coastline inside or within 30 m of Nature Parks land, plus no-dog beach lines; `no_dog_coast` in
  build.py, about 53 km). Seasonal bans not included. About: "made by a resident".
- 0.13.1, 1 Jan 2027: the app's email is a link on the About and Suggest pages.
- 0.13, 1 Jan 2027: town buttons restyled as places (sea-tinted pills, smaller text; island parts in sand);
  Access page: every named place shows on the map behind the page (`ACCESS_SPOTS`, a few approximate), with
  "Bring the map to the front"; What's there: a red cross on the icon instead of "none"; vets: Directions link
  carries the clinic's name (like places) and each vet has Copy coordinates; About: "Shows".
- 0.12, 1 Jan 2027: picking Phillip Island opens a row of its parts under it (Cowes, Ventnor, Rhyll, Newhaven,
  Cape Woolamai, Smiths Beach, Surf Beach & Sunderland Bay; `PARTS` in app.js); tapping a picked part goes back to
  the whole island. "Copy coordinates" on each place page (for Google Maps or any map app).
- 0.11, 1 Jan 2027: town shortcuts above the search box (Grantville, Corinella & Coronet Bay, Phillip Island,
  San Remo, Wonthaggi, Cape Paterson, Inverloch): tap to zoom in (button goes grey), tap again to zoom back out.
  "Set as home map" makes the app open on that town (saved on the phone). Town areas: `TOWNS` in app.js.
- 0.10.5, 1 Jan 2027: Wetlands Farm, Rhyll (was Wild Food Farm; dog friendly, local report). Sources can be a
  report with no link.
- 0.10.4, 1 Jan 2027: backup map (phones without WebGL) in dark mode keeps land lighter than the sea.
- 0.10.3, 1 Jan 2027: Cloudflare Web Analytics on (replaced in 0.16.22 by counting on the site's own Worker).
- 0.10.2, 1 Jan 2027: dark map with lighter land and a deeper blue sea (more contrast); "Report at my location"
  says how far outside Bass Coast the phone puts you, and how accurate that is, instead of just refusing.
- 0.10.1, 1 Jan 2027: first version on Cloudflare. The map works with hosts that ignore byte ranges (Cloudflare
  static assets send the whole file: the page keeps it, saves it for offline use and cuts the pieces itself).
- 0.10, 31 Dec 2026: offline Bass Coast map (Protomaps file on this site, replaces OpenFreeMap); alerts for saved
  places; Cloudflare set-up moves from Pages + KV to a Worker + D1 (cron for alerts; KV's free list limit was too low).
- 0.9.1, 31 Dec 2026: snake reports are a spot and a time only (free-text note dropped, for Play Store user-content rules).
- 0.9, 31 Dec 2026: trial with tides, facilities, access, favourites, vets, snakes, suggest a place.

## Code on GitHub

Public repository: https://github.com/alfred-pennyworth-git/canine-a-dog-walk-here (made public 1 Jan 2027; it was
deleted and recreated that day so no copy of the pre-release history remains). Commits are made as
"Canine a Dog Walk Here" <canineadogwalkhere@proton.me>, not a personal name. Notes about one machine's setup go in
`LOCAL.md`, which is not in git.

## Licence

Code: GNU AGPL 3.0 or later (`LICENSE`). The dog icon and portrait are all rights reserved; the places and map data
are ODbL (from OpenStreetMap); the tide data is the Bureau of Meteorology's; `vendor/` keeps its own licences. Details
in `LICENSE-OTHER.md`.

## Cloudflare

Live at https://dogwalkhere.au (domain added 1 Jan 2027; www redirects to it with a Cloudflare Redirect Rule). The
first address, https://canine-a-dog-walk-here.canineadogwalkhere.workers.dev, still serves the files, but index.html
sends visitors on to dogwalkhere.au. A Worker with static
assets (not Pages: Pages has no scheduled jobs, which alerts need), D1 database `dogwalk` bound as `DB`, free plan.
Cloudflare builds from GitHub: every push to main runs `python3 bundle.py` then `npx wrangler deploy`. The Worker is
named after the Cloudflare project (`canine-a-dog-walk-here`, also `name` in wrangler.jsonc). The D1 tables are made
on first use.
- Static assets ignore byte ranges (the whole map file comes back with status 200 and no content type); app.js
  handles that. Keep the map file under 25 MiB (the static-asset limit).
- Still to do: alerts on a real phone and a snake report.
- Visit counts (from 0.16.22): the app sends one POST to `api/open` when it opens; worker.js writes one Analytics Engine
  data point (dataset `dogwalk_opens`, binding `OPENS`): the UTC day and the country code, nothing else. No script from
  another site. Read it in the dashboard (Analytics & logs > Analytics Engine) or with the SQL API, e.g.
  `SELECT index1 AS day, blob1 AS country, SUM(_sample_interval) AS opens FROM dogwalk_opens GROUP BY day, country ORDER BY day DESC`.
  Turn off Web Analytics for the site in the dashboard (it was on from 1 Jan 2027 to 2 Jan 2027).

## Publishing

`python3 bundle.py` makes `dist/` (and `dist.zip`) with only the public files. Any static host with HTTPS and byte
ranges serves the app; snake reports and alerts need `worker.js` (Cloudflare) or `trial_server.py`.
`sw.js` gives offline use; change `CACHE` there if the file list changes.
Temporary hooded plover signs are not in the data: the app shows a season warning from August to March.

## Run it

```bash
python3 -m http.server 8491 --bind 127.0.0.1 --directory ~/Documents/canine-a-dog-walk-here
```

Then open <http://localhost:8491/>. `test.html` on the same server checks the time rules.

## Files

| File | What it does |
|---|---|
| `build.py` | The rules and places (edit these here), plus geometry from OpenStreetMap. Writes `data/places.json` |
| `rules.js` | Works out each state and countdown in Victorian time |
| `app.js`, `index.html`, `style.css` | Map, list and filters |
| `sw.js` | Offline copy, the map file's byte ranges, and alert notifications |
| `worker.js`, `push.js`, `wrangler.jsonc` | Cloudflare: the API, Web Push, settings |
| `trial_server.py`, `webpush.py` | A trial server with the same API (SQLite) |
| `tides.py`, `map.py`, `make_icons.py` | Tide tables (every December), the map file, the icons |

After editing a rule: `python3 build.py`, then update `CHECKED` in `build.py` if you re-read the sources.
`python3 build.py --refetch` downloads fresh map data.

Easter school holiday dates are listed in `rules.js` up to April 2030.

## Sources (read 31 Dec 2026)

- Council, "Where can I walk my dog?" (main source)
- Phillip Island Nature Parks and Council brochure, 2025 (Phillip Island beaches and reserves)
- Parks Victoria site pages (Yallock-Bulluk and Bunurong coast)
- News and tourism sites for the Lovers Walk rule, one dog park, walks and cafes. Each popup links its source.

## To check on the ground

- **Cape Paterson, First Surf Beach:** Council's page contradicts itself. The stricter rule is shown.
- **Phillip Island off-lead beaches at Easter:** the brochure restricts them, the Council page does not say so.
  The stricter rule is shown.
- **Line ends** are placed from street names and the brochure map, not surveyed.
- **Approximate pins:** Glen Forbes reserve, Headland Way dog park, Bay Beach.
- **Lovers Walk:** rule comes from local news.
- **Not confirmed:** nature conservation reserves and the Ecovillage dog park.
- **Cafes and pubs:** from travel guides, none contacted.
- **Not included:** temporary hooded plover closures, and venues that could not be located
  (Teepees and Vanilla Lounge in Inverloch, The Store at Ventnor).

## Trial server

`python3 bundle.py`, then `python3 trial_server.py [port]` serves `dist/` and the same API as the Worker on
127.0.0.1, with SQLite in place of D1. Data goes in `~/.local/share/dogwalk/` (or the folder in `DOGWALK_DATA`).
Phones need HTTPS for the service worker and alerts, so put it behind an HTTPS proxy to try it on a phone.
