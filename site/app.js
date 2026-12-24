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
  const sites = {};
  const site = () => sites[loc().id] || (sites[loc().id] = T.site(loc()));
  function useCm() { return site().unit * state.factor < 0.2; }
  function fmtHeight(meters) {
    const m = meters * state.factor;
    if (useCm()) {
      const digits = site().unit * state.factor < 0.05 ? 1 : 0;   // tienden alleen op een meer
      const cm = +(m * 100).toFixed(digits) + 0;                  // + 0 maakt van -0 gewoon 0
      return cm.toLocaleString(tr().locale, { maximumFractionDigits: digits, minimumFractionDigits: digits }) + " cm";
    }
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
    const L = loc(), S = site();
    const unit = S.unit;
    $("dayTitle").innerHTML = dateLabel(state.year, state.month, state.day) +
      (kind ? `<span class="badge ${kind}">${tr()[kind]}</span>` : "") +
      (isMirrorMoon(dayN) ? `<span class="badge magic">${tr().mirrorMoon}</span>` : "");
    $("locLine").textContent = `${L.name} · ${pick(L.region)}`;
    $("note").textContent = pick(L.note);

    // curve
    const curveW = $("curve").getBoundingClientRect().width || 1100;
    const W = Math.round(Math.min(1100, Math.max(460, curveW))), H = W < 700 ? 230 : 250, padL = 56, padR = 24, padT = 14, padB = 26;
    const maxU = 1.85;
    const x = (h) => padL + (h / 24) * (W - padL - padR);
    const y = (u) => padT + (1 - (u + maxU) / (2 * maxU)) * (H - padT - padB);
    let pts = [];
    for (let i = 0; i <= 288; i++) {
      const t = dayN + i / 288;
      pts.push(`${x(i / 12).toFixed(1)},${y(T.level(t, S) / unit).toFixed(1)}`);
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
        svg += `<text class="c-axis" x="${padL - 6}" y="${y(u) + 4}" fill="#7d87a3" font-size="11" text-anchor="end">${fmtHeight(u * unit).replace(" ", " ")}</text>`;
    }
    svg += `<text class="c-axis" x="${padL - 6}" y="${y(0) + 4}" fill="#7d87a3" font-size="11" text-anchor="end">0</text>`;
    svg += `<path class="c-area" d="${area}" fill="rgba(93,156,201,0.16)"/>`;
    svg += `<polyline class="c-line" points="${pts.join(" ")}" fill="none" stroke="#5d9cc9" stroke-width="2.2"/>`;

    const ex = T.extremes(dayN, S);
    for (const e of ex) {
      const hx = x((e.t - dayN) * 24), hy = y(e.v / unit);
      svg += `<circle class="${e.kind === "HW" ? "c-hw" : "c-lw"}" cx="${hx}" cy="${hy}" r="4" fill="${e.kind === "HW" ? "#cfe6f7" : "#7d87a3"}"/>`;
      const ty = e.kind === "HW" ? hy - 9 : hy + 17;
      svg += `<text class="c-label" x="${hx}" y="${ty}" fill="#e9e4d6" font-size="11.5" text-anchor="middle">${e.kind === "HW" ? tr().hw : tr().lw} ${fmtTime(e.t)}</text>`;
    }
    $("curve").setAttribute("viewBox", `0 0 ${W} ${H}`);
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

  // ---------- bijzondere dagen ----------
  const strongest = {};
  function renderEvents(dayN) {
    const key = loc().id + state.year;
    if (!(key in strongest)) strongest[key] = T.strongestDay(state.year, site());
    const box = $("events"); box.innerHTML = "";
    const add = (label, n, title) => {
      if (n == null) return;
      const d = T.dateFromDay(n);
      const row = el("div", { title: title || "" }, `<span>${label}</span> `);
      const b = el("button", { type: "button" }, `${d.day} ${T.MONTHS[d.month - 1]} ${d.year}`);
      b.addEventListener("click", () => { state.year = d.year; state.month = d.month; state.day = d.day; render(); });
      row.appendChild(b); box.appendChild(row);
    };
    add(tr().strongest(state.year), strongest[key]);
    add(tr().conjunction, T.nextConjunction(dayN), tr().conjunctionInfo);
  }

  // ---------- maand ----------
  function renderMonth() {
    const L = loc(), S = site();
    $("monthTitle").textContent = `${T.MONTHS[state.month - 1]} ${state.year} YK · ${L.name}`;
    const body = $("monthBody"); body.innerHTML = "";
    const first = T.dayNumber(state.year, state.month, 1);
    const cache = new Map();
    let maxRange = 0;
    const rows = [];
    for (let d = 1; d <= 28; d++) {
      const n = first + d - 1;
      const ex = T.extremes(n, S, 3);
      const rng = T.dailyRange(n, S);
      cache.set(n, rng);
      maxRange = Math.max(maxRange, rng);
      rows.push({ d, n, ex, rng });
    }
    // Alle standen van de dag op volgorde; een dag kan er meer dan vier hebben.
    const slots = Math.max(...rows.map((r) => r.ex.length));
    $("tideHead").colSpan = slots * 2;
    body.parentElement.classList.toggle("wide", slots > 4);
    for (const r of rows) {
      const kind = T.tideKind(r.n, S, cache);
      const cells = [];
      for (let s = 0; s < slots; s++) {
        const e = r.ex[s];
        if (!e) { cells.push("<td></td><td></td>"); continue; }
        const hw = e.kind === "HW", name = hw ? tr().high : tr().low;
        cells.push(`<td class="${hw ? "hw" : "lw"}"><span class="arrow" role="img" aria-label="${name}" title="${name}">${hw ? "▲" : "▼"}</span> ${fmtTime(e.t)}</td><td class="${hw ? "hw" : "lw"} dim">${fmtHeight(e.v)}</td>`);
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
  // Schematische kaart van Khorvaire; de geometrie staat in map.js.
  function renderMap() {
    const M = window.MAP, L = tr();
    let s = `<defs><pattern id="ash" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="2.4" class="ash-line"/></pattern></defs>`;
    s += `<rect class="sea" x="0" y="0" width="200" height="130" rx="3"/>`;
    for (const d of M.islands) s += `<path class="land" d="${d}"/>`;
    s += `<path class="land" d="${M.land}"/>`;
    s += `<path class="mourn" d="${M.mournland}"/><path class="mourn-hatch" d="${M.mournland}" fill="url(#ash)"/>`;
    for (const d of M.rivers) s += `<path class="river" d="${d}"/>`;
    for (const d of M.sound) s += `<path class="sound" d="${d}"/>`;
    for (const d of M.lakes) s += `<path class="lake" d="${d}"/>`;
    for (const [x, y] of M.mountains) s += `<path class="mtn" d="M${x - 1.6},${y + 1.2} L${x},${y - 1.5} L${x + 1.6},${y + 1.2}"/>`;
    for (const [name, x, y] of M.regions) s += `<text class="region" x="${x}" y="${y}" text-anchor="middle">${name}</text>`;
    for (const [name, x, y] of M.waterLabels) s += `<text class="lake-label" x="${x}" y="${y}" text-anchor="middle">${name}</text>`;
    s += `<text class="mourn-label" x="${M.mournLabel[0]}" y="${M.mournLabel[1]}" text-anchor="middle">Mournland</text>`;
    for (const [name, x, y, rot] of M.seas)
      s += `<text class="sea-label" transform="translate(${x} ${y}) rotate(${rot})" text-anchor="middle">${name}</text>`;
    for (const p of LOCS) {
      if (!p.map) continue;
      const on = p.id === state.loc;
      const pos = p.map.label || "right";
      const lx = p.map.x + (pos === "right" ? 3.2 : pos === "left" ? -3.2 : 0);
      const ly = p.map.y + (pos === "below" ? 6.2 : pos === "above" ? -3.6 : 1.4);
      const anchor = pos === "right" ? "start" : pos === "left" ? "end" : "middle";
      s += `<g class="place${on ? " on" : ""}" data-id="${p.id}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${p.name}">
        <title>${p.name} · ${pick(p.region)}</title>
        <circle class="halo" cx="${p.map.x}" cy="${p.map.y}" r="5"/>
        <circle class="dot" cx="${p.map.x}" cy="${p.map.y}" r="1.7"/>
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
    const kind = T.tideKind(dayN, site(), cache);
    renderDay(dayN, kind);
    renderMap();
    renderMoons(dayN);
    renderEvents(dayN);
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
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const dayN = T.dayNumber(state.year, state.month, state.day);
      renderDay(dayN, T.tideKind(dayN, site(), new Map()));
    }, 150);
  });
  window.addEventListener("hashchange", () => { Object.assign(state, loadState()); render(); });
  render();
})();
