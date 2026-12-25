// Places brick: country facts, city lookup and nearest airports, from data/world.json, data/cities.json and data/air.json.
let W = {}, C = { zones: [], list: [] }, keys = [], A = { names: {}, list: [] };
const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").trim();
export async function loadWorld() { W = await (await fetch("data/world.json")).json(); }
let citiesReady, airReady;
export const loadCities = () => (citiesReady ||= fetch("data/cities.json").then(r => r.json()).then(d => { C = d; keys = d.list.map(x => norm(x[0])); }).catch(() => { citiesReady = null; }));
export const loadAir = () => (airReady ||= Promise.all([loadCities(), fetch("data/air.json").then(r => r.json())]).then(([, d]) => { A = d; }).catch(() => { airReady = null; }));
export function airportsFor(p) { const k = norm(p.n); let hit = -1; for (let i = 0; i < keys.length; i++) if (keys[i] === k && C.list[i][1] === p.cc) { if (hit < 0) hit = i; if (!p.st || (C.list[i][3] || "") === p.st) { hit = i; break; } } return hit < 0 || !A.list[hit] ? [] : A.list[hit].split(" "); }
export const airportName = c => A.names[c]?.[0] || "";
export const bigAirports = cc => Object.keys(A.names).filter(c => A.names[c][3] === cc).sort((a, b) => airportName(a).localeCompare(airportName(b))); // every large airport in a country
export const airReadyNow = () => A.list.length > 0;
export function airKm(a, b) { const x = A.names[a], y = A.names[b]; if (!x || !y) return 0; const r = Math.PI / 180, h = Math.sin((y[1] - x[1]) * r / 2) ** 2 + Math.cos(x[1] * r) * Math.cos(y[1] * r) * Math.sin((y[2] - x[2]) * r / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h))); }
export const country = cc => W[cc];
export const world = () => W;
export const countries = () => Object.entries(W).map(([c, v]) => [c, v.n]).sort((a, b) => a[1].localeCompare(b[1]));
const row = i => { const [n, cc, z, st] = C.list[i]; return { n, cc, tz: C.zones[z], st: st || "" }; };
export function findCities(q, max = 5) { // names that start with the words typed, then a word inside; list is already biggest first
  const [name, rest] = String(q).split(",").map(norm); if (!name || name.length < 2) return [];
  const ok = i => !rest || norm(W[C.list[i][1]]?.n).startsWith(rest) || norm(C.list[i][3]).startsWith(rest);
  const a = [], b = [];
  for (let i = 0; i < keys.length && a.length < max; i++) if (keys[i].startsWith(name) && ok(i)) a.push(i); else if (b.length < max && keys[i].includes(" " + name) && ok(i)) b.push(i);
  a.sort((x, y) => (keys[y] === name) - (keys[x] === name));
  return [...a, ...b].slice(0, max).map(row);
}
export const exactCity = (n, cc) => { const k = norm(n); for (let i = 0; i < keys.length; i++) if (keys[i] === k && (!cc || C.list[i][1] === cc)) return row(i); return null; };
export const zoneName = z => z.split("/").pop().replace(/_/g, " ");
