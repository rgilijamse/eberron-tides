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
| `site/locations.js` | Coastal places and their tide parameters |
| `site/map.js` | Geometry of the map: coastline, islands, lakes, rivers, mountains, labels |
| `site/i18n.js` | Page texts in Dutch (`nl`) and English (`en`) |

## Adding or changing places

Everything is in `site/locations.js`. Per place:

- `amp`: half the tidal range in meters from Zarantyr alone, at magic factor 1
  (the spring tide range is about 3.2 × `amp`, the neap tide range about 1 × `amp`)
- `lag`: hours between a moon passing overhead and high water at that place
- `map`: position on the schematic map (`x` 0–200, `y` 0–130, not to scale), with an optional
  `label` side: `left`, `right` (default), `above` or `below`
- `region` and `note`: location and a short note for the DM, each with a Dutch (`nl`) and
  an English (`en`) text

The sourcebooks don't describe the tides, so these values are estimates based on the shape of the
coast. The tide is higher in a bay that narrows than on an open coast, and barely noticeable on a
lake. In a bay of about a quarter of a tidal wavelength (around 250 km at a depth of 50 m), the
tide resonates. This is the case in Kraken Bay, and on Earth in the Bay of Fundy. Narrow channels
between islands, as around Cliffscrape, also cause high tides and strong currents.

After a change: commit and push.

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

The model assumes that the moons stay above the equator, so the two high waters of a day are
almost equal. Times are local solar time.

See `site/tides.js` and "How these tables are calculated" at the bottom of the page for details.

---

Fan work for an Eberron campaign. Eberron belongs to Wizards of the Coast.
