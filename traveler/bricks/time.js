// Time brick: format times in any zone and break a gap into parts.
const fmtCache = {};
function fmt(tz, opts) {
  const k = tz + JSON.stringify(opts);
  return (fmtCache[k] ||= new Intl.DateTimeFormat("en-US", { timeZone: tz, ...opts }));
}
export const clock = (d, tz) => fmt(tz, { hour: "numeric", minute: "2-digit" }).format(new Date(d));
export const dayName = (d, tz) => fmt(tz, { weekday: "short" }).format(new Date(d));
export const dateShort = (d, tz) => fmt(tz, { month: "short", day: "numeric" }).format(new Date(d));
export const ymd = (d, tz) => {
  const p = Object.fromEntries(fmt(tz, { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(d)).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
export const addMin = (d, m) => new Date(new Date(d).getTime() + m * 60000);
export function parts(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}
export function gapText(ms) {
  const p = parts(ms);
  if (p.d) return `${p.d}d ${p.h}h`;
  if (p.h) return `${p.h}h ${p.m}m`;
  return `${p.m}m`;
}
