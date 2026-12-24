// Tests voor het getijdenmodel. Uitvoeren met: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

globalThis.window = globalThis;
for (const f of ["tides", "seas", "i18n", "locations"]) require(path.join(__dirname, "..", "site", f + ".js"));
const T = globalThis.Tides, SEAS = globalThis.SEAS, LOCS = globalThis.LOCATIONS;
const moon = (name) => T.MOONS.find((m) => m.name === name);
const place = (o) => T.site(Object.assign({ id: "test", sea: "thunder-sea", lat: 0, lon: 0 }, o), SEAS);
const highs = (S, n) => T.extremes(n, S).filter((e) => e.kind === "HW").map((e) => e.v);
const day = T.dayNumber(1000, 2, 23);

test("datums gaan heen en terug, ook voor het jaar 0", () => {
  for (const [y, m, d] of [[1000, 1, 1], [998, 12, 28], [0, 7, 14], [-500, 3, 9]])
    assert.deepEqual(T.dateFromDay(T.dayNumber(y, m, d)), { year: y, month: m, day: d });
});

test("Rhaan is vol op 15 Therendor 1000 en 993 (Night of the Mirror Moon)", () => {
  assert.ok(T.fullOnDay(moon("Rhaan"), T.dayNumber(1000, 3, 15)));
  const y993 = Array.from({ length: 28 }, (_, i) => i + 1).filter((d) => T.fullOnDay(moon("Rhaan"), T.dayNumber(993, 3, d)));
  assert.ok(y993.some((d) => d >= 11 && d <= 17), "vol op " + y993);
});

test("elke plaats heeft een bestaande zee, teksten en een geldige ligging", () => {
  assert.equal(new Set(LOCS.map((l) => l.id)).size, LOCS.length);
  for (const l of LOCS) {
    const S = T.site(l, SEAS);
    assert.ok(S.amp > 0 && Math.abs(l.lat) <= 90 && Math.abs(l.lon) <= 180, l.id);
    for (const lang of ["nl", "en"]) assert.ok(l.region[lang] && l.note[lang], l.id);
  }
  assert.throws(() => T.site({ id: "x", sea: "bestaat-niet", lat: 0 }, SEAS));
});

test("springtij blijft per plaats in de afgesproken orde van grootte", () => {
  const expected = { passage: 0.13, sharn: 3.7, korranberg: 1.9, "pylas-maradal": 6.9, "kraken-bay": 10.5,
    cliffscrape: 7.9, stormhome: 2.6, thaliost: 1.5, "crescent-bay": 4.3 };
  for (const [id, want] of Object.entries(expected)) {
    const S = T.site(LOCS.find((l) => l.id === id), SEAS);
    const got = T.dailyRange(T.strongestDay(1000, S), S);
    assert.ok(Math.abs(got / want - 1) < 0.05, `${id}: ${got.toFixed(2)} m`);
  }
});

test("het getij neemt af van de evenaar naar de polen, gelijk op beide halfronden", () => {
  const r = [0, 20, 40, 60, 80].map((lat) => T.dailyRange(day, place({ lat })));
  for (let i = 1; i < r.length; i++) assert.ok(r[i] < r[i - 1]);
  assert.ok(Math.abs(T.dailyRange(day, place({ lat: -30 })) - T.dailyRange(day, place({ lat: 30 }))) < 1e-9);
});

test("de twee hoogwaters verschillen bij de evenaar en nauwelijks rond 40 graden", () => {
  const diff = (lat) => { const v = highs(place({ lat }), day); return Math.abs(v[0] - v[1]) / Math.max(...v); };
  assert.ok(diff(0) > 0.2);
  assert.ok(diff(40) < 0.05);
});

test("noordelijk van 40 graden is het andere hoogwater het hoogst", () => {
  // Uurhoek 0 van Zarantyr: het tijdstip waarop de maan boven de meridiaan staat, plus de vertraging.
  const sideOfMoon = (id) => {
    const S = T.site(LOCS.find((l) => l.id === id), SEAS), z = moon("Zarantyr");
    const best = T.extremes(day, S).filter((e) => e.kind === "HW").sort((a, b) => b.v - a.v)[0];
    const H = best.t - 0.5 - S.lag / 24 - T.sinceFull(z, best.t - S.lon / 360) - 0.5;
    return Math.cos(2 * Math.PI * H) > 0;
  };
  assert.ok(sideOfMoon("sharn"));
  assert.ok(!sideOfMoon("passage"));
  assert.ok(!sideOfMoon("stormhome"));
});

test("het model werkt overal, ook op de polen en de datumgrens", () => {
  for (const lat of [-90, -45, 0, 45, 90]) for (const lon of [-180, 0, 180]) {
    const S = place({ lat, lon });
    for (let h = 0; h < 24; h++) {
      const v = T.level(day + h / 24, S);
      assert.ok(Number.isFinite(v) && Math.abs(v) <= T.maxLevel(S) + 1e-9);
    }
  }
});

test("bij een grote samenstand zijn Zarantyr en Olarune vol of nieuw", () => {
  const n = T.nextConjunction(day);
  assert.deepEqual(T.dateFromDay(n), { year: 1007, month: 4, day: 1 });
  for (const name of ["Zarantyr", "Olarune"]) {
    const f = T.phaseFrac(moon(name), n + 0.5), d = Math.min(f, Math.abs(f - 0.5), 1 - f);
    assert.ok(d < 0.03, name);
  }
});

test("het hoogste springtij van het jaar is ook als springtij gemarkeerd", () => {
  for (const l of LOCS) for (let y = 990; y <= 1010; y++) {
    const S = T.site(l, SEAS), n = T.strongestDay(y, S);
    assert.equal(T.dateFromDay(n).year, y);
    assert.equal(T.tideKind(n, S), "spring", `${l.id} ${y}`);
  }
});
