(function () {
  "use strict";
  const T = window.Tides;
  const LOCS = window.LOCATIONS;
  const I18N = window.I18N;
  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;
  const browserLang = ((navigator.language || "nl").toLowerCase().startsWith("nl")) ? "nl" : "en";
  const DEFAULT = { loc: "passage", year: 1000, month: 1, day: 1, factor: 1, lang: browserLang };

  const state = Object.assign({}, DEFAULT, loadState());
  if (!I18N[state.lang]) state.lang = "nl";
  const tr = () => I18N[state.lang];
  const pick = (v) => (v && typeof v === "object") ? (v[state.lang] || v.nl || "") : (v || "");

  // ---------- opslag en URL ----------
  function loadState() {
    const out = {};
    try {
      const saved = JSON.parse(localStorage.getItem("getijden") || "{}");
      Object.assign(out, saved);
    } catch (e) { /* geen opslag beschikbaar */ }
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get("plaats")) out.loc = h.get("plaats");
    if (h.get("datum")) {
      const m = h.get("datum").match(/^(-?\d+)-(\d+)-(\d+)$/);
      if (m) { out.year = +m[1]; out.month = +m[2]; out.day = +m[3]; }
    }
    if (h.get("magie")) out.factor = +h.get("magie");
    const lang = h.get("taal") || h.get("lang");
    if (lang === "nl" || lang === "en") out.lang = lang;
    return out;
  }
  function saveState() {
    try { localStorage.setItem("getijden", JSON.stringify(state)); } catch (e) { /* negeren */ }
    const h = `plaats=${state.loc}&datum=${state.year}-${state.month}-${state.day}` +
      (state.factor !== 1 ? `&magie=${state.factor}` : "") + `&taal=${state.lang}`;
    history.replaceState(null, "", "#" + h);
  }

  // ---------- opmaak ----------
  const loc = () => LOCS.find((l) => l.id === state.loc) || LOCS[0];
  function useCm() { return loc().amp * state.factor < 0.3; }
  function fmtHeight(units) {
    const m = units * loc().amp * state.factor;
    if (useCm()) return (m * 100).toLocaleString(tr().locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " cm";
    return m.toLocaleString(tr().locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + " m";
  }
  function fmtTime(t) {
    let mins = Math.round((t - Math.floor(t)) * 1440);
    if (mins >= 1440) mins -= 1440;
    return String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");
  }
  function dateLabel(y, m, d) {
    return `${T.weekday(m, d)} ${d} ${T.MONTHS[m - 1]} ${y} YK`;
  }
  const el = (tag, attrs, html) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  };

  // ---------- maansymbool ----------
  function moonSvg(color, g, size) {
    const r = size / 2 - 1, c = size / 2;
    const cosv = Math.cos(TAU * g);           // 1 = nieuw, -1 = vol
    const rx = Math.abs(cosv) * r;
    const waxing = g < 0.5;
    const outer = waxing ? 1 : 0;
    const inner = waxing ? (cosv > 0 ? 0 : 1) : (cosv > 0 ? 1 : 0);
    const lit = `M ${c} ${c - r} A ${r} ${r} 0 0 ${outer} ${c} ${c + r} A ${rx} ${r} 0 0 ${inner} ${c} ${c - r} Z`;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle class="moon-dark" cx="${c}" cy="${c}" r="${r}" fill="#283252" stroke="#3a4a77" stroke-width="1"/>
      <path class="moon-lit" d="${lit}" fill="${color}"/></svg>`;
  }

  // ---------- invoer vullen ----------
  function fillControls() {
    const ls = $("loc"); ls.innerHTML = "";
    for (const l of LOCS) ls.appendChild(el("option", { value: l.id }, l.name));
    const ms = $("month"); ms.innerHTML = "";
    T.MONTHS.forEach((m, i) => ms.appendChild(el("option", { value: i + 1 }, m)));
    const ds = $("day"); ds.innerHTML = "";
    for (let d = 1; d <= 28; d++) ds.appendChild(el("option", { value: d }, d));
  }
  function syncControls() {
    $("loc").value = loc().id;
    $("month").value = state.month;
    $("day").value = state.day;
    $("year").value = state.year;
    $("factor").value = String(state.factor);
  }

  // ---------- dag ----------
  function renderDay(dayN, kind) {
    const L = loc();
    $("dayTitle").innerHTML = dateLabel(state.year, state.month, state.day) +
      (kind ? `<span class="badge ${kind}">${tr()[kind]}</span>` : "") +
      (isMirrorMoon(dayN) ? `<span class="badge magic">${tr().mirrorMoon}</span>` : "");
    $("locLine").textContent = `${L.name} · ${pick(L.region)}`;
    $("note").textContent = pick(L.note);

    // curve
    const W = 720, H = 230, padL = 52, padR = 22, padT = 14, padB = 26;
    const maxU = 1.8;
    const x = (h) => padL + (h / 24) * (W - padL - padR);
    const y = (u) => padT + (1 - (u + maxU) / (2 * maxU)) * (H - padT - padB);
    let pts = [];
    for (let i = 0; i <= 288; i++) {
      const t = dayN + i / 288;
      pts.push(`${x(i / 12).toFixed(1)},${y(T.level(t, L.lag)).toFixed(1)}`);
    }
    const area = `M ${x(0)},${y(-maxU)} L ${pts.join(" L ")} L ${x(24)},${y(-maxU)} Z`;
    let svg = "";
    for (let h = 0; h <= 24; h += 3) {
      svg += `<line class="c-grid" x1="${x(h)}" x2="${x(h)}" y1="${padT}" y2="${H - padB}" stroke="#26345a" stroke-width="1"/>`;
      svg += `<text class="c-axis" x="${x(h)}" y="${H - 8}" fill="#7d87a3" font-size="11" text-anchor="middle">${String(h).padStart(2, "0")}:00</text>`;
    }
    for (const u of [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]) {
      svg += `<line class="${u === 0 ? "c-zero" : "c-grid"}" x1="${padL}" x2="${W - padR}" y1="${y(u)}" y2="${y(u)}" stroke="${u === 0 ? "#3b4d7d" : "#1f2b4b"}" stroke-width="1" ${u === 0 ? 'stroke-dasharray="4 4"' : ""}/>`;
      if (u !== 0 && Math.abs(u) !== 0.5 && Math.abs(u) !== 1.5)
        svg += `<text class="c-axis" x="${padL - 6}" y="${y(u) + 4}" fill="#7d87a3" font-size="11" text-anchor="end">${fmtHeight(u).replace(" ", " ")}</text>`;
    }
    svg += `<text class="c-axis" x="${padL - 6}" y="${y(0) + 4}" fill="#7d87a3" font-size="11" text-anchor="end">0</text>`;
    svg += `<path class="c-area" d="${area}" fill="rgba(93,156,201,0.16)"/>`;
    svg += `<polyline class="c-line" points="${pts.join(" ")}" fill="none" stroke="#5d9cc9" stroke-width="2.2"/>`;

    const ex = T.extremes(dayN, L.lag);
    for (const e of ex) {
      const hx = x((e.t - dayN) * 24), hy = y(e.v);
      svg += `<circle class="${e.kind === "HW" ? "c-hw" : "c-lw"}" cx="${hx}" cy="${hy}" r="4" fill="${e.kind === "HW" ? "#cfe6f7" : "#7d87a3"}"/>`;
      const ty = e.kind === "HW" ? hy - 9 : hy + 17;
      svg += `<text class="c-label" x="${hx}" y="${ty}" fill="#e9e4d6" font-size="11.5" text-anchor="middle">${e.kind === "HW" ? tr().hw : tr().lw} ${fmtTime(e.t)}</text>`;
    }
    $("curve").innerHTML = svg;

    const box = $("extremes"); box.innerHTML = "";
    for (const e of ex) {
      box.appendChild(el("div", { class: "ex " + e.kind.toLowerCase() },
        `<div class="k">${e.kind === "HW" ? tr().high : tr().low}</div>
         <div class="t">${fmtTime(e.t)}</div><div class="v">${fmtHeight(e.v)}</div>`));
    }
  }

  function isMirrorMoon(dayN) {
    // Rhaan vol midden in Therendor (11-17), gezien vanuit de haven van Passage.
    if (state.loc !== "passage" || state.month !== 3 || state.day < 11 || state.day > 17) return false;
    return T.fullOnDay(T.MOONS[8], dayN);
  }

  // ---------- manen ----------
  function renderMoons(dayN) {
    const box = $("moons"); box.innerHTML = "";
    const total = T.MOONS.reduce((s, m) => s + m.weight, 0);
    for (const m of T.MOONS) {
      const g = T.phaseFrac(m, dayN);
      const full = T.fullOnDay(m, dayN);
      const share = (100 * m.weight / total);
      const shareTxt = share >= 1 ? Math.round(share) + "%" : "<1%";
      box.appendChild(el("div", { class: "moon" + (full ? " full" : ""), title: tr().cycle(m.period) },
        moonSvg(m.color, g, 30) +
        `<div><div class="n">${m.name}</div><div class="p">${full ? tr().fullToday : tr().phases[T.phaseKey(m, dayN)]}</div>
         <div class="w">${shareTxt}</div></div>`));
    }
  }

  // ---------- maand ----------
  function renderMonth() {
    const L = loc();
    $("monthTitle").textContent = `${T.MONTHS[state.month - 1]} ${state.year} YK · ${L.name}`;
    const body = $("monthBody"); body.innerHTML = "";
    const first = T.dayNumber(state.year, state.month, 1);
    const cache = new Map();
    let maxRange = 0;
    const rows = [];
    for (let d = 1; d <= 28; d++) {
      const n = first + d - 1;
      const ex = T.extremes(n, L.lag, 3);
      const rng = T.dailyRange(n, L.lag);
      cache.set(n, rng);
      maxRange = Math.max(maxRange, rng);
      rows.push({ d, n, ex, rng });
    }
    for (const r of rows) {
      const kind = T.tideKind(r.n, L.lag, cache);
      const cells = [];
      // vul vier kolommen in volgorde HW, LW, HW, LW; sla een plek over als de dag met LW begint
      const slots = [null, null, null, null];
      let i = 0;
      if (r.ex.length && r.ex[0].kind === "LW") i = 1;
      for (const e of r.ex) { if (i < 4) slots[i] = e; i++; }
      for (let s = 0; s < 4; s++) {
        const e = slots[s];
        const cls = s % 2 === 0 ? "hw" : "lw";
        if (e) cells.push(`<td class="${cls}">${fmtTime(e.t)}</td><td class="${cls} dim">${fmtHeight(e.v)}</td>`);
        else cells.push(`<td class="dim">–</td><td></td>`);
      }
      const z = T.MOONS[0];
      const zFull = T.fullOnDay(z, r.n);
      const zTxt = tr().phases[zFull ? "full" : T.phaseKey(z, r.n)];
      const w = Math.max(4, Math.round(70 * r.rng / maxRange));
      const rowEl = el("tr", { class: "row" + (r.d === state.day ? " sel" : "") },
        `<td>${r.d}</td><td class="dim">${T.weekday(state.month, r.d)}</td>${cells.join("")}
         <td><div class="bar" style="width:${w}px"></div></td>
         <td>${moonSvg(z.color, T.phaseFrac(z, r.n), 14)} <span class="dim">${zTxt}</span></td>
         <td>${kind ? `<span class="badge ${kind}">${tr()[kind]}</span>` : ""}</td>`);
      rowEl.addEventListener("click", () => { state.day = r.d; render(); });
      body.appendChild(rowEl);
    }
  }

  // ---------- kaart ----------
  // Een schematische kaart van Khorvaire: alleen ligging, geen echte kustlijn.
  const MAP_LAND = "M20,22 C40,10 80,15 98,11 C118,8 146,15 160,24 C168,40 164,62 169,82 " +
    "C168,98 152,111 132,114 C112,120 92,121 72,119 C52,121 32,112 23,96 C14,82 17,62 12,46 C10,36 13,28 20,22 Z";
  const MAP_ISLANDS = [[178, 40, 4, 7], [184, 58, 3, 5], [180, 74, 5, 3.5], [188, 88, 3, 4], [176, 100, 3.5, 2.5]];
  function renderMap() {
    const L = tr();
    let s = `<rect class="sea" x="0" y="0" width="200" height="140" rx="4"/>`;
    s += `<path class="land" d="${MAP_LAND}"/>`;
    for (const [cx, cy, rx, ry] of MAP_ISLANDS) s += `<ellipse class="land" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
    // Lake Galifar en Scions Sound
    s += `<ellipse class="lake" cx="62" cy="52" rx="8" ry="5"/>`;
    s += `<path class="lake" d="M100,11 L100,24 M100,24 L97,30 L90,33 L97,35 L94,42 L100,38 L106,43 L104,35 L111,33 L104,30 Z"/>`;
    s += `<path class="lake" d="M98.6,11 L98.6,26 L101.4,26 L101.4,11 Z"/>`;
    s += `<text class="lake-label" x="62" y="61" text-anchor="middle">Lake Galifar</text>`;
    s += `<text class="lake-label" x="113" y="42">Scions Sound</text>`;
    s += `<text class="sea-label" x="128" y="7" text-anchor="middle">Bitter Sea</text>`;
    s += `<text class="sea-label" x="100" y="137" text-anchor="middle">Thunder Sea</text>`;
    s += `<text class="sea-label" transform="translate(194 70) rotate(90)" text-anchor="middle">Lhazaar Sea</text>`;
    s += `<text class="sea-label" transform="translate(6 70) rotate(-90)" text-anchor="middle">Barren Sea</text>`;
    for (const p of LOCS) {
      if (!p.map) continue;
      const on = p.id === state.loc;
      const pos = p.map.label || "right";
      const lx = p.map.x + (pos === "right" ? 4 : pos === "left" ? -4 : 0);
      const ly = p.map.y + (pos === "below" ? 7.5 : pos === "above" ? -4.5 : 1.5);
      const anchor = pos === "right" ? "start" : pos === "left" ? "end" : "middle";
      s += `<g class="place${on ? " on" : ""}" data-id="${p.id}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${p.name}">
        <title>${p.name} · ${pick(p.region)}</title>
        <circle class="halo" cx="${p.map.x}" cy="${p.map.y}" r="6"/>
        <circle class="dot" cx="${p.map.x}" cy="${p.map.y}" r="2.3"/>
        <text x="${lx}" y="${ly}" text-anchor="${anchor}">${p.name}</text></g>`;
    }
    const svg = $("map");
    svg.setAttribute("aria-label", L.mapTitle);
    svg.innerHTML = s;
    svg.querySelectorAll(".place").forEach((g) => {
      const go = () => { state.loc = g.dataset.id; render(); };
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  }

  // ---------- vaste teksten ----------
  function applyLanguage() {
    const L = tr();
    document.documentElement.lang = state.lang;
    document.title = L.title;
    document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = L[n.dataset.i18n]; });
    document.querySelectorAll("[data-i18n-title]").forEach((n) => {
      n.title = L[n.dataset.i18nTitle]; n.setAttribute("aria-label", L[n.dataset.i18nTitle]);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((n) => n.setAttribute("aria-label", L[n.dataset.i18nAria]));
    const about = $("about"); about.innerHTML = "";
    for (const p of L.about) about.appendChild(el("p", null, p));
    document.querySelectorAll("[data-lang]").forEach((b) => {
      const on = b.dataset.lang === state.lang;
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    });
  }

  // ---------- alles ----------
  function render() {
    applyLanguage();
    syncControls();
    saveState();
    const dayN = T.dayNumber(state.year, state.month, state.day);
    const cache = new Map();
    const kind = T.tideKind(dayN, loc().lag, cache);
    renderDay(dayN, kind);
    renderMap();
    renderMoons(dayN);
    renderMonth();
  }
  function shiftDay(delta) {
    const d = T.dateFromDay(T.dayNumber(state.year, state.month, state.day) + delta);
    state.year = d.year; state.month = d.month; state.day = d.day;
    render();
  }

  fillControls();
  $("loc").addEventListener("change", (e) => { state.loc = e.target.value; render(); });
  $("month").addEventListener("change", (e) => { state.month = +e.target.value; render(); });
  $("day").addEventListener("change", (e) => { state.day = +e.target.value; render(); });
  $("year").addEventListener("change", (e) => {
    const v = parseInt(e.target.value, 10);
    if (!isNaN(v)) { state.year = v; render(); }
  });
  $("factor").addEventListener("change", (e) => { state.factor = +e.target.value; render(); });
  $("prev").addEventListener("click", () => shiftDay(-1));
  $("next").addEventListener("click", () => shiftDay(1));
  $("print").addEventListener("click", () => window.print());
  document.querySelectorAll("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => { state.lang = b.dataset.lang; render(); }));
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    if (e.key === "ArrowLeft") shiftDay(-1);
    if (e.key === "ArrowRight") shiftDay(1);
  });
  window.addEventListener("hashchange", () => { Object.assign(state, loadState()); render(); });
  render();
})();
