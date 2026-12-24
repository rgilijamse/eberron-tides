// Getijdenmodel voor Eberron.
//
// Maancycli (vol tot vol, in weken) en het startpunt komen uit de Eberron
// Cosmology / Calendar Tool van WotC (2004): alle manen waren tegelijk vol op
// 1 Zarantyr -2202 YK.
// Getijkracht per maan: (diameter / afstand)^3, genormaliseerd op Zarantyr,
// met de canonieke diameters en afstanden (Baker & Perkins, 2004).
// De zon telt mee als 0,46 x Zarantyr, zoals de zon op aarde t.o.v. de maan.
//
// Per plaats staan in locations.js de sterkte en vertraging van drie golven, die een-, twee- en
// driemaal per dag komen. Ze volgen uit een simulatie van alle oceanen van Eberron (zie de map
// simulation/). De golf van tweemaal per dag is het gewone getij. De andere twee ontstaan doordat
// Zarantyr zo dichtbij staat dat ze aan een kant van Eberron harder trekt dan aan de andere; bij
// de verder weg gelegen manen zijn ze naar verhouding zwakker.
// De manen staan in dit model boven de evenaar, net als de Ring of Siberys.

(function (root) {
  "use strict";

  const MONTHS = ["Zarantyr", "Olarune", "Therendor", "Eyre", "Dravago", "Nymm",
    "Lharvion", "Barrakas", "Rhaan", "Sypheros", "Aryth", "Vult"];
  const WEEKDAYS = ["Sul", "Mol", "Zol", "Wir", "Zor", "Far", "Sar"];

  // naam, kleur, diameter (mijl), afstand (mijl), cyclus (weken)
  const MOON_DATA = [
    ["Zarantyr", "#f4f1e8", 1250, 14300, 11],
    ["Olarune", "#f2c48d", 950, 22500, 8],
    ["Therendor", "#c9c9c9", 1100, 39000, 6],
    ["Eyre", "#d6dbe0", 1200, 52000, 9],
    ["Dravago", "#c9b6e4", 2000, 77500, 13],
    ["Nymm", "#f3e39a", 900, 95000, 4],
    ["Lharvion", "#e9e6dc", 1350, 125000, 14],
    ["Barrakas", "#d2d2cf", 1500, 144000, 15],
    ["Rhaan", "#aecdf0", 800, 168000, 7],
    ["Sypheros", "#8e8e93", 1200, 193000, 5],
    ["Aryth", "#e0774a", 1000, 221000, 12],
    ["Vult", "#a3a29c", 1800, 252000, 10]
  ];

  const W0 = Math.pow(1250 / 14300, 3);
  const MOONS = MOON_DATA.map(([name, color, diam, dist, weeks]) => ({
    name, color, diam, dist,
    period: weeks * 7,
    weight: Math.pow(diam / dist, 3) / W0,
    near: 14300 / dist                // afstand van Zarantyr gedeeld door die van deze maan
  }));
  const SUN_WEIGHT = 0.46;
  const EPOCH_YEAR = -2202;           // 1 Zarantyr -2202: alle manen vol
  const FULL_OFFSET = 0.5;            // vol om 12:00 die dag
  const TAU = Math.PI * 2;

  // Dagnummer t.o.v. 1 Zarantyr -2202, 00:00.
  function dayNumber(year, month, day) {
    return (year - EPOCH_YEAR) * 336 + (month - 1) * 28 + (day - 1);
  }
  function dateFromDay(n) {
    const y = Math.floor(n / 336);
    const r = n - y * 336;
    return { year: y + EPOCH_YEAR, month: Math.floor(r / 28) + 1, day: (r % 28) + 1 };
  }
  function weekday(month, day) { return WEEKDAYS[(day - 1) % 7]; }

  // Fractie van de cyclus sinds vol (0 = vol, 0,5 = nieuw).
  function sinceFull(moon, t) {
    const x = (t - FULL_OFFSET) / moon.period;
    return x - Math.floor(x);
  }
  // Fractie sinds nieuw (0 = nieuw, 0,5 = vol), voor de fase.
  function phaseFrac(moon, t) {
    const f = sinceFull(moon, t) + 0.5;
    return f - Math.floor(f);
  }
  // Fase als sleutel; de vertaling staat in i18n.js.
  // Vol, nieuw en de kwartieren gelden binnen een dag van het exacte moment;
  // daartussen is de maan wassend of afnemend.
  function phaseKey(moon, t) {
    const g = phaseFrac(moon, t), P = moon.period;
    const near = (x) => Math.abs(g - x) * P < 1 || Math.abs(g - x - 1) * P < 1 || Math.abs(g - x + 1) * P < 1;
    if (near(0)) return "new";
    if (near(0.5)) return "full";
    if (near(0.25)) return "firstQuarter";
    if (near(0.75)) return "lastQuarter";
    if (g < 0.25) return "waxingCrescent";
    if (g < 0.5) return "waxingGibbous";
    if (g < 0.75) return "waningGibbous";
    return "waningCrescent";
  }
  // Is de maan op deze dag vol (het moment van vol valt binnen de dag)?
  function fullOnDay(moon, dayN) {
    const k = Math.ceil((dayN - FULL_OFFSET) / moon.period);
    const tFull = k * moon.period + FULL_OFFSET;
    return tFull >= dayN && tFull < dayN + 1;
  }

  // Rekent een plaats uit locations.js om naar de getallen voor level().
  // unit is de schaal voor de grafiek: springtij komt tot ongeveer 1,7 x unit.
  function site(place) {
    const wave = (w) => ({ amp: w[0], lag: TAU * w[1] / 24 });
    const S = { lon: place.lon || 0, once: wave(place.tide.once), twice: wave(place.tide.twice), thrice: wave(place.tide.thrice) };
    S.unit = Math.max(maxLevel(S) / 1.7, 1e-4);
    return S;
  }

  // Waterstand in meters (bij magiefactor 1) op plaatselijke zonnetijd t (dagen).
  function level(t, S) {
    const h = TAU * (t - 0.5);                 // uurhoek zon, 0 om 12:00
    const world = t - S.lon / 360;             // tijd op de nulmeridiaan, voor de maanstand
    let s = SUN_WEIGHT * S.twice.amp * Math.cos(2 * (h - S.twice.lag));
    for (const m of MOONS) {
      const H = h - TAU * (sinceFull(m, world) + 0.5); // elongatie, pi = vol
      s += m.weight * (S.twice.amp * Math.cos(2 * (H - S.twice.lag)) + m.near *
        (S.once.amp * Math.cos(H - S.once.lag) + S.thrice.amp * Math.cos(3 * (H - S.thrice.lag))));
    }
    return s;
  }
  // Hoogst mogelijke stand voor een plaats, als alle manen en de zon samenwerken.
  function maxLevel(S) {
    return MOONS.reduce((s, m) => s + m.weight * (S.twice.amp + m.near * (S.once.amp + S.thrice.amp)),
      SUN_WEIGHT * S.twice.amp);
  }

  // Hoog- en laagwaters op dag dayN: [{t, kind:'HW'|'LW', v}]
  // Rimpels tellen niet mee: een hoog- en laagwater vlak na elkaar die minder dan RIPPLE x unit
  // schelen, vallen allebei weg. Er wordt ook een stuk voor en na de dag bekeken, zodat dat aan
  // het begin en eind van de dag goed gaat.
  const RIPPLE = 0.2;
  function extremes(dayN, S, stepMin) {
    const step = (stepMin || 2) / 1440, n = Math.round(1 / step);
    let all = [];
    let a = level(dayN - 0.75 - step, S), b = level(dayN - 0.75, S);
    for (let k = Math.round(-0.75 * n); k < 1.75 * n; k++) {
      const t = dayN + k * step, c = level(t + step, S);
      if (b > a && b >= c) all.push(refine(t, step, S, "HW"));
      else if (b < a && b <= c) all.push(refine(t, step, S, "LW"));
      a = b; b = c;
    }
    for (;;) {
      let best = -1, diff = RIPPLE * S.unit;
      for (let k = 0; k + 1 < all.length; k++) {
        const d = Math.abs(all[k].v - all[k + 1].v);
        if (d < diff) { diff = d; best = k; }
      }
      if (best < 0) break;
      all.splice(best, 2);
    }
    return all.filter((e) => e.t >= dayN && e.t < dayN + 1);
  }
  function refine(t, step, S, kind) {
    // parabool door drie punten voor een nauwkeuriger tijd
    const y0 = level(t - step, S), y1 = level(t, S), y2 = level(t + step, S);
    const d = y0 - 2 * y1 + y2;
    const off = d !== 0 ? 0.5 * (y0 - y2) / d : 0;
    const tt = t + off * step;
    return { t: tt, kind, v: level(tt, S) };
  }
  // Verschil tussen de hoogste en laagste stand in de 25 uur vanaf het begin van dag dayN.
  function dailyRange(dayN, S) {
    let hi = -Infinity, lo = Infinity;
    for (let k = 0; k <= 250; k++) {
      const v = level(dayN + k / 240, S);
      if (v > hi) hi = v;
      if (v < lo) lo = v;
    }
    return hi - lo;
  }
  // Springtij / doodtij ("spring" / "neap"): lokaal maximum of minimum van de dagslag over +-3 dagen,
  // boven of onder het gemiddelde van de omliggende ~6 weken.
  function tideKind(dayN, S, cache) {
    const r = (n) => {
      if (cache && cache.has(n)) return cache.get(n);
      const v = dailyRange(n, S);
      if (cache) cache.set(n, v);
      return v;
    };
    const me = r(dayN);
    let isMax = true, isMin = true;
    for (let k = -3; k <= 3; k++) {
      if (k === 0) continue;
      const v = r(dayN + k);
      if (v > me) isMax = false;
      if (v < me) isMin = false;
    }
    if (!isMax && !isMin) return null;
    let sum = 0, n = 0;
    for (let k = -20; k <= 20; k += 4) { sum += r(dayN + k); n++; }
    const mean = sum / n;
    if (isMax && me > mean) return "spring";
    if (isMin && me < mean) return "neap";
    return null;
  }

  // Hoe goed manen en zon samenwerken: 1 = alles op een lijn (vol of nieuw), 0 = heft elkaar op.
  function alignment(t) {
    let c = SUN_WEIGHT, s = 0, sum = SUN_WEIGHT;
    for (const m of MOONS) {
      const a = 2 * TAU * sinceFull(m, t);
      c += m.weight * Math.cos(a); s += m.weight * Math.sin(a); sum += m.weight;
    }
    return Math.hypot(c, s) / sum;
  }
  // Dag met het hoogste springtij van een jaar. Telt alleen de top van een springtij mee, zodat
  // een springtij dat over de jaarwisseling loopt bij het jaar hoort waarin de top valt.
  function strongestDay(year, S) {
    const first = dayNumber(year, 1, 1), cache = new Map();
    const r = (n) => { if (!cache.has(n)) cache.set(n, dailyRange(n, S)); return cache.get(n); };
    const isTop = (n) => [-3, -2, -1, 1, 2, 3].every((k) => r(n + k) <= r(n));
    const days = Array.from({ length: 336 }, (_, d) => ({ n: first + d, a: alignment(first + d + 0.5) }))
      .sort((p, q) => q.a - p.a).slice(0, 30).map((d) => d.n).filter(isTop);
    return days.length ? days.reduce((p, q) => r(q) > r(p) ? q : p) : null;
  }
  // Eerstvolgende grote samenstand na dag n: de zwaarste manen vrijwel tegelijk vol of nieuw.
  // Komt gemiddeld eens in de twaalf jaar voor. Zoekt maximaal 100 jaar vooruit.
  const CONJUNCTION = 0.98;
  function nextConjunction(n) {
    for (let d = n + 1; d < n + 33600; d++) {
      const a = alignment(d + 0.5);
      if (a >= CONJUNCTION && a >= alignment(d - 0.5) && a > alignment(d + 1.5)) return d;
    }
    return null;
  }

  root.Tides = {
    MONTHS, WEEKDAYS, MOONS, SUN_WEIGHT,
    dayNumber, dateFromDay, weekday, sinceFull, phaseFrac, phaseKey, fullOnDay,
    site, level, maxLevel, extremes, dailyRange, tideKind,
    alignment, strongestDay, nextConjunction
  };
})(typeof window !== "undefined" ? window : globalThis);
