// Calendar brick: build an .ics file (works in Node and the browser).
// events: [{ id, title, start, end, where, notes, alarms: [minutesBefore] }]
const z = d => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = s => String(s || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
function fold(line) {
  const out = []; let l = line;
  while (l.length > 74) { out.push(l.slice(0, 74)); l = " " + l.slice(74); }
  out.push(l); return out.join("\r\n");
}
export function buildICS(name, events, stamp = "20261222T000000Z") {
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Barrington Music//Trip Bricks//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${esc(name)}`];
  for (const e of events) {
    L.push("BEGIN:VEVENT", `UID:${e.id}@trip-bricks`, `DTSTAMP:${stamp}`, `DTSTART:${z(e.start)}`, `DTEND:${z(e.end || e.start)}`, `SUMMARY:${esc(e.title)}`);
    if (e.where) L.push(`LOCATION:${esc(e.where)}`);
    if (e.notes) L.push(`DESCRIPTION:${esc(e.notes)}`);
    for (const m of e.alarms || []) L.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.title)}`, `TRIGGER:-PT${m}M`, "END:VALARM");
    L.push("END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return L.map(fold).join("\r\n") + "\r\n";
}
