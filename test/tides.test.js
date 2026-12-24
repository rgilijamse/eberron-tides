// Tests voor het getijdenmodel. Uitvoeren met: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

globalThis.window = globalThis;
for (const f of ["tides", "i18n", "locations"]) require(path.join(__dirname, "..", "site", f + ".js"));
const T = globalThis.Tides, LOCS = globalThis.LOCATIONS;
const moon = (name) => T.MOONS.find((m) => m.name === name);
const site = (id) => T.site(LOCS.find((l) => l.id === id));
const highs = (S, n) => T.extremes(n, S).filter((e) => e.kind === "HW");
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

test("elke plaats heeft getijgegevens, teksten en een geldige ligging", () => {
  assert.equal(new Set(LOCS.map((l) => l.id)).size, LOCS.length);
  for (const l of LOCS) {
    assert.ok(Math.abs(l.lat) <= 90 && Math.abs(l.lon) <= 180, l.id);
    for (const [w, period] of [["once", 24], ["twice", 12], ["thrice", 8]]) {
      const [amp, lag] = l.tide[w];
      assert.ok(amp >= 0 && lag >= 0 && lag <= period, `${l.id} ${w}`);
    }
    for (const lang of ["nl", "en"]) assert.ok(l.region[lang] && l.note[lang], l.id);
  }
});

test("springtij komt per plaats overeen met de simulatie", () => {
  const expected = { passage: 0.06, sharn: 0.36, korranberg: 0.43, "pylas-maradal": 2.2, "kraken-bay": 11.0,
    cliffscrape: 1.15, stormhome: 0.75, thaliost: 1.27, "crescent-bay": 2.85 };
  for (const [id, want] of Object.entries(expected)) {
    const got = T.dailyRange(T.strongestDay(1000, site(id)), site(id));
    assert.ok(Math.abs(got / want - 1) < 0.08, `${id}: ${got.toFixed(2)} m`);
  }
});

test("de teksten bij de plaatsen kloppen met de berekening", () => {
  const first = (id) => highs(site(id), day)[0].t;
  const wait = (a, b) => ((first(b) - first(a)) * 24 + 24.84) % 12.42;
  assert.ok(wait("pylas-maradal", "kraken-bay") > 2 && wait("pylas-maradal", "kraken-bay") < 3);
  assert.ok(Math.abs(wait("stormhome", "thaliost") - 4) < 0.6);
  assert.ok(T.dailyRange(day, site("thaliost")) > T.dailyRange(day, site("stormhome")));
  const sharn = highs(site("sharn"), day);
  const gap = (sharn[1].t - sharn[0].t) * 24;
  assert.equal(sharn.length, 2);
  assert.ok(Math.abs(gap - 8) < 1, `Sharn: ${gap.toFixed(1)} uur tussen de hoogwaters`);
});

test("hoog- en laagwater wisselen elkaar af, ook over de daggrens", () => {
  for (const l of LOCS) {
    const S = T.site(l), all = [];
    for (let n = 0; n < 120; n++) all.push(...T.extremes(day + n, S));
    let wrong = 0;
    for (let k = 1; k < all.length; k++) if (all[k].kind === all[k - 1].kind) wrong++;
    assert.ok(wrong <= 2, `${l.id}: ${wrong}`);
  }
});

test("de hoogte blijft altijd binnen het maximum", () => {
  for (const l of LOCS) {
    const S = T.site(l);
    for (let h = 0; h < 24 * 60; h++) assert.ok(Math.abs(T.level(day + h / 24, S)) <= T.maxLevel(S) + 1e-9);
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
    const S = T.site(l), n = T.strongestDay(y, S);
    assert.equal(T.dateFromDay(n).year, y);
    assert.equal(T.tideKind(n, S), "spring", `${l.id} ${y}`);
  }
});
