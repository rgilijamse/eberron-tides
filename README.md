# Tides of Khorvaire

Tide tables for the coasts of Khorvaire, made for a Zeitgeist campaign set in Eberron.

Choose a place, from the list or on the map, and a date in the Eberron calendar. The page shows
the tide curve for that day, the times of high and low water, the phases of the twelve moons, and
a table for the whole month with spring and neap tides. It is available in Dutch and English.

Live at https://eberron-tides.drakenraad.nl (also https://getijden.drakenraad.nl).

The page is static. All calculations run in the browser.

## Hosting

Served as a Cloudflare Worker with static assets only. `wrangler.jsonc` points Cloudflare at the
`site/` folder, which is published without a build step. A push to `main` is live within a minute.
Other branches get their own preview URL.

`site/_headers` sets the response headers Cloudflare sends.

Locally: open `site/index.html` directly in a browser.

## Files

| File | Contents |
| --- | --- |
| `site/index.html` | Page layout and styles |
| `site/app.js` | User interface |
| `site/tides.js` | The tide and moon-phase model |
| `site/seas.js` | Seas and large lakes, with the strength and timing of their tides |
| `site/locations.js` | Coastal places: position, sea, and the effect of the local coast |
| `site/map.js` | Geometry of the map: coastline, islands, lakes, rivers, mountains, labels |
| `site/i18n.js` | Page texts in Dutch (`nl`) and English (`en`) |
| `test/tides.test.js` | Tests for the model, not published |

## Adding or changing places

Places are in `site/locations.js`. The model covers all of Eberron, so a place can be anywhere:

- `sea`: the sea the place lies on, from `site/seas.js`
- `lat`, `lon`: latitude (north positive) and longitude (east positive, Passage is at 0)
- `gain`: how much the coast raises the tide, 1 by default, higher in a bay that narrows
- `resonance`: extra amplification in a resonating bay, 1 by default
- `delay`: extra hours before high water arrives, compared to the sea, 0 by default
- `map`: position on the schematic map (`x` 0–200, `y` 0–130, not to scale), with an optional
  `label` side: `left`, `right` (default), `above` or `below`
- `region` and `note`: location and a short note for the DM, each with a Dutch (`nl`) and
  an English (`en`) text

A place without `map` appears in the list but not on the map.

Seas are in `site/seas.js`. Each has an `amp`, half the tidal range in meters from Zarantyr alone
on an open coast at the equator, a `daily`, the same for the waves that make the two high waters
of a day differ, and a `lag`, the hours between a moon passing overhead and high water. For a place, half the range is `amp × gain × resonance × cos²(lat)`. The spring tide range
is about 3.2 times that.

The sourcebooks don't describe the tides, so these values are estimates based on the shape of the
coast. The tide is higher in a bay that narrows than on an open coast, and barely noticeable on a
lake. A bay of about a quarter of a tidal wavelength resonates. Kraken Bay, 430 km long on the
map, does so if it is about 160 m deep. On Earth, the Bay of Fundy is an example. Narrow channels
between islands, as around Cliffscrape, also cause high tides and strong currents.

Latitudes and longitudes are read from the world map at https://eberronmap.johnarcadian.com/. That
map has no grid. The readings assume that it shows the whole world in a Mercator projection, and
that the equator runs through Stormreach, as *An Adventurer's Guide to Eberron* says. The formula
is at the top of `site/locations.js`.

After a change, run `node --test` (Node 20 or later), then commit and push.

## Sharing

The address bar keeps the place, date, magic factor and language, for example
`#plaats=sharn&datum=1000-3-15&taal=en`. Send that link to your DM to open the same day.
Without `taal`, the page follows the browser's language.

## The model

The tidal pull of a moon is its mass divided by the cube of its distance. If all moons have the
same density, this is proportional to the cube of the moon's apparent size in the sky. With the
canon diameters and distances, Zarantyr causes over 80% of the lunar tide and Olarune about 9%.
The seven most distant moons together account for less than 1%. The sun is set at 0.46 × Zarantyr,
the same ratio as on Earth.

With the density of Earth's moon, Zarantyr would pull about 900 times as hard. At magic factor 1
it is set to pull about as hard as Earth's moon. The magic factor multiplies all heights.

The moon phases follow the Eberron Cosmology / Calendar Tool by Wizards of the Coast (2004). Each
moon has a cycle of a fixed number of weeks, and all moons were full on 1 Zarantyr −2202 YK. By
this reckoning, Rhaan is full on 15 Therendor 1000 YK, the Night of the Mirror Moon in Passage.

Zarantyr orbits at about 5.4 times the radius of Eberron, taking the 16,500 mile circumference
from the world map in the *Eberron Campaign Setting*. It therefore pulls noticeably harder on the
near side of the planet than on the far side, and the two high waters of a day differ. Around
40 degrees latitude there is almost no difference. Closer to the equator, the high water on the side
of Zarantyr is the higher one. Closer to the poles, it is the other one.

The model assumes that the moons stay above the equator, like the Ring of Siberys. Times are local
solar time.

The page also shows the highest spring tide of the year and the next great conjunction, when the
heaviest moons are full or new at almost the same time. This happens about once every twelve years.

See `site/tides.js` and "How these tables are calculated" at the bottom of the page for details.

---

Fan work for an Eberron campaign. Eberron belongs to Wizards of the Coast.
