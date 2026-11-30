// Getijdenmodel voor Eberron.
//
// Maancycli (vol tot vol, in weken) en het startpunt komen uit de Eberron
// Cosmology / Calendar Tool van WotC (2004): alle manen waren tegelijk vol op
// 1 Zarantyr -2202 YK.
// Getijkracht per maan: (diameter / afstand)^3, genormaliseerd op Zarantyr,
// met de canonieke diameters en afstanden (Baker & Perkins, 2004).
// De zon telt mee als 0,46 x Zarantyr, zoals de zon op aarde t.o.v. de maan.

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
    weight: Math.pow(diam / dist, 3) / W0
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
  const PHASE_NAMES = ["nieuw", "wassende sikkel", "eerste kwartier", "wassend",
    "vol", "afnemend", "laatste kwartier", "afnemende sikkel"];
  // Vol, nieuw en de kwartieren gelden binnen een dag van het exacte moment;
  // daartussen is de maan wassend of afnemend.
  function phaseName(moon, t) {
    const g = phaseFrac(moon, t), P = moon.period;
    const near = (x) => Math.abs(g - x) * P < 1 || Math.abs(g - x - 1) * P < 1 || Math.abs(g - x + 1) * P < 1;
    if (near(0)) return "nieuw";
    if (near(0.5)) return "vol";
    if (near(0.25)) return "eerste kwartier";
    if (near(0.75)) return "laatste kwartier";
    if (g < 0.25) return "wassende sikkel";
    if (g < 0.5) return "wassend";
    if (g < 0.75) return "afnemend";
    return "afnemende sikkel";
  }
  // Is de maan op deze dag vol (het moment van vol valt binnen de dag)?
  function fullOnDay(moon, dayN) {
    const k = Math.ceil((dayN - FULL_OFFSET) / moon.period);
    const tFull = k * moon.period + FULL_OFFSET;
    return tFull >= dayN && tFull < dayN + 1;
  }

  // Waterstand (in eenheden van amp) op tijdstip t (dagen), voor een plaats
  // met een vertraging van lag uur.
  function level(t, lagHours) {
    const phi = TAU * lagHours / 12;
    const h = TAU * (t - 0.5);                 // uurhoek zon, 0 om 12:00
    let s = SUN_WEIGHT * Math.cos(2 * h - phi);
    for (const m of MOONS) {
      const e = TAU * (sinceFull(m, t) + 0.5); // elongatie, pi = vol
      s += m.weight * Math.cos(2 * (h - e) - phi);
    }
    return s;
  }

  // Hoog- en laagwaters op dag dayN: [{t, kind:'HW'|'LW', v}]
  function extremes(dayN, lagHours, stepMin) {
    const step = (stepMin || 2) / 1440;
    const out = [];
    let a = level(dayN - step, lagHours), b = level(dayN, lagHours);
    for (let t = dayN; t < dayN + 1 - 1e-9; t += step) {
      const c = level(t + step, lagHours);
      if (b > a && b >= c) out.push(refine(t, step, lagHours, "HW"));
      else if (b < a && b <= c) out.push(refine(t, step, lagHours, "LW"));
      a = b; b = c;
    }
    return out;
  }
  function refine(t, step, lag, kind) {
    // parabool door drie punten voor een nauwkeuriger tijd
    const y0 = level(t - step, lag), y1 = level(t, lag), y2 = level(t + step, lag);
    const d = y0 - 2 * y1 + y2;
    const off = d !== 0 ? 0.5 * (y0 - y2) / d : 0;
    const tt = t + off * step;
    return { t: tt, kind, v: level(tt, lag) };
  }
  function dailyRange(dayN, lag) {
    const ex = extremes(dayN, lag, 6);
    let hi = -Infinity, lo = Infinity;
    for (const e of ex) { if (e.kind === "HW") hi = Math.max(hi, e.v); else lo = Math.min(lo, e.v); }
    if (hi === -Infinity || lo === Infinity) return 0;
    return hi - lo;
  }
  // Springtij / doodtij: lokaal maximum of minimum van de dagslag over +-3 dagen,
  // boven of onder het gemiddelde van de omliggende ~6 weken.
  function tideKind(dayN, lag, cache) {
    const r = (n) => {
      if (cache && cache.has(n)) return cache.get(n);
      const v = dailyRange(n, lag);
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
    if (isMax && me > mean) return "springtij";
    if (isMin && me < mean) return "doodtij";
    return null;
  }

  root.Tides = {
    MONTHS, WEEKDAYS, MOONS, SUN_WEIGHT, PHASE_NAMES,
    dayNumber, dateFromDay, weekday, sinceFull, phaseFrac, phaseName, fullOnDay,
    level, extremes, dailyRange, tideKind
  };
})(typeof window !== "undefined" ? window : globalThis);
