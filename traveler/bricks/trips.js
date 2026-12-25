// Trips brick: saves trips on this device and turns one into a list of days.
import { zoned, plusDays, daysBetween, isDate } from "./zone.js";
const KEY = "travel.trips.v1";
let db = { v: 1, trips: [], cur: null, who: {} };
export function load(fallback) { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v === 1 && Array.isArray(d.trips)) db = d; else if (fallback?.v === 1) db = fallback; } catch { if (fallback?.v === 1) db = fallback; } return db; }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch { return false; } }
export const all = () => db;
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const current = () => db.trips.find(t => t.id === db.cur) || null;
export function fresh() { const t = { id: uid(), done: false, step: 0, name: "", people: [], home: null, start: "", end: "", stops: [], legs: [], plans: [] }; db.trips.push(t); db.cur = t.id; save(); return t; }
export function put(t) { const i = db.trips.findIndex(x => x.id === t.id); if (i < 0) db.trips.push(t); else db.trips[i] = t; db.cur = t.id; return save(); }
export function remove(id) { db.trips = db.trips.filter(t => t.id !== id); if (db.cur === id) db.cur = db.trips[0]?.id || null; save(); }

const bySpot = (a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to);
export const sortStops = t => t.stops.sort(bySpot);
export const same = (a, b) => !!a && !!b && a.cc === b.cc && a.n.trim().toLowerCase() === b.n.trim().toLowerCase();
// Trip dates always cover every stop, leg and plan that has a date.
export function fitDates(t) {
  const ds = [t.start, t.end, ...t.stops.flatMap(s => [s.from, s.to]), ...t.legs.flatMap(l => [l.date, l.date2])].filter(isDate).sort();
  if (ds.length) { t.start = ds[0]; t.end = ds[ds.length - 1]; }
}
export function buildDays(t) {
  const stops = [...t.stops].filter(s => isDate(s.from) && isDate(s.to)).sort(bySpot), home = t.home?.cc ? t.home : null, out = [];
  if (!isDate(t.start) || !isDate(t.end) || t.end < t.start) return out;
  const n = Math.min(daysBetween(t.start, t.end) + 1, 200), first = stops[0], last = stops.reduce((m, s) => (!m || s.to >= m.to ? s : m), null);
  for (let i = 0; i < n; i++) {
    const d = plusDays(t.start, i), cov = stops.filter(s => s.from <= d && d <= s.to), legs = t.legs.filter(l => l.date === d);
    let from = null, to = null, kind = "stay";
    if (cov.length) {
      to = cov[cov.length - 1]; if (cov.length > 1 && !same(cov[0], to)) from = cov[0];
      if (!from && home && legs.some(l => same(l.a, home) && !same(l.b, home)) && to === first) from = home;
      if (home && to === last && d === last.to && legs.some(l => same(l.b, home) && !same(l.a, home))) { from = to; to = home; kind = "home"; }
    } else {
      const prev = stops.filter(s => s.to < d).pop(), next = stops.find(s => s.from > d);
      from = prev || home; to = next || home || prev;
      kind = prev?.type === "port" && next?.type === "port" ? "sea" : !next && prev ? "home" : "travel";
      if (!to) to = null; if (same(from, to)) from = null;
    }
    out.push({ id: d, date: d, n: i + 1, of: n, kind, from, to, cov, stop: cov[cov.length - 1] || null, tz: (kind === "stay" ? to : from || to)?.tz || home?.tz || Intl.DateTimeFormat().resolvedOptions().timeZone });
  }
  return out;
}
// Every ride the trip needs, in order: the ones already added, then the gaps (home to first stop, stop to stop, last stop to home).
export function gaps(t) {
  const s = sortStops(t).filter(x => isDate(x.from) && isDate(x.to)), out = [], h = t.home?.cc ? t.home : null, have = (a, b) => t.legs.some(l => same(l.a, a) && same(l.b, b)); if (!s.length) return out;
  const add = (a, b, date) => { if (a && b && !same(a, b) && !have(a, b)) out.push({ id: `g:${a.n}>${b.n}>${date}`, a, b, date, leg: null }); };
  add(h, s[0], isDate(t.start) && t.start < s[0].from ? t.start : s[0].from);
  for (let i = 1; i < s.length; i++) if (!(s[i - 1].type === "port" && s[i].type === "port")) add(s[i - 1], s[i], s[i - 1].to);
  add(s[s.length - 1], h, s[s.length - 1].to); return out;
}
export function hops(t) { // a way out and the same way back that are both still open travel together as one round trip
  const open = gaps(t), h = t.home, out = open.find(g => same(g.a, h)), back = open.find(g => same(g.b, h) && out && same(g.a, out.b) && g.date > out.date);
  const list = [...t.legs.map(l => ({ id: l.id, a: l.a, b: l.b, date: l.date, leg: l })), ...open.map(g => g === out && back ? { ...g, back: back.date } : g).filter(g => g !== back)];
  return list.sort((x, y) => (x.date + (x.leg?.dep || "")).localeCompare(y.date + (y.leg?.dep || "")));
}
export const stays = t => sortStops(t).filter(s => s.type !== "port" && isDate(s.from) && isDate(s.to) && s.to > s.from); // places with a night in them
export const party = t => { const adults = t.party?.adults || Math.max(1, t.people.length); return { adults, rooms: t.party?.rooms || Math.ceil(adults / 2) }; };
const mine = (x, who) => !who || !x.who?.length || x.who.includes(who);
export function dayEvents(t, day, who) {
  const ev = [];
  for (const l of t.legs) if (l.date === day.date && mine(l, who)) { const at = l.dep ? zoned(l.date, l.dep, l.a.tz) : null; ev.push({ kind: "leg", leg: l, at, tz: l.a.tz, end: l.arr ? zoned(l.date2 || l.date, l.arr, l.b.tz) : null }); }
  for (const p of t.plans) if (p.date === day.date && mine(p, who)) { const s = t.stops.find(x => x.id === p.stop), tz = s?.tz || day.tz, at = p.time ? zoned(p.date, p.time, tz) : null; ev.push({ kind: "plan", plan: p, at, tz, end: at && p.mins ? at + p.mins * 60000 : null }); }
  for (const s of day.cov) if (s.type === "port") { if (s.arr && s.from === day.date) ev.push({ kind: "arrive", stop: s, tz: s.tz, at: zoned(s.from, s.arr, s.tz) }); if (s.board && s.to === day.date) ev.push({ kind: "board", stop: s, tz: s.tz, at: zoned(s.to, s.board, s.tz) }); }
  return ev.sort((a, b) => (a.at ?? 9e15) - (b.at ?? 9e15));
}
export function calendar(t, who) {
  const out = [], where = s => s ? s.n : "";
  for (const d of buildDays(t)) for (const e of dayEvents(t, d, who)) {
    if (!e.at || e.leg?.demo) continue; const id = `${t.id}-${d.date}-${e.kind}-${(e.leg || e.plan || e.stop).id}`;
    if (e.kind === "leg") out.push({ id, title: `${e.leg.a.n} to ${e.leg.b.n}`, start: e.at, end: e.end > e.at ? e.end : e.at + 36e5, notes: e.leg.no, alarms: [180, 60] });
    if (e.kind === "plan") out.push({ id, title: e.plan.name, start: e.at, end: e.end || e.at + 36e5, where: where(t.stops.find(s => s.id === e.plan.stop)), notes: e.plan.note, alarms: [60, 15] });
    if (e.kind === "board") out.push({ id, title: "Back on board", start: e.at, end: e.at + 9e5, where: where(e.stop), alarms: [120, 60] });
  }
  return out;
}
