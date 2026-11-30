# Getijden van Khorvaire

Getijdenwijzer voor havens in Eberron, voor de Zeitgeist-campagne.
Statische pagina: alle berekeningen draaien in de browser, er is geen backend.

## Draaien

Gehost als Cloudflare Worker met alleen statische bestanden, publiek op
https://getijden.drakenraad.nl. `wrangler.jsonc` wijst Cloudflare naar de map `site/`, die het
publiceert zoals die is: geen build-stap, geen framework. Elke push naar `main` staat binnen een
minuut live; een andere branch krijgt een eigen preview-adres.

`site/_headers` zet de headers die Cloudflare meestuurt.

Lokaal: open `site/index.html` direct in een browser.

## Plaatsen toevoegen of aanpassen

Alles staat in `site/locations.js`. Per plaats:

- `amp`: halve getijslag in meters voor Zarantyr alleen (springtij is ongeveer 3,2 x amp)
- `lag`: uren tussen de doorgang van de maan en hoogwater
- `region` en `note`: ligging en toelichting voor de DM, elk met een Nederlandse (`nl`) en Engelse (`en`) tekst

Teksten van de pagina zelf staan in `site/i18n.js`, ook per taal.

Na een wijziging: committen en pushen.

## Delen

De adresbalk onthoudt plaats, datum, magiefactor en taal, bijvoorbeeld
`#plaats=sharn&datum=1000-3-15&taal=en`. Zonder `taal` volgt de pagina de taal van de browser. Die link kun je zo naar de DM sturen.

## Model

Zie `site/tides.js` en "Over dit model" onderaan de pagina. Maancycli en startpunt
komen uit de Eberron Cosmology / Calendar Tool van WotC (2004).
