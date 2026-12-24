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
| `site/locations.js` | Coastal places: position, tide, map label and texts |
| `site/map.js` | Geometry of the map: coastline, islands, lakes, rivers, mountains, labels |
| `site/i18n.js` | Page texts in Dutch (`nl`) and English (`en`) |
| `simulation/` | Simulation of the oceans, and a script to look up the tide for a place. Not published |
| `test/tides.test.js` | Tests for the model. Not published |

## Adding or changing places

Places are in `site/locations.js`. A place can be anywhere on the coasts of Eberron:

- `lat`, `lon`: latitude (north positive) and longitude (east positive, Passage is at 0)
- `tide`: the tide caused by Zarantyr alone, at magic factor 1. There are three waves, coming
  twice, once and three times a day. Each has half its range in meters, and the delay of high
  water after the moon passes, in hours
- `map`: position on the schematic map (`x` 0–200, `y` 0–130, not to scale), with an optional
  `label` side: `left`, `right` (default), `above` or `below`. A place without `map` appears in
  the list but not on the map
- `region` and `note`: location and a short note for the DM, each with a Dutch (`nl`) and
  an English (`en`) text

To get the `tide` line for a new place:

    python3 simulation/lookup.py <lat> <lon>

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

Zarantyr is so close that it pulls noticeably harder on the near side of the planet than on the far
side. This adds weaker waves that come once and three times a day, so the high waters of a day
differ.

The model assumes that the moons stay above the equator, like the Ring of Siberys. Times are local
solar time.

The page also shows the highest spring tide of the year and the next great conjunction, when the
heaviest moons are full or new at almost the same time. This happens about once every twelve years.

### The simulation

The sourcebooks don't describe the tides. The strength and timing at each place come from
`simulation/`, which computes the tide in all the oceans of Eberron. It solves the linear shallow
water equations on a rotating sphere, with friction, on a grid of a quarter of a degree.

`land-sea.png` is a coarse grid of land and sea, based on the world map. The depth of the seas is
invented: 4,500 m in the ocean, about 100 m along the south coast of Khorvaire and 200 m along
other coasts. The depths were chosen from a series of runs, because these gave a plausible result.

What to expect from it:

- The proportions are fairly stable. In almost every run, Kraken Bay had the strongest tide of the
  places on this site, and Sharn and Korranberg had very little.
- The times are not. With a different ocean depth they shift by hours.
- The Hilt and the Scions Sound are only a few grid cells wide, so the results there are rough.

To run it again, for example with other depths (needs gcc, numpy, scipy and opencv-python):

    python3 simulation/simulate.py --coarse    # about two minutes, prints Kraken Bay only
    python3 simulation/simulate.py             # about half an hour, writes coast.npz

Then update the `tide` lines in `site/locations.js` with `lookup.py`.

See `site/tides.js` and "How these tables are calculated" at the bottom of the page for details.

---

Fan work for an Eberron campaign. Eberron belongs to Wizards of the Coast.
