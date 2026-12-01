# Tides of Khorvaire

A tide guide for the harbors of Eberron, made for a Zeitgeist campaign.
Pick a place (from the list or on a small clickable map) and a date in the Eberron calendar and get the day's tide curve, high and low
water, the phases of all twelve moons, and a month overview with spring and neap tides.
The page is available in Dutch and English.

Live at https://eberron-tides.drakenraad.nl (also https://getijden.drakenraad.nl).

It is a static page: all calculations run in the browser, there is no backend.

## Hosting

Served as a Cloudflare Worker with static assets only. `wrangler.jsonc` points Cloudflare at the
`site/` folder, which is published as is: no build step, no framework. Every push to `main` is
live within a minute; other branches get their own preview URL.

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
- `map`: position on the schematic map (`x` 0–200, `y` 0–140, not to scale), with an optional
  `label` side: `left`, `right` (default), `above` or `below`
- `region` and `note`: location and a short note for the DM, each with a Dutch (`nl`) and
  an English (`en`) text

The values are invented from the shape of the coast: a funnel-shaped bay amplifies the tide, an
open coast gives an ordinary tide, a lake almost none. A bay roughly a quarter of a tidal
wavelength long (around 250 km at 50 m depth) resonates and gets Bay of Fundy tides: see
Kraken Bay. Archipelagos with narrow channels, like the Lhazaar islands around Cliffscrape, get
large tides and strong currents.

After a change: commit and push.

## Sharing

The address bar keeps the place, date, magic factor and language, for example
`#plaats=sharn&datum=1000-3-15&taal=en`. Send that link to your DM to open the same day.
Without `taal`, the page follows the browser's language.

## The model

A moon's tidal pull scales with its mass divided by the cube of its distance; at equal density
that is its apparent size in the sky, cubed. With the canon diameters and distances, Zarantyr
gives over 80% of the tide and Olarune about 9%; the seven distant moons together less than 1%.
The sun counts as it does on Earth, at 0.46 × Zarantyr.

Taken literally, Zarantyr would pull some 900 times harder than Earth's Moon. At magic factor 1
it pulls about as hard as our Moon instead; the magic factor scales all heights.

Moon phases follow the Eberron Cosmology / Calendar Tool by Wizards of the Coast (2004): each
moon has a cycle of a whole number of weeks, and all moons were full together on
1 Zarantyr −2202 YK. This puts Rhaan full on 15 Therendor 1000 YK, the Night of the Mirror Moon
in Passage.

The moons are assumed to orbit above the equator, so each day has two nearly equal high
waters. Times are local solar time.

See `site/tides.js` and "About this model" at the bottom of the page for details.

---

Fan work for an Eberron campaign. Eberron belongs to Wizards of the Coast.
