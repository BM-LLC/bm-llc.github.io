// The setup guide: welcome, then one short question per screen. Rides and stays use the Book side's cards (book.js). The same screens open again from Edit trip.
// Everything is saved on this device as it's typed, so closing halfway loses nothing.
import { $, $$, esc, tip, twoTap } from "./bricks/ui.js";
import { paint, vars } from "./bricks/paint.js";
import { flag } from "./bricks/flag.js";
import { scene } from "./bricks/art.js";
import { country, countries, findCities, exactCity, loadCities, zoneName } from "./bricks/places.js";
import { put, uid, sortStops, fitDates, buildDays, same, hops, stays } from "./bricks/trips.js";
import { plusDays, daysBetween, dateText, dayText, isDate, today } from "./bricks/zone.js";
import { hopList, stayList, partyRow, bindFind, firstOpen, landOf } from "./book.js";

export const STEPS = [
  { id: "name", art: ["flight", "PT"], h: "Name the trip" },
  { id: "people", art: ["drive", "ES"], h: "Who's going?", tip: "First names are enough. Each person can see their own plans." },
  { id: "home", art: ["city", null], h: "Where's home?", tip: "Used for your clock back home and for the day you leave." },
  { id: "dates", art: ["beach", "MX"], h: "When?", tip: "Leave day and back home day. You can change these any time." },
  { id: "stops", art: ["city", null], h: "Where to?", tip: "Add each place you'll stay or stop. The app takes on each country's colors." },
  { id: "legs", art: ["flight", "IT"], h: "Getting there", tip: "Tap a ride to look up real prices, then add what you booked. It goes straight into your trip. Skip what you don't have yet." },
  { id: "stays", art: ["city", "FR"], h: "Where to sleep?", tip: "Tap a place to look up real prices, then add what you booked. Skip what you don't have yet." },
  { id: "plans", art: ["port", "GR"], h: "Any plans yet?", tip: "Tours, dinners, tickets. Skip it and add them as you go." }
];
const TYPES = [["city", "City"], ["beach", "Beach"], ["mountains", "Nature"], ["port", "Cruise port"]];
const RIDES = [["flight", "Flight"], ["train", "Train"], ["boat", "Boat"], ["drive", "Drive"]];
const LONG = [["", "Not sure"], [30, "30 min"], [60, "1 hour"], [90, "1½ hours"], [120, "2 hours"], [150, "2½ hours"], [180, "3 hours"], [240, "4 hours"], [300, "5 hours"], [360, "6 hours"], [480, "8 hours"], [600, "10 hours"]];
const blank = () => ({ n: "", cc: "", tz: "", st: "" });
const themeOf = cc => country(cc)?.t || null;

let T, S, H; // trip, screen state {step, form, single}, host callbacks {done, close, sample, change}
export const setupState = () => S;

export function openSetup(trip, state, host) {
  T = trip; H = host; S = { step: T.step || 0, form: null, single: false, find: { open: null, went: {} }, ...state };
  loadCities(); render();
}
const keep = () => { const ok = put(T); H.change?.(); return ok; };
const input = (id, label, val, attrs = "") => `<label class="f">${label}<input class="in" id="${id}" value="${esc(val)}" autocomplete="off" ${attrs}></label>`;
const select = (id, label, val, opts, attrs = "") => `<label class="f">${label}<select class="in" id="${id}" ${attrs}>${opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(val ?? "") ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
const range = s => s.from === s.to ? `${dayText(s.from)} ${dateText(s.from)}` : `${dateText(s.from)} to ${dateText(s.to)}`;

/* a place box: type a city, get its country and time zone; the country can always be picked by hand */
function placeField(id, label, v, ph) {
  const c = country(v.cc), zs = c && c.z.length > 1 && !exactCity(v.n, v.cc) ? c.z : null;
  return `<div class="body" style="padding:0;gap:10px" data-place="${id}">${input(id + "-n", label, v.n, `placeholder="${esc(ph)}" autocapitalize="words"`)}<div class="sug" id="${id}-sug"></div>
    ${select(id + "-cc", "Country", v.cc, [["", "Pick a country"], ...countries()])}
    <div id="${id}-tzw">${zs ? select(id + "-tz", "Closest time zone", v.tz, zs.map(z => [z, zoneName(z)])) : ""}</div></div>`;
}
function bindPlace(id, v, changed) {
  const n = $(`#${id}-n`), cc = $(`#${id}-cc`), sug = $(`#${id}-sug`), tzw = $(`#${id}-tzw`);
  let picked = !!v.cc;
  const zones = () => { const c = country(v.cc), zs = c && c.z.length > 1 && !exactCity(v.n, v.cc) ? c.z : null; tzw.innerHTML = zs ? select(id + "-tz", "Closest time zone", v.tz, zs.map(z => [z, zoneName(z)])) : ""; const s = $(`#${id}-tz`); if (s) s.onchange = () => { v.tz = s.value; changed(); }; };
  const setCc = (code, tz) => { v.cc = code; const c = country(code); v.tz = tz || exactCity(v.n, code)?.tz || (c?.z.includes(v.tz) ? v.tz : c?.z[0]) || ""; cc.value = code; zones(); changed(); };
  const suggest = async () => {
    await loadCities(); if (!n.isConnected) return; const q = n.value;
    const list = findCities(q); if (list.length === 1 && same(list[0], v)) { sug.innerHTML = ""; return; }
    sug.innerHTML = list.map((c, i) => `<button type="button" data-i="${i}">${flag(c.cc)}${esc(c.n)}<small>${esc(c.st ? c.st + ", " : "")}${esc(country(c.cc).n)}</small></button>`).join("");
    $$("button", sug).forEach(b => b.onclick = () => { const c = list[+b.dataset.i]; v.n = n.value = c.n; v.st = c.st; picked = true; sug.innerHTML = ""; setCc(c.cc, c.tz); n.blur(); });
  };
  n.oninput = () => { v.n = n.value; v.st = ""; changed(); suggest(); };
  n.onchange = async () => { await loadCities(); v.n = n.value.trim(); if (!v.n || !n.isConnected) return; const e = exactCity(v.n, picked ? v.cc : null); if (e && !v.st && (!picked || e.cc === v.cc)) v.st = e.st; if (e && (!picked || e.cc === v.cc)) { if (!v.cc || e.cc === v.cc) setCc(e.cc, v.cc === e.cc && v.tz ? v.tz : e.tz); } };
  cc.onchange = () => { picked = !!cc.value; setCc(cc.value); };
  zones();
}

export function welcome(host) {
  H = host; const show = [["PT", "city", "Lisbon"], ["JP", "mountains", "Fuji"], ["GR", "beach", "Naxos"], ["IT", "city", "Rome"], ["MX", "beach", "Tulum"], ["CH", "train", "Alps"], ["BR", "port", "Rio"]];
  let i = 0; const go = () => { const [cc, k, s] = show[i % show.length]; paint(themeOf(cc)); const a = $("#wart"); if (!a) return clearInterval(timer); a.innerHTML = scene(k, s); $("#wfl").innerHTML = flag(cc); i++; };
  $("#app").className = "";
  $("#app").innerHTML = `<section class="welcome"><div id="wart"></div><div class="w"><p class="nm" aria-label="TravelER">Travel<span class="er">ER</span></p><h1>Where to?</h1><p>Find it, book it, live it.</p><div class="btns"><button class="go" id="wgo">Set up my trip</button><button class="go onm" id="wsample">See a sample trip</button></div><div id="wfl"></div></div></section>`;
  const timer = setInterval(() => { if (!$("#wart")) return clearInterval(timer); go(); }, matchMedia("(prefers-reduced-motion:reduce)").matches ? 1e9 : 3200); go();
  $("#wgo").onclick = () => { clearInterval(timer); H.start(); }; $("#wsample").onclick = () => { clearInterval(timer); H.sample(); };
}

function lookFor(step) { // which country the guide wears right now
  const f = S.form?.v, cc = f && (f.cc || f.b?.cc || T.stops.find(s => s.id === f.stop)?.cc);
  if (cc) return [step.art[0], cc, f.n];
  if (["legs", "stays"].includes(step.id)) { const c = landOf(T, S.find.open); if (c) return [step.art[0], c, c]; }
  if (step.id === "home") return ["city", T.home?.cc || "US", T.home?.n];
  if (step.id === "stops") { const s = T.stops[T.stops.length - 1]; return [s?.type || "city", s?.cc || "JP", s?.n]; }
  const s = T.stops[0]; return [step.art[0], s?.cc || step.art[1], s?.n];
}
function dress() {
  const st = STEPS[S.step], [k, cc, seed] = lookFor(st), t = themeOf(cc); paint(t);
  const kind = S.form?.kind === "stops" ? S.form.v.type : S.form?.kind === "legs" ? S.form.v.by : k, key = kind + (seed || cc);
  const a = $("#sart"); if (a && a.dataset.k !== key) { a.dataset.k = key; a.innerHTML = scene(kind, seed || cc); }
}
const isReady = () => S.step >= STEPS.length;

export function render() {
  if (isReady()) return renderReady();
  const st = STEPS[S.step], f = S.form;
  $("#app").className = "";
  $("#app").innerHTML = `<section class="setup"><div class="art"><div id="sart"></div>${S.single ? "" : `<div class="steps" role="img" aria-label="Step ${S.step + 1} of ${STEPS.length}">${STEPS.map((_, i) => `<i class="${i <= S.step ? "on" : ""}"></i>`).join("")}</div>`}</div>
    <div class="form"><div class="body fade" id="sbody">${f ? formHtml(f) : `<h1>${esc(st.h)}${st.tip ? tip(st.tip) : ""}</h1>${stepHtml(st.id)}`}</div>
    <div class="nav">${f ? `<button class="go quiet" id="sback">Cancel</button><button class="go main" id="snext">Save</button>` : S.single ? `<button class="go main" id="snext">Done</button>` : `<button class="go quiet" id="sback">Back</button><button class="go main" id="snext"></button>`}</div></div></section>`;
  dress(); if (f) bindForm(f); else bindStep(st.id);
  label();
  const back = $("#sback"); if (back) back.onclick = () => { if (f) return closeForm(); if (S.step === 0) return H.close(); go(S.step - 1); };
  $("#snext").onclick = () => { if (f) return saveForm(f); if (!leave(st.id)) return; if (S.single) return H.done(); go(S.step + 1); };
  scrollTo(0, 0);
}
function go(n) { S.step = n; S.form = null; S.find.open = null; if (!T.done) T.step = n; keep(); render(); }
function closeForm() { S.form = null; if (S.quick) return H.done(); render(); }
const filled = id => ({ name: !!T.name.trim(), people: T.people.length || !!$("#pn")?.value.trim(), home: !!T.home?.n, dates: isDate(T.start) && isDate(T.end), stops: T.stops.length, legs: T.legs.length, stays: T.stops.some(s => s.stay), plans: T.plans.length }[id]);
function label() { const b = $("#snext"); if (b && !S.form && !S.single) b.textContent = filled(STEPS[S.step].id) ? "Next" : "Skip"; }
function fail(msg) { let e = $("#serr"); if (!e) { e = document.createElement("p"); e.id = "serr"; e.className = "err"; e.setAttribute("role", "alert"); $("#sbody").append(e); } e.textContent = msg; e.scrollIntoView({ block: "nearest" }); return false; }

/* ---- the seven questions ---- */
function stepHtml(id) {
  if (id === "name") return input("tn", "Trip name", T.name, `placeholder="Summer in Italy" maxlength="40" autocapitalize="words"`);
  if (id === "people") return `<div class="who">${input("pn", "First name", "", `placeholder="Maya" maxlength="20" autocapitalize="words" enterkeyhint="done"`).replace('class="f"', 'class="f" style="flex:1"')}<button class="go" id="padd" style="align-self:end;min-height:52px">Add</button></div><div class="wrap">${T.people.map((p, i) => `<button class="chip" data-del="${i}" aria-label="Remove ${esc(p)}">${esc(p)} <span aria-hidden="true">✕</span></button>`).join("")}</div>`;
  if (id === "home") { T.home ||= blank(); return placeField("hm", "City or town", T.home, "Denver"); }
  if (id === "dates") return `<div class="two">${input("d1", "Leave", T.start, 'type="date"')}${input("d2", "Back home", T.end, `type="date"${T.start ? ` min="${T.start}"` : ""}`)}</div><p class="big" id="dn" style="font-size:26px">${nights()}</p>`;
  if (id === "stops") return `<div class="stops">${T.stops.map(s => row(s.id, s.cc, s.n, `${country(s.cc)?.n || ""} · ${range(s)}`)).join("")}<button class="addrow" id="add">+ Add a place</button></div>`;
  if (id === "legs") { if (S.find.open === null) S.find.open = firstOpen(T, "legs"); const some = hops(T).length; return `${some ? partyRow(T) : ""}<div class="finds">${hopList(T, S.find)}<button class="addrow" id="add">+ ${some ? "Something else" : "Add a ride"}</button></div>`; }
  if (id === "stays") { if (S.find.open === null) S.find.open = firstOpen(T, "stays"); return stays(T).length ? `${partyRow(T, true)}<div class="finds">${stayList(T, S.find)}</div>` : `<p class="sub">Add a place with a night or more and it shows up here.</p>`; }
  if (id === "plans") return `<div class="stops">${T.plans.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map(p => row(p.id, T.stops.find(s => s.id === p.stop)?.cc, p.name, `${isDate(p.date) ? dateText(p.date) : ""}${p.who.length ? " · " + p.who.join(", ") : ""}`)).join("")}<button class="addrow" id="add">+ Add a plan</button></div>`;
}
const row = (id, cc, a, b) => `<button class="stop" data-id="${esc(id)}" style="${vars(themeOf(cc))}"><span class="tx"><b>${esc(a)}</b><span>${esc(b)}</span></span>${flag(cc)}</button>`;
const nights = () => isDate(T.start) && isDate(T.end) && T.end >= T.start ? (n => `${n} day${n === 1 ? "" : "s"}`)(daysBetween(T.start, T.end) + 1) : "";
function bindStep(id) {
  if (id === "name") { const n = $("#tn"); n.oninput = () => { T.name = n.value; keep(); label(); }; n.onkeydown = e => { if (e.key === "Enter") $("#snext").click(); }; }
  if (id === "people") {
    const n = $("#pn"), add = () => { const v = n.value.trim(); if (!v) return; if (!T.people.some(p => p.toLowerCase() === v.toLowerCase())) T.people.push(v); keep(); render(); $("#pn").focus(); };
    n.oninput = label; $("#padd").onclick = add; n.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); add(); } };
    $$("[data-del]").forEach(b => b.onclick = () => { const p = T.people.splice(+b.dataset.del, 1)[0]; for (const x of [...T.plans, ...T.legs]) x.who = x.who.filter(w => w !== p); keep(); render(); });
  }
  if (id === "home") bindPlace("hm", T.home, () => { keep(); label(); dress(); });
  if (id === "dates") {
    const a = $("#d1"), b = $("#d2"), up = () => { T.start = a.value; if (isDate(a.value)) { b.min = a.value; if (b.value && b.value < a.value) b.value = ""; } T.end = b.value; $("#dn").textContent = nights(); $("#serr")?.remove(); keep(); label(); };
    a.onchange = b.onchange = a.oninput = b.oninput = up;
  }
  if (["stops", "legs", "plans"].includes(id)) {
    $$("[data-id]").forEach(b => b.onclick = () => { const v = T[id].find(x => x.id === b.dataset.id); S.form = { kind: id, id: v.id, v: structuredClone(v) }; render(); });
    $("#add").onclick = () => { S.form = { kind: id, id: null, v: newItem(id) }; render(); };
  }
  if (id === "legs" || id === "stays") bindFind($("#sbody"), T, S.find, { save: keep, redraw: () => softRender(), form: (kind, v, id) => { S.form = { kind, id, v }; render(); } });
}
function leave(id) {
  if (id === "people") { const v = $("#pn").value.trim(); if (v && !T.people.includes(v)) T.people.push(v); }
  if (id === "home") { if (T.home?.n && !T.home.cc) return fail("Pick the country too."); if (!T.home?.n && !T.home?.cc) T.home = null; else if (!T.home.n) T.home.n = country(T.home.cc).n; }
  if (id === "dates") { if (!!T.start !== !!T.end) return fail(T.start ? "Add the day you're back." : "Add the day you leave."); if (T.end < T.start) return fail("The end is before the start."); if (isDate(T.start) && daysBetween(T.start, T.end) > 199) return fail("Trips can be up to 200 days."); const a = T.start; fitDates(T); if (a && T.start !== a) keep(); }
  keep(); return true;
}
const pl = p => ({ n: p.n, cc: p.cc, tz: p.tz, st: p.st || "" });

/* ---- forms for a place, a ride, a plan ---- */
export function newItem(kind, day, trip = T) {
  T = trip;
  const last = sortStops(T)[T.stops.length - 1], base = last?.to || T.start || today("UTC");
  if (kind === "stops") return { ...blank(), type: last?.type === "port" ? "port" : "city", from: base, to: last?.type === "port" ? base : (isDate(T.end) && T.end < plusDays(base, 2) && T.end >= base ? T.end : plusDays(base, 2)), arr: "", board: "", stay: "", note: "" };
  if (kind === "legs") return { by: "flight", a: pl(T.home || blank()), b: pl(T.stops[0] || blank()), date: day || T.start || base, dep: "", date2: day || T.start || base, arr: "", no: "", who: [] };
  const s = day ? T.stops.filter(x => x.from <= day && day <= x.to).pop() : T.stops[0];
  return { name: "", stop: s?.id || "", date: day || s?.from || T.start || base, time: "", mins: "", who: [], note: "" };
}
const spots = () => [T.home?.cc ? T.home : null, ...T.stops].filter(Boolean).filter((p, i, a) => a.findIndex(q => same(p, q)) === i);
const seg = (id, opts, val) => `<div class="seg" id="${id}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" class="${v === val ? "on" : ""}" aria-pressed="${v === val}">${t}</button>`).join("")}</div>`;
const whoRow = v => T.people.length > 1 ? `<div class="f"><b style="font-size:15px">Who</b><div class="wrap" id="fw"><button type="button" class="chip${v.who.length ? "" : " on"}" data-w="">Everyone</button>${T.people.map(p => `<button type="button" class="chip${v.who.includes(p) ? " on" : ""}" data-w="${esc(p)}">${esc(p)}</button>`).join("")}</div></div>` : "";
function formHtml(f) {
  const v = f.v, del = f.id ? `<button class="lnk bad" id="fdel" type="button">Delete</button>` : "";
  if (f.kind === "stops") return `<h1>${f.id ? "Edit place" : "Add a place"}</h1>${placeField("st", "City or place", v, "Lisbon")}${seg("ftype", TYPES, v.type)}
    <div class="two">${input("f1", "Arrive", v.from, 'type="date"')}${input("f2", "Leave", v.to, `type="date" min="${v.from}"`)}</div>
    <div id="fport">${v.type === "port" ? portHtml(v) : ""}</div>
    ${v.type === "port" ? "" : input("fstay", "Staying at", v.stay, 'placeholder="Hotel name or address" maxlength="120"')}
    <label class="f">Notes<textarea class="in" id="fnote" rows="2" maxlength="400" placeholder="Check-in, booking, who to call">${esc(v.note)}</textarea></label>
    <div class="f"><b style="font-size:15px">Your own picture</b> <input type="file" id="fph" accept="image/*" hidden>${v.photo ? `<div class="ph"><img src="${esc(v.photo)}" alt=""></div>` : ""}<div class="wrap"><button type="button" class="chip" id="fphb">${v.photo ? "Change" : "Add a picture"}</button>${v.photo ? `<button type="button" class="chip" id="fphx">Remove</button>` : ""}</div></div>${del}`;
  if (f.kind === "stays") return `<h1>${esc(v.n)}</h1>${input("fstay", "Hotel or address", v.stay, 'placeholder="Name or address" maxlength="120" autocapitalize="words"')}
    <label class="f">Notes<textarea class="in" id="fnote" rows="3" maxlength="400" placeholder="Check-in time, booking number, who to call">${esc(v.note)}</textarea></label>`;
  if (f.kind === "legs") { const opts = i => [...spots().map((p, k) => [String(k), p.n]), ["x", "Another place"]], at = p => { const k = spots().findIndex(q => same(p, q)); return k < 0 ? "x" : String(k); };
    return `<h1>${f.id ? "Edit ride" : "Add a ride"}</h1>${seg("fby", RIDES, v.by)}<div class="two">${select("la", "From", at(v.a), opts())}${select("lb", "To", at(v.b), opts())}</div>
    ${at(v.a) === "x" ? placeField("pa", "From where?", v.a, "City") : ""}${at(v.b) === "x" ? placeField("pb", "To where?", v.b, "City") : ""}
    <div class="two">${input("f1", "Leaves", v.date, 'type="date"')}${input("t1", "Time", v.dep, 'type="time"')}${input("f2", "Arrives", v.date2, `type="date"`)}${input("t2", "Time", v.arr, 'type="time"')}</div>
    ${input("fno", "Flight or booking", v.no, 'placeholder="Airline and number" maxlength="60"')}${whoRow(v)}${del}`; }
  if (v.stop && T.stops.length && !T.stops.some(s => s.id === v.stop)) v.stop = (T.stops.find(s => s.from <= v.date && v.date <= s.to) || T.stops[0]).id;
  return `<h1>${f.id ? "Edit plan" : "Add a plan"}</h1>${input("fname", "What", v.name, 'placeholder="Food tour" maxlength="80"')}
    ${T.stops.length ? select("fstop", "Where", v.stop, [...T.stops.map(s => [s.id, `${s.n}, ${range(s)}`]), ["", "On the way"]]) : ""}
    ${planDay(v)}<div class="two">${input("t1", "Time", v.time, 'type="time"')}${select("fmin", "How long", v.mins, LONG)}</div>${whoRow(v)}
    <label class="f">Notes<textarea class="in" id="fnote" rows="2" maxlength="400" placeholder="Address, tickets, what to bring">${esc(v.note)}</textarea></label>${del}`;
}
const portHtml = v => `<div class="two">${input("t1", "Ship arrives", v.arr || "", 'type="time"')}${input("t2", "Back on board by", v.board || "", 'type="time"')}</div>`;
function planDay(v) {
  const s = T.stops.find(x => x.id === v.stop), a = s?.from || T.start, b = s?.to || T.end;
  if (isDate(a) && isDate(b) && daysBetween(a, b) < 60) { const ds = []; for (let d = a; d <= b; d = plusDays(d, 1)) ds.push([d, `${dayText(d)} ${dateText(d)}`]); if (isDate(v.date) && !ds.some(x => x[0] === v.date)) v.date = ds[0][0]; return select("f1", "Day", v.date, ds); }
  return input("f1", "Day", v.date, 'type="date"');
}
function bindForm(f) {
  const v = f.v, on = (id, k, ev = "input") => { const e = $("#" + id); if (e) e.addEventListener(ev, () => { v[k] = e.value; H.change?.(); }); };
  const segs = (id, k) => $$(`#${id} button`).forEach(b => b.onclick = () => { v[k] = b.dataset.v; if (k === "type" && v.type === "port" && !f.id) v.to = v.from; softRender(); });
  if (f.kind === "stops") {
    bindPlace("st", v, dress); segs("ftype", "type");
    $("#f1").onchange = e => { const gap = isDate(v.from) && isDate(v.to) ? daysBetween(v.from, v.to) : 0; v.from = e.target.value; if (isDate(v.from) && (!isDate(v.to) || v.to < v.from)) { v.to = plusDays(v.from, Math.max(0, gap)); $("#f2").value = v.to; } $("#f2").min = v.from; };
    on("f2", "to", "change"); on("t1", "arr"); on("t2", "board"); on("fstay", "stay"); on("fnote", "note");
    $("#fphb").onclick = () => $("#fph").click(); $("#fph").onchange = async e => { const file = e.target.files[0]; if (!file) return; try { v.photo = await shrink(file); softRender(); } catch { fail("That picture didn't open. Try a JPEG or a screenshot."); } };
    const x = $("#fphx"); if (x) x.onclick = () => { delete v.photo; softRender(); };
  }
  if (f.kind === "stays") { on("fstay", "stay"); on("fnote", "note"); }
  if (f.kind === "legs") {
    segs("fby", "by"); const sp = spots(); for (const [id, k] of [["la", "a"], ["lb", "b"]]) $("#" + id).onchange = e => { v[k] = e.target.value === "x" ? blank() : pl(sp[+e.target.value]); softRender(); };
    if ($("#pa-n")) bindPlace("pa", v.a, dress); if ($("#pb-n")) bindPlace("pb", v.b, dress);
    $("#f1").onchange = e => { v.date = e.target.value; if (!isDate(v.date2) || v.date2 < v.date) { v.date2 = v.date; $("#f2").value = v.date; } }; on("f2", "date2", "change"); on("t1", "dep"); on("t2", "arr"); on("fno", "no");
  }
  if (f.kind === "plans") { on("fname", "name"); on("t1", "time"); on("fnote", "note"); on("f1", "date", "change"); $("#fmin").onchange = e => { v.mins = e.target.value ? +e.target.value : ""; }; const s = $("#fstop"); if (s) s.onchange = () => { v.stop = s.value; softRender(); }; }
  $$("#fw [data-w]").forEach(b => b.onclick = () => { const w = b.dataset.w; v.who = w ? (v.who.includes(w) ? v.who.filter(x => x !== w) : [...v.who, w]) : []; if (v.who.length === T.people.length) v.who = []; softRender(); });
  const d = $("#fdel"); if (d) twoTap(d, () => { T[f.kind] = T[f.kind].filter(x => x.id !== f.id); if (f.kind === "stops") for (const p of T.plans) if (p.stop === f.id) p.stop = ""; keep(); closeForm(); }, "Tap again to delete");
}
function softRender() { const y = scrollY; render(); $("#sbody").classList.remove("fade"); scrollTo(0, y); H.change?.(); }
function saveForm(f) {
  const v = f.v;
  if (f.kind === "stays") { // a booking for a place that's already in the trip
    const s = T.stops.find(x => x.id === f.id); if (!s) return closeForm(); s.stay = v.stay.trim(); s.note = v.note; if (!s.stay) return fail("Add the hotel or address."); if (v.demo) s.demo = true; else delete s.demo;
    S.find.open = s.id; keep(); return closeForm();
  }
  if (f.kind === "stops") {
    v.n = v.n.trim(); if (!v.n && !v.cc) return fail("Add a place."); if (!v.cc) return fail("Pick the country."); if (!v.n) v.n = country(v.cc).n;
    if (!isDate(v.from) || !isDate(v.to)) return fail("Add both dates."); if (v.to < v.from) return fail("Leave is before arrive.");
    if (v.type !== "port") { delete v.arr; delete v.board; } const was = T.stops.find(x => x.id === f.id); if (!v.stay || (was && was.stay !== v.stay)) delete v.demo;
  }
  if (f.kind === "legs") {
    for (const p of [v.a, v.b]) { p.n = p.n.trim(); if (!p.cc) return fail("Add both places, with their countries."); if (!p.n) p.n = country(p.cc).n; }
    if (!isDate(v.date)) return fail("Add the day it leaves."); if (!isDate(v.date2)) v.date2 = v.date; if (v.date2 < v.date && daysBetween(v.date2, v.date) > 1) return fail("It arrives before it leaves.");
  }
  if (f.kind === "plans") { v.name = v.name.trim(); if (!v.name) return fail("Give it a name."); if (!isDate(v.date)) return fail("Pick a day."); }
  const old = f.id && T[f.kind].find(x => x.id === f.id);
  if (old) { T[f.kind][T[f.kind].indexOf(old)] = { ...v, id: f.id }; if (f.kind === "stops") followStop(old, { ...v, id: f.id }); } else { const id = uid(); T[f.kind].push({ ...v, id }); if (f.kind === "legs") S.find.open = firstOpen(T, "legs") || id; }
  sortStops(T); fitDates(T); const ok = keep(); closeForm();
  if (!ok && $("#sbody")) fail("This device didn't save that. Take a picture out, or turn off private browsing.");
}
function followStop(old, now) { // a renamed or moved place carries its rides and plans along
  for (const l of T.legs) for (const k of ["a", "b"]) if (same(l[k], old)) l[k] = pl(now);
  const shift = daysBetween(old.from, now.from);
  for (const p of T.plans) if (p.stop === now.id && isDate(p.date)) { if (shift) p.date = plusDays(p.date, shift); if (p.date < now.from) p.date = now.from; if (p.date > now.to) p.date = now.to; }
}
function shrink(file) { // keep pictures small enough to save on the phone
  return new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, 1100 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .74)); }; im.onerror = no; im.src = u; });
}

function renderReady() {
  const days = buildDays(T), s = T.stops[0]; paint(themeOf(s?.cc)); $("#app").className = "";
  const seen = [...new Set(T.stops.map(x => x.cc))].map(c => country(c)?.n);
  $("#app").innerHTML = `<section class="welcome"><div>${scene(s?.type || "flight", s?.n || "go")}</div><div class="w fade"><h1 style="font-size:clamp(52px,15vw,96px)">${esc(T.name.trim() || "My trip")}</h1><p>${days.length ? `${days.length} day${days.length > 1 ? "s" : ""}` : "No dates yet"}${seen.length ? " · " + esc(seen.join(", ")) : ""}</p>${days.length ? ribbon(days) : ""}<div class="btns"><button class="go" id="ropen">Open my trip</button><button class="go onm" id="rback">Go back</button></div></div></section>`;
  $("#ropen").onclick = () => { if (!T.name.trim()) T.name = "My trip"; T.done = true; put(T); H.done(); };
  $("#rback").onclick = () => go(STEPS.length - 1); scrollTo(0, 0);
}
export const ribbon = days => `<div class="ribbon" style="width:min(100%,520px)" aria-hidden="true">${days.map(d => { const a = country((d.from || d.to)?.cc), b = country(d.to?.cc); return `<i style="background:linear-gradient(90deg,${(a || b)?.t.m || "#888"} 50%,${b?.t.m || "#888"} 50%)"></i>`; }).join("")}</div>`;
