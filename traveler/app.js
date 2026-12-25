// TravelER. Two sides: Book finds flights and rooms, Trip runs the days in each country's colors. The setup guide joins them.
import { $, $$, esc, tip, twoTap, sheet, closeSheet } from "./bricks/ui.js";
import { lockTouch } from "./bricks/touch.js";
import { unlock, playClip } from "./bricks/sound.js";
import { clipId } from "./bricks/clips.js";
import { countdown, stopAll, bigText } from "./bricks/countdown.js";
import { bubble, stopBubble, mix } from "./bricks/bubble.js";
import { track, freeWindows } from "./bricks/schedule.js";
import { runQuiz, best } from "./bricks/quiz.js";
import { buildICS } from "./bricks/ics.js";
import { clock } from "./bricks/time.js";
import { zoned, today, dayText, dateText, monthText, daysBetween } from "./bricks/zone.js";
import { loadWorld, world, country } from "./bricks/places.js";
import { paint, vars } from "./bricks/paint.js";
import { flag } from "./bricks/flag.js";
import { scene } from "./bricks/art.js";
import { countryQuiz } from "./bricks/facts.js";
import * as Trips from "./bricks/trips.js";
import { openSetup, setupState, welcome, STEPS, newItem, ribbon } from "./setup.js";
import { langs, portOnly } from "./packs/talk.js";
import { packFor } from "./packs/cities.js";
import { pool, travel, home as homeWords } from "./packs/kind.js";
import { sample } from "./packs/sample.js";
import { emergency, emergencyTip } from "./packs/emergency.js";
import { hopList, stayList, partyRow, kidsTip, bindFind, tonight, counts, firstOpen, landOf, openHops, openStays } from "./book.js";

const hot = window.claude?.hot;
const NEW = { side: "trip", btab: "legs", find: { open: null, went: {}, near: "" } };
let S = { ...NEW, view: "", day: "", tab: "today", who: "", cat: "Basics", lang: "", quiz: null, setup: null };
let T = null, days = [];
const theme = cc => country(cc)?.t || null;
const T12 = (ms, tz) => clock(ms, tz);

async function boot(saved) {
  lockTouch(); document.addEventListener("pointerdown", unlock, { once: true });
  try { await loadWorld(); } catch { $("#app").innerHTML = `<p class="boot">Couldn't load. Check your signal and open it again.</p>`; return; }
  Trips.load(saved?.db); T = Trips.current();
  if (saved?.S) S = { ...S, ...saved.S, find: { ...S.find, ...saved.S.find } };
  hot?.snapshot?.(() => ({ S: { ...S, setup: S.view === "setup" ? setupState() : null }, db: Trips.all() }));
  if (!T) return showWelcome();
  if (S.view === "setup" && S.setup) return showSetup(S.setup);
  if (!T.done) return showSetup();
  openTrip(!saved?.S);
}
function showWelcome() {
  S.view = "welcome"; halt();
  welcome({ start: () => { T = Trips.fresh(); showSetup(); }, sample: () => { if (!Trips.all().trips.some(t => t.sample)) Trips.put(sample()); const db = Trips.all(); db.cur = "sample"; Trips.save(); T = Trips.current(); openTrip(true); } });
}
function showSetup(state) {
  S.view = "setup"; halt(); closeSheet();
  openSetup(T, state || {}, { done: () => { T = Trips.current(); S.setup = null; openTrip(!state); }, close: () => { if (T.done) return openTrip(); if (!T.name && !T.people.length && !T.stops.length) Trips.remove(T.id); T = Trips.current(); T?.done ? openTrip(true) : showWelcome(); } });
}
const editStep = id => showSetup({ step: STEPS.findIndex(s => s.id === id), single: true });
const quickForm = (kind, v, id = null) => showSetup({ step: STEPS.findIndex(s => s.id === kind), single: true, quick: true, form: { kind, id, v } });
function halt() { stopAll(); stopBubble(); clearInterval(clockTimer); }

function openTrip(jump) {
  S.view = "trip"; days = Trips.buildDays(T);
  if (!T.people.includes(S.who)) S.who = "";
  if (jump || !days.some(d => d.id === S.day)) { S = { ...S, ...structuredClone(NEW), day: nowDay(), tab: "today", quiz: null }; }
  shell(); render(); scrollTo(0, 0);
}
function nowDay() { const d = days.find(d => today(d.tz) === d.date); if (d) return d.id; if (!days.length) return ""; return today(days[0].tz) > days[days.length - 1].date ? days[days.length - 1].id : days[0].id; }

const I = { legs: '<path d="M3 13.5l18-8-6.5 15-3-6.5z"/><path d="M11.5 14 21 5.5"/>', stays: '<path d="M3 18v-5h18v5M3 13V6M21 13v-1a3 3 0 0 0-3-3h-7v4M3 21v-3M21 21v-3"/><circle cx="7" cy="10" r="1.6"/>', tonight: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>', today: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>', trip: '<path d="M9 4 3.5 6.5V20L9 17.5l6 2.5 5.5-2.5V4L15 6.5z"/><path d="M9 4v13.5M15 6.5V20"/>', quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.1.8-1.1 1.6M12 16.8h.01"/>', help: '<path d="M4 5h16v11H9l-5 4z"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>' };
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
function shell() {
  $("#app").className = "withtabs";
  $("#app").innerHTML = `<header class="top"><div class="bar"><span id="flag"></span><div class="brand">${esc(T.name || "My trip")}</div>${T.sample ? `<span class="tag">Sample</span>` : ""}
    <div class="sides" role="group" aria-label="Side">${[["book", "Book"], ["trip", "Trip"]].map(([k, l]) => `<button data-side="${k}" class="${S.side === k ? "on" : ""}" aria-pressed="${S.side === k}">${l}</button>`).join("")}</div>
    <nav id="tabs">${(S.side === "book" ? [["legs", "Flights"], ["stays", "Hotels"], ["tonight", "Tonight"], ["help", "Help"]] : [["today", "Today"], ["trip", "Days"], ["quiz", "Quiz"], ["help", "Help"]]).map(([k, l]) => `<button data-tab="${k}">${icon(k)}${l}</button>`).join("")}</nav>
    ${S.side === "trip" && T.people.length > 1 ? `<button class="pick" id="who"></button>` : ""}</div><div class="trim"></div></header><nav id="days" aria-label="Days"></nav><main id="main"></main>`;
  $$("#tabs button").forEach(b => b.onclick = () => { if (S.side === "book") { S.btab = b.dataset.tab; S.find.open = null; } else S.tab = b.dataset.tab; S.quiz = null; render(); scrollTo(0, 0); });
  $$("[data-side]").forEach(b => b.onclick = () => { if (S.side !== b.dataset.side) toSide(b.dataset.side); });
  const w = $("#who"); if (w) w.onclick = () => { const m = sheet(`<h2>Whose day?</h2>${["", ...T.people].map(p => `<button class="go ${p === S.who ? "main" : "quiet"} full" data-w="${esc(p)}">${esc(p || "Everyone")}</button>`).join("")}`); $$("[data-w]", m).forEach(b => b.onclick = () => { S.who = b.dataset.w; closeSheet(); render(); }); };
  strip();
}
function toSide(side, tab, open) { S.side = side; if (tab) S.btab = tab; if (side === "book") S.find.open = open ?? null; shell(); render(); scrollTo(0, 0); $(".find.open")?.scrollIntoView({ block: "center" }); }
function strip() { // the row of days, each with its country's colors on top
  const el = $("#days");
  el.innerHTML = days.map(d => { const c = country(d.to?.cc), f = country((d.from || d.to)?.cc); return `<button class="day" data-day="${d.id}"><i style="background:${d.from && d.from.cc !== d.to?.cc ? `linear-gradient(90deg,${f?.t.m} 50%,${c?.t.m} 50%)` : c?.t.m || "var(--m)"}"></i><span>${dayText(d.date)} ${dateText(d.date)}</span><b>${esc(short(d))}</b></button>`; }).join("");
  let down = null, last = 0; // a tap barely moves; a swipe only scrolls
  el.onpointerdown = e => { down = { x: e.clientX, y: e.clientY, b: e.target.closest("button") }; };
  el.onpointerup = e => { const d = down; down = null; if (!d?.b || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return; last = Date.now(); pick(d.b.dataset.day); };
  el.onpointercancel = () => { down = null; };
  el.onclick = e => { if (Date.now() - last > 600) pick(e.target.closest("button")?.dataset.day); };
}
const short = d => d.kind === "sea" ? "At sea" : d.kind === "home" ? "Home" : d.to?.n || "Open day";
const title = d => d.kind === "sea" ? "At sea" : d.from ? `${d.from.n} to ${d.to.n}` : d.to?.n || "Open day";
const lands = d => { const a = country(d.from?.cc)?.n, b = country(d.to?.cc)?.n; return a && b && a !== b ? `${a} to ${b}` : b || ""; };
function pick(id) { if (!id || id === S.day) return; S.day = id; S.tab = "today"; render(); }
const step = n => { const i = days.findIndex(d => d.id === S.day) + n; if (days[i]) { pick(days[i].id); scrollTo(0, 0); } };
addEventListener("keydown", e => { if (S.view !== "trip" || S.side !== "trip" || S.tab !== "today" || e.target.closest("input,textarea,select") || $(".menu")) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });

function wear(d) { const to = theme(d?.to?.cc), from = d?.from ? theme(d.from.cc) : to; paint(to || from, from || to); const f = $("#flag"); if (f) f.innerHTML = flag(d?.to?.cc); }
function render() {
  halt(); const d = days.find(x => x.id === S.day); wear(d);
  $$("#tabs button").forEach(b => { const on = b.dataset.tab === (S.side === "book" ? S.btab : S.tab); b.classList.toggle("on", on); on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); });
  const w = $("#who"); if (w) w.textContent = S.who || "Everyone";
  $("#days").hidden = S.side === "book" || S.tab !== "today" || !days.length;
  $$("#days button").forEach(b => { const on = b.dataset.day === S.day; b.classList.toggle("on", on); on ? b.setAttribute("aria-current", "date") : b.removeAttribute("aria-current"); });
  const on = $("#days .on"), el = $("#days"); if (on && !el.hidden) el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
  if (S.side === "book") return ({ legs: renderFind, stays: renderFind, tonight: renderTonight, help: renderHelp })[S.btab](d);
  ({ today: renderDay, trip: renderTrip, quiz: renderQuiz, help: renderHelp })[S.tab](d);
  tick();
}

/* ---- Book ---- */
function dress(cc) { paint(theme(cc)); const f = $("#flag"); if (f) f.innerHTML = flag(cc); }
const findHost = { save: () => Trips.put(T), form: (kind, v, id) => quickForm(kind, v, id), redraw: near => { days = Trips.buildDays(T); strip(); const y = scrollY; render(); scrollTo(0, y); if (near) $(`[data-open="${CSS.escape(near)}"]`)?.scrollIntoView({ block: "nearest" }); } };
function renderFind() {
  const rides = S.btab === "legs"; if (S.find.open === null) S.find.open = firstOpen(T, S.btab);
  const c = counts(T), all = rides ? c.rides : c.stays, done = rides ? c.ridesDone : c.staysDone; dress(landOf(T, S.find.open) || T.stops[0]?.cc || T.home?.cc);
  const none = !T.stops.length ? ["Add where you're going", "stops"] : rides && !T.home?.cc ? ["Add home for the flights out and back", "home"] : null;
  $("#main").innerHTML = `<section class="band"><h1>${rides ? "Flights and rides" : "Hotels"}</h1><p class="lab">${all ? `${done} of ${all} set` : "Nothing to book yet"}${all ? kidsTip() : ""}</p>${all ? partyRow(T, !rides) : ""}</section>
    <div class="finds page">${rides ? hopList(T, S.find) : stayList(T, S.find)}${none ? `<button class="addrow" id="need">+ ${none[0]}</button>` : ""}${rides && T.stops.length ? `<button class="addrow" id="other">+ Another ride</button>` : ""}</div>`;
  if (none) $("#need").onclick = () => editStep(none[1]); if ($("#other")) $("#other").onclick = () => quickForm("legs", newItem("legs", null, T));
  bindFind($("#main"), T, S.find, findHost);
}
function renderTonight() {
  const t = tonight(T, S.find); dress(t.place?.cc);
  $("#main").innerHTML = `<section class="band"><h1>Tonight</h1><p class="lab">A room, right now${kidsTip()}</p>${t.place ? partyRow(T, true) : ""}</section><div class="finds page">${t.html}</div>`;
  const n = $("#near"); if (n) n.onchange = () => { S.find.near = n.value; findHost.redraw(); };
  bindFind($("#main"), T, S.find, findHost);
}
function toBookCard(d) { // what this day still needs, one tap from the Book side
  if (d.date < today(d.tz)) return ""; const h = openHops(T).filter(x => x.date === d.date || x.back === d.date), s = openStays(T).filter(x => x.from === d.date); if (!h.length && !s.length) return "";
  return card("Still to book", `<div class="wrap">${h.map(x => `<button class="chip" data-book="legs:${esc(x.id)}">${x.back === d.date ? `${esc(x.b.n)} to ${esc(x.a.n)}` : `${esc(x.a.n)} to ${esc(x.b.n)}`}</button>`).join("")}${s.map(x => `<button class="chip" data-book="stays:${esc(x.id)}">Room in ${esc(x.n)}</button>`).join("")}</div>`);
}

/* ---- Today ---- */
function hero(d, ev) { // what the big clock counts to
  const now = Date.now(), timed = ev.filter(e => e.at && e.kind !== "arrive"), isToday = today(d.tz) === d.date;
  const main = isToday ? timed.find(e => e.at > now) : timed.find(e => e.kind === "leg") || timed.find(e => e.kind === "board") || timed[0];
  const name = e => e.kind === "board" ? "Back on board" : e.kind === "leg" ? { flight: "Wheels up", train: "Train leaves", boat: "Boat leaves", drive: "Hit the road" }[e.leg.by] : e.plan.name;
  if (main) return { label: name(main), at: main.at, tz: main.tz, tip: main.kind === "board" ? "This is the time you typed in. The ship's daily program always wins." : "" };
  if (isToday) return { label: "Right now", clock: d.tz };
  const start = zoned(d.date, "00:00", d.tz); return { label: start > now ? "Day starts in" : "That was a good one", at: start, tz: d.tz, day: true };
}
function renderDay(d) {
  if (!d) { $("#main").innerHTML = `<section class="hero"><div class="pic">${scene("flight", "go")}</div><div class="heroin"><h1>Nothing here yet</h1><button class="go" id="first">${T.stops.length ? "Add dates" : "Add a place"}</button></div></section>`; $("#first").onclick = () => editStep(T.stops.length ? "dates" : "stops"); return; }
  const ev = Trips.dayEvents(T, d, S.who), h = hero(d, ev), i = days.indexOf(d), leg = ev.find(e => e.kind === "leg")?.leg, s = d.stop;
  const kind = d.kind === "sea" ? "sea" : leg && (d.from || !s) ? leg.by : s?.type || "flight", photo = !d.from && s?.photo;
  const cards = [planCard(d, ev), toBookCard(d), d.kind !== "home" || d.cov.length ? togetherCard(d) : "", stayCard(d), talkCard(d), nearCard(d), seeCard(d), factCard(d), quizCard(d)].filter(Boolean);
  $("#main").innerHTML = `<div class="today"><div class="left"><section class="hero" id="hero">
      <div class="pic">${photo ? `<img src="${esc(photo)}" alt="${esc(s.n)}">` : scene(kind, d.to?.n)}<div class="stamp"><span>${esc((country(d.to?.cc)?.n || "").length > 14 ? d.to.cc : country(d.to?.cc)?.n || "")}<b>${dateText(d.date)}</b></span></div></div>
      <div class="heroin fade"><p class="where">Day ${d.n} of ${d.of}${lands(d) ? " · " + esc(lands(d)) : ""}</p><h1>${esc(title(d))}</h1>
        <p class="lab">${esc(h.label)}${h.tip ? tip(h.tip) : ""}</p><div class="cd" id="cd"${h.clock ? ` data-tz="${h.clock}"` : ""}></div>${h.at && !h.day ? `<p class="at">${T12(h.at, h.tz)} local time</p>` : ""}</div>
      <div class="arrows"><button id="prev" aria-label="Day before"${i ? "" : " disabled"}>${icon("l")}</button><button id="next" aria-label="Next day"${days[i + 1] ? "" : " disabled"}>${icon("r")}</button></div></section>
      <div class="kind" id="kind" role="button" tabindex="0" aria-label="Next kind words"><p data-line></p></div></div>
    <div class="grid fade">${cards.join("")}</div></div>`;
  if (h.at) countdown(h.at, c => { const el = $("#cd"); if (el) el.textContent = c.done ? (h.day ? dayText(d.date) : "Done!") : bigText(c); });
  bubble($("#kind"), mix(d.kind === "home" ? homeWords : d.from ? travel : [], pool));
  $("#prev").onclick = () => step(-1); $("#next").onclick = () => step(1); swipe($("#hero")); bindDay(d);
}
function swipe(el) { let x0 = null, y0; el.addEventListener("pointerdown", e => { if (!e.target.closest("button")) { x0 = e.clientX; y0 = e.clientY; } }); el.addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1); }); el.addEventListener("pointercancel", () => { x0 = null; }); }

const DEMO = ` <em class="tag">Sample</em>`;
const card = (h, body, t = "", extra = "") => `<section class="card"><h2>${h}${t ? tip(t) : ""}${extra}</h2>${body}</section>`;
function planCard(d, ev) {
  const li = e => {
    const time = e.at ? T12(e.at, e.tz) : "Any time";
    if (e.kind === "leg") { const l = e.leg, late = e.end && l.date2 > l.date ? ` ${dayText(l.date2)}` : ""; return `<li><time>${time}</time><div><b>${esc(l.a.n)} to ${esc(l.b.n)}${l.demo ? DEMO : ""}</b><span>${e.end ? `Arrive ${T12(e.end, l.b.tz)}${late}` : { flight: "Flight", train: "Train", boat: "Boat", drive: "Drive" }[l.by]}${l.no ? " · " + esc(l.no) : ""}${l.who.length ? " · " + esc(l.who.join(", ")) : ""}</span></div><button class="edit" data-edit="legs" data-id="${esc(l.id)}">Edit</button></li>`; }
    if (e.kind === "plan") { const p = e.plan; return `<li><time>${time}</time><div><b>${esc(p.name)}</b>${e.end ? `<span>Until ${T12(e.end, e.tz)}</span>` : ""}${p.who.length ? `<span>${esc(p.who.join(", "))}</span>` : ""}${p.note ? `<span>${esc(p.note)}</span>` : ""}</div><button class="edit" data-edit="plans" data-id="${esc(p.id)}">Edit</button></li>`; }
    return `<li><time>${time}</time><div><b>${e.kind === "board" ? "Back on board" : "Ship arrives"}</b></div><button class="edit" data-edit="stops" data-id="${esc(e.stop.id)}">Edit</button></li>`;
  };
  return card("The plan", ev.length ? `<ul class="ev">${ev.map(li).join("")}</ul>` : `<p class="sub" style="margin:0">Wide open.</p>`, "", `<button class="lnk" id="addplan">+ Add</button>`);
}
function togetherCard(d) { // everyone's plans side by side, and when all are free
  if (T.people.length < 2) return ""; const all = Trips.dayEvents(T, d).filter(e => e.kind === "plan" && e.at && e.end); if (!all.some(e => e.plan.who.length)) return "";
  const port = d.cov.find(s => s.type === "port" && s.board && s.to === d.date), start = port?.arr ? zoned(d.date, port.arr, port.tz) : zoned(d.date, "08:00", d.tz), end = port ? zoned(d.date, port.board, port.tz) : zoned(d.date, "22:00", d.tz);
  if (end <= start) return ""; const sp = { start, end }, rows = T.people.map(p => `<div class="tl"><span>${esc(p)}</span><div class="trk">${all.filter(e => !e.plan.who.length || e.plan.who.includes(p)).map(e => { const b = track(sp, { start: e.at, end: e.end }); return b.width > 0 ? `<i style="left:${b.left}%;width:${b.width}%"></i>` : ""; }).join("")}</div></div>`).join("");
  const win = freeWindows(sp, all.map(e => ({ start: e.at, end: e.end })), 30);
  return card("Free together", `<div class="tlw">${rows}<div class="tl ends"><span></span><div><em style="font-style:normal">${T12(start, d.tz)}</em><em style="font-style:normal">${T12(end, d.tz)}</em></div></div></div><div class="win">${win.map(w => `<b>${T12(w.start, d.tz)} to ${T12(w.end, d.tz)}</b>`).join("") || "Not today"}</div>`, port ? "Between the ship's times you typed in." : "Between 8 AM and 10 PM. Bars are plans.");
}
const mapUrl = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const placeText = s => `${s.n}, ${country(s.cc)?.n || ""}`;
function stayCard(d) {
  const s = d.stop; if (!s || (!s.stay && !s.note)) return "";
  return card(s.stay ? "Staying at" : "Notes", `${s.stay ? `<p><b>${esc(s.stay)}</b>${s.demo ? DEMO : ""}</p>` : ""}${s.note ? `<p class="sub" style="white-space:pre-line;overflow-wrap:anywhere">${esc(s.note)}</p>` : ""}${s.stay && !s.demo ? `<p style="margin-top:12px"><a class="chip" href="${esc(mapUrl(`${s.stay}, ${placeText(s)}`))}" target="_blank" rel="noopener">Map</a></p>` : ""}`, "", `<button class="lnk" data-edit="stops" data-id="${esc(s.id)}">Edit</button>`);
}
function talkCard(d) {
  const s = d.stop || (d.kind === "travel" ? d.to : null), c = country(s?.cc); if (!c || (!c.pk && !c.say) || d.to?.cc === T.home?.cc && !d.stop) return "";
  const link = (n, tl) => `<a class="go main full" href="https://translate.google.com/?sl=en&amp;tl=${tl}&amp;op=translate" target="_blank" rel="noopener">Translate to ${esc(n)}</a>`;
  if (!c.pk) return card(`Say it in ${esc(c.say[0])}`, link(...c.say), `No recorded phrases for ${c.say[0]} yet. Before you go, download it in Google Translate or Apple Translate so it works with no signal.`);
  const k = c.pk.includes(S.lang) ? S.lang : c.pk[0], L = langs[k], cats = Object.keys(L.cats), cat = cats.includes(S.cat) ? S.cat : cats[0], port = s.type === "port";
  const rows = L.cats[cat].filter(([w]) => port || !portOnly.has(w));
  return card(`Say it in ${L.name}`, `${c.pk.length > 1 ? `<div class="wrap" style="margin-bottom:10px">${c.pk.map(x => `<button class="chip${x === k ? " on" : ""}" data-lang="${x}">${langs[x].name}</button>`).join("")}</div>` : ""}<div class="chips" id="cats">${cats.map(x => `<button class="chip${x === cat ? " on" : ""}" data-cat="${x}">${x}</button>`).join("")}</div>
    <div class="say">${rows.map(([w, m]) => `<button data-say="${esc(w)}" data-l="${L.lang}"><b lang="${L.tl}">${esc(w)}</b><span>${esc(m)}</span></button>`).join("")}</div>${link(L.name, L.tl)}`, `Tap a phrase to hear it, even on silent. Before you go, download ${L.name} in Google Translate or Apple Translate so it works with no signal.`);
}
function nearCard(d) {
  const s = d.stop; if (!s || d.kind === "home") return ""; const at = s.stay && !s.demo ? `${s.stay}, ${placeText(s)}` : placeText(s);
  return card("Near you", `<div class="wrap">${["Coffee", "Food", "Groceries", "Pharmacy", "ATM", "Sights"].map(x => `<a class="chip" href="${esc(mapUrl(`${x.toLowerCase()} near ${at}`))}" target="_blank" rel="noopener">${x}</a>`).join("")}</div>`, "Opens Google Maps with live places and hours. Needs a signal.");
}
function seeCard(d) { const p = d.stop && packFor(d.stop); return p?.see ? card("Don't miss", `<ul class="dots">${p.see.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`) : ""; }
function factCard(d) {
  const s = d.stop || d.to, c = country(s?.cc); if (!c) return ""; const cash = c.$.slice(0, 2).map(x => `${x[1]}${x[2] && x[2] !== x[0] ? ` (${x[2]})` : ""}`).join(" or "), sos = emergency(s.cc);
  const home = T.home?.tz ? T.home : null;
  return card("Good to know", `<div class="facts"><div class="clocks"><span>${esc(s.n)}</span><b data-tz="${s.tz}"></b></div>${home && home.tz !== s.tz ? `<div class="clocks"><span>${esc(home.n)}</span><b data-tz="${home.tz}"></b></div>` : ""}<div><span>Money</span><b>${esc(cash || "Ask locally")}</b></div><div><span>Emergency</span><b>${sos || "Look it up first"}</b></div></div>`, emergencyTip(s.cc));
}
function quizFor(id) { if (id.startsWith("city:")) return packFor(JSON.parse(id.slice(5))); return countryQuiz(id, world()); }
function quizIds() { const out = []; for (const s of T.stops) { const p = packFor(s); if (p) { const id = "city:" + JSON.stringify({ n: s.n, cc: s.cc }); if (!out.some(x => x.pid === p.id)) out.push({ id, pid: p.id, cc: s.cc, type: s.type, n: s.n }); } if (!out.some(x => x.id === s.cc) && countryQuiz(s.cc, world())) out.push({ id: s.cc, cc: s.cc, type: s.type, n: s.n }); } return out; }
const keyOf = id => id.startsWith("city:") ? packFor(JSON.parse(id.slice(5))).id : id;
function quizCard(d) { if (!d.stop || d.kind === "home") return ""; const p = packFor(d.stop), id = p ? "city:" + JSON.stringify({ n: d.stop.n, cc: d.stop.cc }) : d.stop.cc, q = quizFor(id); if (!q) return ""; const b = best(keyOf(id)); return card("Trivia", `<button class="go full" data-quiz="${esc(id)}">${esc(q.title)} quiz${b ? ` · best ${b.got}/${b.of}` : ""}</button>`); }
function bindDay(d) {
  const m = $("#main"); $("#addplan").onclick = () => quickForm("plans", newItem("plans", d.date, T));
  bindEdits(m);
  $$("[data-say]", m).forEach(b => b.onclick = async () => { b.classList.add("on"); const s = await playClip(`audio/${clipId(b.dataset.say, b.dataset.l)}.mp3`, b.dataset.say, b.dataset.l); setTimeout(() => b.classList.remove("on"), (s || .8) * 1000 + 120); });
  const again = () => { const y = scrollY; render(); scrollTo(0, y); };
  $$("#cats [data-cat]", m).forEach(b => b.onclick = () => { S.cat = b.dataset.cat; again(); }); $$("[data-lang]", m).forEach(b => b.onclick = () => { S.lang = b.dataset.lang; again(); });
  $$("[data-quiz]", m).forEach(b => b.onclick = () => openQuiz(b.dataset.quiz));
}
function bindEdits(m) { $$("[data-book]", m).forEach(b => b.onclick = () => { const v = b.dataset.book, i = v.indexOf(":"); toSide("book", v.slice(0, i), v.slice(i + 1)); }); $$("[data-edit]", m).forEach(b => b.onclick = () => { const k = b.dataset.edit, x = T[k].find(v => v.id === b.dataset.id); if (x) quickForm(k, structuredClone(x), x.id); }); }

/* ---- Trip ---- */
function renderTrip() {
  const first = days[0], left = first ? daysBetween(today(first.tz), first.date) : 0, places = new Set(T.stops.map(s => s.cc)).size;
  const line = d => { const e = Trips.dayEvents(T, d, S.who); return e.length ? e.map(x => (x.kind === "plan" ? x.plan.name : x.kind === "leg" ? { flight: "Flight", train: "Train", boat: "Boat", drive: "Drive" }[x.leg.by] : x.kind === "board" ? "On board" : "In port") + (x.at ? ` ${T12(x.at, x.tz)}` : "")).slice(0, 3).join(" · ") : lands(d); };
  const others = Trips.all().trips.filter(t => t.id !== T.id);
  $("#main").innerHTML = `<section class="band"><h1>${left > 0 ? `${left} day${left === 1 ? "" : "s"} to go` : esc(T.name || "My trip")}</h1><p>${days.length ? `${dateText(first.date)} to ${dateText(days[days.length - 1].date)}` : "No dates yet"}${places ? ` · ${places} countr${places === 1 ? "y" : "ies"}` : ""}</p>${ribbon(days)}<div class="wrap"><button class="go" id="edit">Edit trip</button><button class="go onm" id="cal">Add to calendar</button></div><p id="calmsg" role="status"></p></section>
    <ol class="list">${days.map(d => { const a = theme((d.from || d.to)?.cc), b = theme(d.to?.cc); return `<li><button class="row" data-open="${d.id}"><span class="dt" style="background:linear-gradient(100deg,${(a || b)?.m || "#444"} 50%,${b?.m || "#444"} 50%)">${dayText(d.date)}<b>${+d.date.slice(8)}</b></span><span class="tx"><b>${esc(title(d))}</b><span>${esc(line(d))}</span></span></button></li>`; }).join("")}</ol>
    <h2 class="sec">Trips</h2><ul class="list">${others.map(t => { const c = theme(t.stops[0]?.cc)?.m || "#444"; return `<li><button class="row" data-trip="${esc(t.id)}"><span class="dt" style="background:${c}">${t.start ? monthText(t.start) : ""}<b>${t.start ? +t.start.slice(8) : "?"}</b></span><span class="tx"><b>${esc(t.name || "Unfinished trip")}</b><span>${t.done ? esc(t.stops.map(s => s.n).join(", ")) : "Finish setting up"}</span></span></button></li>`; }).join("")}<li><button class="addrow" id="new">+ New trip</button></li></ul>`;
  $("#edit").onclick = () => { const m = sheet(`<h2>Edit trip</h2>${[["name", "Name"], ["people", "People"], ["home", "Home"], ["dates", "Dates"], ["stops", "Places"], ["legs", "Rides"], ["stays", "Hotels"], ["plans", "Plans"]].map(([k, l]) => `<button class="go quiet full" data-s="${k}">${l}</button>`).join("")}<button class="lnk bad" id="del">Delete this trip</button>`); $$("[data-s]", m).forEach(b => b.onclick = () => editStep(b.dataset.s)); twoTap($("#del", m), () => { Trips.remove(T.id); closeSheet(); T = Trips.current(); S.day = ""; if (!T) return showWelcome(); T.done ? openTrip(true) : showSetup(); }, "Tap again to delete"); };
  $("#cal").onclick = saveCal; $$("[data-open]").forEach(b => b.onclick = () => { S.day = b.dataset.open; S.tab = "today"; render(); scrollTo(0, 0); });
  $$("[data-trip]").forEach(b => b.onclick = () => { Trips.all().cur = b.dataset.trip; Trips.save(); T = Trips.current(); T.done ? openTrip(true) : showSetup(); });
  $("#new").onclick = () => { T = Trips.fresh(); showSetup(); };
}
async function saveCal() {
  const ev = Trips.calendar(T, S.who), say = t => { const e = $("#calmsg"); if (e) e.textContent = t; }; if (!ev.length) return say("Add a time to a ride or plan first.");
  const data = buildICS(T.name || "My trip", ev, new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")), filename = "trip.ics";
  try {
    if (window.claude?.use) { const dl = await window.claude.use("downloads"); if (!dl) return say("Calendar works once the app has its own link."); await dl.save({ filename, data }); return; }
    const file = new File([data], filename, { type: "text/calendar" }); if (navigator.canShare?.({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) { await navigator.share({ files: [file] }); return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } catch (e) { if (e?.name !== "AbortError" && e?.code !== "cancelled") say("That didn't save. Try again."); }
}

/* ---- Quiz ---- */
function openQuiz(id) { S.tab = "quiz"; S.quiz = id; render(); scrollTo(0, 0); }
function renderQuiz() {
  const ids = quizIds();
  if (S.quiz && quizFor(S.quiz)) { const q = quizFor(S.quiz), cc = S.quiz.startsWith("city:") ? JSON.parse(S.quiz.slice(5)).cc : S.quiz; paint(theme(cc)); $("#flag").innerHTML = flag(cc); $("#main").innerHTML = `<section class="band"><h1>${esc(q.title)}</h1></section><section class="card quiz" id="q"></section><p style="padding:0 16px;max-width:672px;margin:auto"><button class="go quiet full" id="qback">All quizzes</button></p>`; $("#qback").onclick = () => { S.quiz = null; render(); }; runQuiz($("#q"), keyOf(S.quiz), q); return; }
  let got = 0, of = 0; const rows = ids.map(x => { const q = quizFor(x.id), b = best(keyOf(x.id)); of += q.qs.length; got += Math.min(b?.got || 0, q.qs.length); return `<button class="card qcard" data-quiz="${esc(x.id)}" style="${vars(theme(x.cc))}"><span class="mini">${scene(x.pid ? x.type : "flight", x.n + x.id)}</span><span class="in"><b>${esc(q.title)}</b><span>${b ? `${b.got}/${b.of}` : "Play"}</span></span></button>`; });
  $("#main").innerHTML = `<section class="band"><h1>Trivia</h1><p class="score">${got}<small>/${of}</small></p></section><div class="grid wide">${rows.join("") || `<p class="sub">Add a place and its quiz shows up here.</p>`}</div>`;
  $$("[data-quiz]").forEach(b => b.onclick = () => openQuiz(b.dataset.quiz));
}

/* ---- Help ---- */
function renderHelp() {
  const help = [["TravelER", "Plans, bookings and every day of your trip, in one place."], ["Two sides", "Book finds flights and rooms. Trip runs your days. What you add in one shows in the other."], ["Real prices", "The buttons open that travel site with your route, dates and people filled in. You book and pay there, not here."], ["After you book", "Tap Add what I booked. It goes on the right day, with countdowns and calendar alerts."], ["Sample prices", "Only in the sample trip. The airlines, hotels and prices there are made up."], ["Airports", "The closest ones are picked for you. Change them on the card."], ["Tonight", "Rooms for tonight, near where you are in the trip or near home."], ["Colors", "Each day wears the colors of the country you're in. Travel days show both."], ["Days", "Swipe the picture, use the arrows, or tap a date."], ["Big clock", "Counts down to your next ride, plan or ship time. All times are local to that place."], ["Change anything", "Tap Edit beside a plan, or Days, then Edit trip."], ["Whose day", "Tap the name at the top to see one person's plans."], ["Your pictures", "Days, Edit trip, Places. Pick a place and add a picture."], ["Phrases", "Spanish, French and Italian have recorded phrases. Other languages open Google Translate."], ["Trivia", "Country questions come from public country data. A few cities have their own quiz."], ["Emergency", "Shown only where an official source confirmed it. Otherwise, save the local one before you go."], ["Saved here", "Your trip stays on this phone or computer only. There's no account."]];
  $("#main").innerHTML = `<section class="band"><h1>Help</h1></section><div class="grid wide">${help.map(([h, p]) => card(h, `<p>${p}</p>`)).join("")}</div><p class="foot">Made with love by Barrington Music</p>`;
}
let clockTimer;
function tick() { const go = () => $$("[data-tz]").forEach(e => { e.textContent = clock(Date.now(), e.dataset.tz); }); go(); clockTimer = setInterval(go, 10000); }

hot?.ready ? hot.ready(boot) : boot(hot?.data);
