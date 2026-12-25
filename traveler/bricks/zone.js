// Zone brick: turn a date and a wall-clock time in some city into a real moment, and do plain-date math.
// zoned("2027-05-09", "14:30", "Europe/Lisbon") -> ms
const F = {};
const fmt = tz => (F[tz] ||= new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }));
export function offset(ms, tz) { // zone offset in ms at that moment
  const p = {}; for (const x of fmt(tz).formatToParts(new Date(ms))) p[x.type] = +x.value;
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}
export function zoned(date, time, tz) {
  const [y, m, d] = date.split("-").map(Number), [h, mi] = (time || "00:00").split(":").map(Number);
  const wall = Date.UTC(y, m - 1, d, h, mi);
  let t = wall - offset(wall, tz); t = wall - offset(t, tz); return t; // second pass settles clock-change days
}
export const today = tz => { const p = {}; for (const x of fmt(tz).formatToParts(new Date())) p[x.type] = x.value; return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`; };
export const nowTime = tz => { const p = {}; for (const x of fmt(tz).formatToParts(new Date())) p[x.type] = x.value; return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`; };
const utc = d => { const [y, m, x] = d.split("-").map(Number); return Date.UTC(y, m - 1, x); };
export const plusDays = (d, n) => new Date(utc(d) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
const D = o => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o });
const dow = D({ weekday: "short" }), md = D({ month: "short", day: "numeric" }), mon = D({ month: "short" });
export const dayText = d => dow.format(utc(d)), dateText = d => md.format(utc(d)), monthText = d => mon.format(utc(d));
export const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || "") && !Number.isNaN(utc(s));
export const wall = (ms, tz) => { const p = {}; for (const x of fmt(tz).formatToParts(new Date(ms))) p[x.type] = String(x.value).padStart(2, "0"); return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` }; }; // a real moment as that city's date and clock
