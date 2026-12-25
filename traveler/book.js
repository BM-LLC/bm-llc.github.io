// The Book side: a card for each ride and each stay the trip still needs. The setup guide shows the same cards,
// so whatever gets added in either place lands in the itinerary. Real prices open on the travel sites, already filled in.
import { $, $$, esc, tip, twoTap } from "./bricks/ui.js";
import { vars } from "./bricks/paint.js";
import { country, airportsFor, airportName, bigAirports, airKm, airReadyNow, loadAir } from "./bricks/places.js";
import { hops, stays, party, uid } from "./bricks/trips.js";
import { skyscanner, kiwi, rome2rio, booking, hoteltonight } from "./bricks/search.js";
import { zoned, wall, today, plusDays, daysBetween, dayText, dateText } from "./bricks/zone.js";
import { clock } from "./bricks/time.js";
import { lastMinutePage } from "./packs/lastminute.js";
import { airlines, hotels, extras, samplesIn } from "./packs/invented.js";

export const BY = { flight: "Flight", train: "Train", boat: "Boat", drive: "Drive" };
const land = p => ({ ...p, land: country(p.cc)?.n || "" }), key = p => `${p.n}|${p.cc}`;
const theme = p => country(p?.cc)?.t || null, day = d => `${dayText(d)} ${dateText(d)}`;
const past = (d, tz) => d < today(tz || "UTC"), samplesOn = T => samplesIn === "all" || (samplesIn === "sample" && T.sample);
const rng = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const out = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h10v10M19 5 6 18"/></svg>';
const go = (href, label, id, main) => `<a class="go site${main ? " main" : ""}" href="${esc(href)}" target="_blank" rel="noopener" data-went="${esc(id)}">${label}${out}</a>`;
const money = n => "$" + Math.round(n).toLocaleString("en-US");

export const openHops = T => hops(T).filter(h => !h.leg), openStays = T => stays(T).filter(s => !s.stay);
export function counts(T) { const h = hops(T), s = stays(T); return { rides: h.length, ridesDone: h.filter(x => x.leg && !x.leg.demo).length, stays: s.length, staysDone: s.filter(x => x.stay && !x.demo).length }; }
export const firstOpen = (T, kind) => (kind === "stays" ? openStays(T).find(s => !past(s.from, s.tz)) : openHops(T).find(h => !past(h.date, h.a.tz)))?.id || "";
export const landOf = (T, id) => T.stops.find(s => s.id === id)?.cc || hops(T).find(h => h.id === id)?.b.cc || "";

/* ---- how many people and rooms: every search link uses these ---- */
export const partyRow = (T, rooms) => { const p = party(T), one = (k, label, n) => `<div class="stepper"><span>${label}</span><button type="button" data-step="${k}:-1" aria-label="Fewer ${label.toLowerCase()}"${n <= 1 ? " disabled" : ""}>−</button><b>${n}</b><button type="button" data-step="${k}:1" aria-label="More ${label.toLowerCase()}"${n >= 8 ? " disabled" : ""}>+</button></div>`; return `<div class="party">${one("adults", "Adults", p.adults)}${rooms ? one("rooms", "Rooms", p.rooms) : ""}</div>`; };
export const kidsTip = () => tip("Used in every search. Bringing kids? Add them and their ages on the site you pick.");

const status = (done, demo, isPast, word) => done ? (demo ? `<em class="st demo">Sample</em>` : `<em class="st ok">${word || "Booked"}</em>`) : isPast ? `<em class="st">Past</em>` : `<em class="st">Open</em>`;
function shell(id, open, place, date, h, sub, st, body) {
  return `<section class="find${open ? " open" : ""}" style="${vars(theme(place))}"><button class="fh" type="button" data-open="${esc(id)}" aria-expanded="${open}"><span class="dt" style="background:${theme(place)?.m || "#444"}">${dayText(date)}<b>${+date.slice(8)}</b></span><span class="tx"><b>${esc(h)}</b><span>${sub}</span></span>${st}</button>${open ? `<div class="fb">${body}</div>` : ""}</section>`;
}
const added = (id, kind, demo, text, when) => `<p class="got">${esc(text)}${when ? `<span>${esc(when)}</span>` : ""}</p>${demo ? `<p class="sub">A sample, not a real booking.</p>` : ""}<div class="wrap">${demo ? `<button type="button" class="go main" data-real="${kind}:${esc(id)}">Add what I booked</button>` : `<button type="button" class="go quiet" data-edit="${kind}:${esc(id)}">Edit</button>`}<button type="button" class="lnk bad" data-drop="${kind}:${esc(id)}">Remove</button></div>`;

/* ---- rides ---- */
const pickAir = (T, p) => T.air?.[key(p)] || airportsFor(p)[0] || "";
function airSelect(T, p, label) { // the nearest airports, then the country's big ones, then any code typed in
  const list = airportsFor(p), cur = pickAir(T, p), more = bigAirports(p.cc).filter(c => !list.includes(c)), known = list.includes(cur) || more.includes(cur);
  if (T.airType === key(p) || (!list.length && !more.length)) return `<label class="f">${label}<input class="in" data-air="${esc(key(p))}" maxlength="3" placeholder="Airport code" value="${esc(cur)}" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>`;
  const opt = c => `<option value="${c}"${c === cur ? " selected" : ""}>${c} ${esc(airportName(c))}</option>`;
  return `<label class="f">${label}<select class="in" data-air="${esc(key(p))}">${cur ? "" : `<option value="" selected>Pick an airport</option>`}${cur && !known ? opt(cur) : ""}${list.map(opt).join("")}${more.length ? `<optgroup label="More in ${esc(country(p.cc)?.n)}">${more.map(opt).join("")}</optgroup>` : ""}<option value="?">Type a code</option></select></label>`;
}
export function hopCard(T, h, open, went) {
  const l = h.leg, id = h.id, n = party(T).adults;
  if (l) { const when = [l.dep && clock(zoned(l.date, l.dep, l.a.tz), l.a.tz), l.arr && clock(zoned(l.date2 || l.date, l.arr, l.b.tz), l.b.tz)].filter(Boolean).join(" to "); return shell(id, open, l.b, l.date, `${l.a.n} to ${l.b.n}`, `${BY[l.by]} · ${day(l.date)}`, status(true, l.demo, false, l.by === "drive" && "Set"), added(id, "legs", l.demo, l.no || BY[l.by], when && `${when}, local times`)); }
  const gone = past(h.date, h.a.tz), sub = `${day(h.date)}${h.back ? `, back ${day(h.back)}` : ""}`; let body = "";
  if (!gone && open) {
    const from = pickAir(T, h.a), to = pickAir(T, h.b), ok = /^[A-Z]{3}$/.test(from) && /^[A-Z]{3}$/.test(to), km = airKm(from, to), near = ok && (from === to || (km && km < 250)), s = { from, to, date: h.date, back: h.back, people: n };
    const fly = !ok || from === to ? "" : go(skyscanner(s), "Skyscanner", id, !near) + go(kiwi(s), "Kiwi.com", id, !near), land_ = h.a.cc && h.b.cc ? go(rome2rio(land(h.a), land(h.b)), "Train, bus, boat", id, near) : "";
    body = `${airReadyNow() ? `<div class="two">${airSelect(T, h.a, "From")}${airSelect(T, h.b, "To")}</div>` : `<p class="sub">Finding airports…</p>`}<h3>See real prices on${tip("Opens the travel site with your route, dates and adults filled in. You book and pay there. Train, bus, boat opens Rome2Rio.")}</h3><div class="sites">${near ? land_ + fly : fly + land_}</div>`;
  }
  body += `<button type="button" class="go full${went ? " main" : ""}" data-add="legs:${esc(id)}">Add what I booked</button>`;
  if (!gone && open && samplesOn(T)) body += sampleRides(T, h);
  return shell(id, open, h.b, h.date, `${h.a.n} to ${h.b.n}`, sub, status(false, false, gone), body);
}
function rideSamples(T, h) { // three invented flights whose length fits the real distance
  const from = pickAir(T, h.a), to = pickAir(T, h.b), km = airKm(from, to); if (!km || km < 150) return [];
  const r = rng(h.id + from + to), used = new Set(), list = [0, 1, 2].map(i => {
    let n; do n = r() * airlines.length | 0; while (used.has(n)); used.add(n);
    const stops = km > 6500 ? (i ? 1 : 0) : i === 2 ? 1 : 0, trip = (a, b, d) => { const dep = `${String(7 + (r() * 13 | 0)).padStart(2, "0")}:${["00", "15", "30", "45"][r() * 4 | 0]}`, at = zoned(d, dep, a.tz), mins = Math.round((km / 820 + .7 + stops * (1.4 + r())) * 12) * 5, w = wall(at + mins * 60000, b.tz); return { date: d, dep, date2: w.date, arr: w.time, mins }; };
    return { air: airlines[n], stops, out: trip(h.a, h.b, h.date), back: h.back ? trip(h.b, h.a, h.back) : null, each: (48 + km * (.055 + r() * .04)) * (stops ? .82 : 1) * (h.back ? 1.8 : 1) };
  });
  return list.sort((a, b) => a.each - b.each);
}
const t12 = (d, t, tz) => clock(zoned(d, t, tz), tz), hm = m => `${m / 60 | 0}h ${m % 60}m`;
const sampleHead = `<h3 class="sh"><em class="tag">Sample prices</em>${tip("Made up, to show how live prices would look here. The companies aren't real. Tap one to see it land in your trip.")}</h3>`;
function sampleRides(T, h) {
  const n = party(T).adults, list = rideSamples(T, h); if (!list.length) return "";
  return `${sampleHead}<div class="deals">${list.map((x, i) => `<button type="button" class="deal" data-pick="legs:${esc(h.id)}:${i}"><span class="tx"><b>${esc(x.air)}</b><span>${t12(x.out.date, x.out.dep, h.a.tz)} to ${t12(x.out.date2, x.out.arr, h.b.tz)}${x.out.date2 > x.out.date ? " +" + daysBetween(x.out.date, x.out.date2) : ""}</span><span>${hm(x.out.mins)} · ${x.stops ? "1 stop" : "Nonstop"}</span></span><span class="cost"><b>${money(x.each)}</b><span>each</span>${n > 1 ? `<span>${money(Math.round(x.each) * n)} for ${n}</span>` : ""}</span></button>`).join("")}</div>`;
}

/* ---- stays ---- */
export function stayCard(T, s, open, went) {
  const nights = daysBetween(s.from, s.to), sub = `${dateText(s.from)} to ${dateText(s.to)} · ${nights} night${nights > 1 ? "s" : ""}`;
  if (s.stay) return shell(s.id, open, s, s.from, s.n, sub, status(true, s.demo), added(s.id, "stays", s.demo, s.stay, ""));
  const gone = past(s.to, s.tz), p = party(T), from = past(s.from, s.tz) ? today(s.tz) : s.from, page = lastMinutePage(s); let body = "";
  if (!gone && open) body = `<h3>See real prices on${tip("Opens the travel site with your place, dates, adults and rooms filled in. You book and pay there. HotelTonight opens on your first night, so set your last night there.")}</h3><div class="sites">${go(booking({ place: land(s), from, to: s.to, people: p.adults, rooms: p.rooms }), "Booking.com", s.id, true)}${page ? go(hoteltonight(page, from), "HotelTonight", s.id, true) : ""}</div>`;
  body += `<button type="button" class="go full${went ? " main" : ""}" data-add="stays:${esc(s.id)}">Add what I booked</button>`;
  if (!gone && open && samplesOn(T)) body += sampleRooms(T, s, nights);
  return shell(s.id, open, s, s.from, s.n, sub, status(false, false, gone), body);
}
const roomSamples = s => { const r = rng(s.id + s.n + s.from), used = new Set(); return [0, 1, 2].map(() => { let n; do n = r() * hotels.length | 0; while (used.has(n)); used.add(n); return { name: hotels[n], extra: extras[r() * extras.length | 0], night: 68 + r() * 190 }; }).sort((a, b) => a.night - b.night); };
function sampleRooms(T, s, nights) { const { rooms } = party(T); return `${sampleHead}<div class="deals">${roomSamples(s).map((x, i) => `<button type="button" class="deal" data-pick="stays:${esc(s.id)}:${i}"><span class="tx"><b>${esc(x.name)}</b><span>${esc(x.extra)}</span></span><span class="cost"><b>${money(x.night)}</b><span>a night</span><span>${money(Math.round(x.night) * nights * rooms)} total</span></span></button>`).join("")}</div>`; }

/* ---- lists, shared by the Book side and the guide ---- */
export const hopList = (T, V) => hops(T).map(h => hopCard(T, h, V.open === h.id, V.went?.[h.id])).join("");
export const stayList = (T, V) => stays(T).map(s => stayCard(T, s, V.open === s.id, V.went?.[s.id])).join("");
// V = { open, went }; host = { redraw(), save(), form(kind, value, id) }
export function bindFind(root, T, V, host) {
  const hop = id => hops(T).find(h => h.id === id), stop = id => T.stops.find(s => s.id === id), split = s => { const i = s.indexOf(":"); return [s.slice(0, i), s.slice(i + 1)]; };
  if (!airReadyNow()) loadAir().then(() => { if (root.isConnected && airReadyNow()) host.redraw(); });
  $$("[data-open]", root).forEach(b => b.onclick = () => { V.open = V.open === b.dataset.open ? "" : b.dataset.open; host.redraw(b.dataset.open); });
  $$("[data-step]", root).forEach(b => b.onclick = () => { const [k, n] = b.dataset.step.split(":"), p = party(T); T.party = { ...T.party, [k]: Math.max(1, Math.min(8, p[k] + +n)) }; host.save(); host.redraw(); });
  $$("[data-air]", root).forEach(e => { const set = v => { (T.air ||= {})[e.dataset.air] = v; delete T.airType; host.save(); host.redraw(); };
    if (e.tagName === "SELECT") e.onchange = () => { if (e.value === "?") { T.airType = e.dataset.air; host.redraw(); $(`input[data-air]`, document)?.select(); } else set(e.value); };
    else e.onchange = () => { const v = e.value.trim().toUpperCase(); if (/^[A-Z]{3}$/.test(v)) set(v); else if (!v) { if (T.air) delete T.air[e.dataset.air]; delete T.airType; host.save(); host.redraw(); } else { e.value = v; e.setCustomValidity("Three letters, like BOS"); e.reportValidity(); } }; });
  $$("[data-went]", root).forEach(a => a.addEventListener("click", () => { (V.went ||= {})[a.dataset.went] = true; setTimeout(() => host.redraw(), 600); }));
  const legForm = (id, old) => { const h = hop(id), l = h.leg; host.form("legs", l ? { ...structuredClone(l), demo: false, ...(old ? {} : { no: "", dep: "", arr: "" }) } : { by: "flight", a: strip(h.a), b: strip(h.b), date: h.date, dep: "", date2: h.date, arr: "", no: "", who: [] }, l ? l.id : null); };
  const stayForm = (id, old) => { const s = stop(id); host.form("stays", { n: s.n, cc: s.cc, stay: old || !s.demo ? s.stay : "", note: s.note, demo: false }, id); };
  $$("[data-add],[data-edit],[data-real]", root).forEach(b => b.onclick = () => { const [k, id] = split(b.dataset.add || b.dataset.edit || b.dataset.real); k === "legs" ? legForm(id, !!b.dataset.edit) : stayForm(id, !!b.dataset.edit); });
  $$("[data-drop]", root).forEach(b => twoTap(b, () => { const [k, id] = split(b.dataset.drop); if (k === "legs") T.legs = T.legs.filter(l => l.id !== id); else { const s = stop(id); s.stay = ""; delete s.demo; } V.open = ""; host.save(); host.redraw(); }, "Tap again to remove"));
  $$("[data-pick]", root).forEach(b => b.onclick = () => {
    const [k, rest] = split(b.dataset.pick), j = rest.lastIndexOf(":"), id = rest.slice(0, j), i = +rest.slice(j + 1);
    if (k === "legs") { const h = hop(id), x = rideSamples(T, h)[i], leg = (a, b, t) => ({ id: uid(), by: "flight", a: strip(a), b: strip(b), date: t.date, dep: t.dep, date2: t.date2, arr: t.arr, no: x.air, who: [], demo: true }); T.legs.push(leg(h.a, h.b, x.out)); if (x.back) T.legs.push(leg(h.b, h.a, x.back)); V.open = T.legs[T.legs.length - (x.back ? 2 : 1)].id; }
    else { const s = stop(id); s.stay = roomSamples(s)[i].name; s.demo = true; V.open = s.id; }
    host.save(); host.redraw();
  });
}
const strip = p => ({ n: p.n, cc: p.cc, tz: p.tz, st: p.st || "" });

/* ---- tonight ---- */
export function tonight(T, V) { // a room for tonight, near where you are in the trip or near home
  const spots = [...stays(T), ...T.stops, T.home?.cc ? T.home : null].filter(Boolean).filter((p, i, a) => a.findIndex(q => key(q) === key(p)) === i), now = T.stops.find(s => s.from <= today(s.tz) && today(s.tz) < s.to) || (T.home?.cc ? T.home : null) || spots[0];
  const p = spots.find(x => key(x) === V.near) || now; if (!p) return { html: `<p class="sub">Add home or a place first.</p>`, place: null };
  const d = today(p.tz), n = party(T), page = lastMinutePage(p);
  return { place: p, html: `<section class="card">${spots.length > 1 ? `<label class="f">Where<select class="in" id="near">${spots.map(x => `<option value="${esc(key(x))}"${x === p ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</select></label>` : `<h2>${esc(p.n)}</h2>`}<div class="sites">${go(hoteltonight(page, d), page ? "HotelTonight" : "HotelTonight near me", "tonight", true)}${go(booking({ place: land(p), from: d, to: plusDays(d, 1), people: n.adults, rooms: n.rooms }), "Booking.com", "tonight", true)}</div></section>` };
}
