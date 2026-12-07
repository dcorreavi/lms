# Madrid course map

A course-navigation layer for **A1 · Unit 0 “Primeros pasos”**, redesigned as a
game world rather than a list of lessons. It keeps the real Madrid geography and
connects the map pins to the **existing lessons, lesson player and progress
tracking**.

The map uses the current brand system: **Onest**, ink `#0E0E12`, brand blue
`#3B2BF5`, coral `#FF4438`, cool greys (`#F3F4F6`, `#E3E5EA`) and mint/yellow
accents. The warm cream/dark-green prototype palette has been removed from the
map base, labels, landmark drawings, cards and controls.

The map is now part of the student home:

```sh
python3 -m http.server 8766
```

Then sign in and open **http://localhost:8766/home/**. The course section is a
map preview by default, with a **Map view / List view** toggle. **Explore map**
opens the full-screen version at **http://localhost:8766/map/**. (The repo already
uses port 8766 for the student area, so the same server is fine.)

Opening `/map/` without a course payload shows the standalone demo. The student
home always opens it with the live lesson data attached.

| The map | The lesson card |
|---|---|
| ![Desktop](preview-desktop.jpg) | ![Mission card](preview-sheet.jpg) |

The course map section on the student home (map preview by default, list one
click away):

![Course map on the student home](preview-home-map.jpg)

A live course map opened from the student home, with only Lesson 1 published:

![Live course map](preview-live.jpg)

| Unit complete | Phone |
|---|---|
| ![Completed](preview-complete.jpg) | ![Phone](preview-mobile.jpg) |

A discovery stop, optional and separate from the lessons. The card now opens a
four-step listening lesson instead of only showing a cultural fact:

![Discovery](preview-discovery.jpg)

On a phone the mission card becomes a bottom sheet; the map stays above it:
[phone mission card](preview-mobile-sheet.jpg).

## How it plugs into the student home

- `home/index.html` keeps the sidebar, course header and featured next lesson.
  The old lesson list is now the **List view** inside the course map section.
- The course map section shows a **live map preview** (an iframe of `/map/`
  in embed mode) and a link to the full map. The map is the default view; the
  list is still one click away, and the choice is remembered.
- The home sends a compact `lms` payload to the map: level, unit, mapped lessons,
  localized titles/goals, activity count, minutes, completion percentage, the
  next lesson and whether the student is on a trial. No second progress store.
- Every map CTA opens the existing lesson player at
  `../lesson/?id=<lesson_id>`. The map does not reimplement learning.
- The map's XP is a display layer derived from completed lessons (50 XP each);
  it is not a second progress table. Discovery visits are optional and local.
- The map itself is never locked: students can explore all pins and see the
  curriculum. Individual lessons are locked when the trial/course rules say so.
- `map/data/lesson-locations.js` is the one bridge between curriculum and
  geography: `map_id`, `lesson_id`, unit position, lesson position. Lesson 2 is
  mapped but not published yet, so its place shows as **Coming soon**.
- If a course has no mapped lessons, the home falls back to the list view.

## Madrid icons added to the map

The map now carries a layer of recognizable Madrid drawings, placed at their
real OSM positions rather than invented scenery:

- **Palacio Real** and the **Fuente de los Tritones** in Plaza de Oriente
- **Teatro Real** by Plaza de Isabel II
- **Casa de la Panadería** on Plaza Mayor
- **Mercado de San Miguel**, with its iron-and-glass roof
- **Casa de la Villa** and the old-town lanes around Plaza de la Villa
- **Arco de Cuchilleros**
- **Casa de Correos** and its clock tower at Puerta del Sol
- **El Oso y el Madroño**
- **San Ginés** churros cart
- The **Tiketiko** bakery and **Hey My Coffee** café shopfronts

Each one has a hand-lettered label in the same Caveat/ink language as the rest
of the map. The drawings are illustrations, not new geography: the streets,
buildings and squares underneath remain the real OSM geometry.

## What changed after the UX review

- **The map is now a game world.** Warmer coral/peach rooftops, stronger green
  spaces, hand-lettered plaza labels, a hand-drawn “Madrid” cartouche, a compass
  and scale, plus the Madrid icon layer above and small ambient details: people,
  pigeons, a cat, a dog, a bicycle, café tables, a bakery basket and market stalls.
- **Missions are the primary interaction.** The café and bakery are mission
  tiles with their own icons, numbers and states: next, selected, walking
  (with a progress ring), completed, and discovery.
- **A visible journey.** The top rail shows Bakery → Café → El Retiro. Completed
  steps turn green; the next one is blue; El Retiro is locked until Unit 0 is
  finished. The bottom dock always answers “what is next?”.
- **A real lesson/mission card.** Tapping a place opens a bottom sheet with the
  real lesson title, place, duration, activity count, learning goals, the task,
  the reward (50 XP), the **Featured local** rating/review/signature order and a
  clear **Start lesson** / **Continue lesson** action. The local tip changes to
  **Local tip unlocked** once the lesson is complete. The secondary action still
  lets the avatar walk there for the map feel.
- **Discovery stops.** Plaza Mayor, Puerta del Sol and Mercado de San Miguel are
  optional gold pins. They open a short listening lesson (`../discovery/`): six
  words, a ~50-second guide narration, six comprehension questions and the
  transcript. Finishing adds +10 XP. They do not block the lesson path.
- **Neighborhood unlocking.** Completing both missions clears the El Retiro veil,
  opens the district step in the rail, and changes the dock to “Neighbourhood
  complete”. The El Retiro step can then pan the map east.
- **Top progress, center map, bottom context.** The old left-hand cards are gone.
  The top HUD carries the unit, mission count and XP; the map gets the space; the
  bottom card carries the current action.
- **Less visual noise.** Discovery labels appear only on hover/selection; street
  labels are quiet; mission labels are reserved for the two actual missions.

## The two real places

The geometry comes from OpenStreetMap. For this demo the venues keep their real
names, addresses and Google ratings; they are the top-rated pair we found in the
Sol / Austrias area:

| Mission | Real place | Google | Signature order |
|---|---|---|---|
| 1 · panadería | **Tiketiko**, C. de Segovia, 1 | Not listed yet | Caramel pork shiopan + ube matcha |
| 2 · café | **Hey My Coffee - Sol**, C. de Tetuán, 22 | **4.8★** · 858 reviews | Flat white + blueberry banana cake |

Sources checked for the demo:

- [Hey My Coffee - Sol rating and reviews](https://www.top-rated.online/cities/Madrid/place/p/13812421/Hey+My+Coffee+-+Sol?scope=general&facet=education#1)
- [Hey My Coffee on Roaster Route](https://roasterroute.com/spain/hey-my-coffee-sol/)
- [Tiketiko official site](https://tiketiko.com/)
- [Tiketiko editorial review](https://verydiferente.com/comer-y-beber/tiketiko-una-pasteleria-asiatica-en-el-madrid-de-los-austrias/)

The mission card now carries a **Featured local** block: for Google-listed
places it shows the Google rating and review count; for Tiketiko it shows
**Independent bakery** and links to the bakery's own site, because Tiketiko has
no Google Maps listing yet. The coffee quote is from **Sam L. on Google**; the
Tiketiko quote is from **Madrid Diferente**, clearly attributed. Ratings were
checked on 4 December 2026 — verify them with the venue before publishing.

This is the pitch slot: the card is a native recommendation the venue can own,
with a direct Google Maps link. The student gets a real place to visit; the
venue gets a reason for a coffee or bakery stop. The copy is written so a
partner offer (a free tapa, a discount, a stamp) can be added later without
changing the lesson player.

No business logos or photos are copied. The base map shows street and public-
square names for orientation. The doodles are decorative additions, not invented
geography: the streets and buildings underneath remain the real OSM shapes.

## The map data (important)

The map is **not drawn from imagination**. `data/map-data.js` is generated from a
real OpenStreetMap extract:

- Bounding box: `-3.7145, 40.4120, -3.6990, 40.4205`
- Source: the public OSM API (`/api/0.6/map`)
- Extract date: 4 December 2026
- Contains real building footprints, streets, squares, gardens, trees, fountains
  and metro stations.
- Licence: **© OpenStreetMap contributors, ODbL 1.0**
  <https://www.openstreetmap.org/copyright>

Attribution is visible on the map (bottom right on desktop, above the dock on
mobile), on every open mission card (top-left of the image), in the cartouche,
and under the home map preview. The generated data file also carries the
attribution header.

To rebuild it:

```sh
sh tools/fetch_extract.sh
```

This downloads `tools/sol.osm` and runs `tools/build_map.py`. The raw `.osm` file
is not committed.

### A note on MapLibre

The UX review suggested a custom MapLibre style. This mockup uses a custom SVG
renderer generated from the same OSM data instead: it gives total control of
colours, typography and labels, needs no tile server, and keeps the prototype
self-contained. MapLibre is still the right production path if we later need
smooth continuous zoom, vector tile hosting or much larger city coverage.

## Files

| File | What it is |
|---|---|
| `index.html` | map page shell, top HUD, lesson/mission card, lesson preview |
| `styles.css` | map styling, hand-lettered labels, markers, sheet, embed mode, responsive layout |
| `app.js` | map renderer, doodles, pathfinding, walking, journey, XP, discoveries, live payload, EN/RU |
| `data/lesson-locations.js` | the lesson ↔ map-location bridge used by the student home |
| `data/map-data.js` | generated real-OSM data (about 530 KB) |
| `assets/elena.jpg` | Elena, cropped from the lesson's own character reference |
| `tools/build_map.py` | OSM XML → map-data.js |
| `tools/fetch_extract.sh` | fetch the bbox and rebuild |
| `home/index.html` | the student home, now with map preview + Map/List toggle |
| `preview-*.jpg` | screenshots from the current build, including the home map preview |

## What is mocked (and what comes next)

- The integrated home/map flow uses the student's real Supabase enrollment,
  lessons and activity progress. The **standalone `/map/` demo** still has the
  “complete mission” buttons; those are not used when the page is opened from
  the student home.
- Pilot Lesson 2 (café) is in `supabase/016_a1_u0_l2.sql`. Apply it once and the café stop becomes playable; until then it shows **Coming soon**.
- Tiketiko (Calle Segovia 1) is a real bakery — official site, press and
  delivery listings — but it has **no Google Maps listing**, so it is not used
  as a Google-rated mission. Its old 5.0/222 claim was bad scraped data.
- The photo → avatar flow is **not** in this build, by request. Next iteration:
  upload a photo, generate the avatar, put it on the map and into the lesson
  images (Elena is the placeholder for now).
- The El Retiro veil and district step are a visual demonstration. With only
  Lesson 1 published, the map correctly stays “Up to date” and does not pretend
  the whole unit is complete.
- Challenge locations (the “advanced” type in the review) are not added yet.
  The discovery pins show how a second location type behaves without changing
  the lesson path.
- The café lesson has six Madrid scenes; the bakery lesson has four. This map
  starts with the two production stops, Tiketiko and Hey My Coffee; the same map
  can grow east when the next unit opens.
- The map's location mapping currently lives in `data/lesson-locations.js`. The
  next step for production is the same fields in a Supabase `lesson_locations`
  table so the editor can manage them without a code change.
- The two demo venues are overridden in `PLACE_OVERRIDES` inside `app.js`; the
  generated OSM geometry file stays untouched, and the lesson ids in Supabase do
  not change.

## Demo shortcuts

These apply when `/map/` is opened on its own, without the `lms` payload:

- `?lang=ru` — Russian UI
- `?done=1` — Mission 1 completed
- `?done=2` — both demo missions completed, veil cleared
- `?sheet=1` / `?sheet=2` — open a mission card
- `?discovery=plaza-mayor` — open a discovery card
- `?walk=1` — send Elena to Mission 1 on load
- `?nofog=1` — hide the El Retiro veil

The reset button (top right) clears the saved demo state; the language preference
is kept. It is hidden in the live student flow.
