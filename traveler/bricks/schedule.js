// Schedule brick: busy blocks per person -> windows when everyone is free.
// span: {start, end}; busy: [{start, end}, ...] from all people together.
export function freeWindows(span, busy, minMinutes = 30) {
  const s0 = new Date(span.start).getTime(), e0 = new Date(span.end).getTime();
  const blocks = busy.map(b => [new Date(b.start).getTime(), new Date(b.end).getTime()])
    .filter(([a, b]) => b > s0 && a < e0).sort((x, y) => x[0] - y[0]);
  const out = []; let cur = s0;
  for (const [a, b] of blocks) {
    if (a > cur) out.push([cur, a]);
    cur = Math.max(cur, b);
  }
  if (cur < e0) out.push([cur, e0]);
  return out.filter(([a, b]) => (b - a) / 60000 >= minMinutes).map(([a, b]) => ({ start: new Date(a), end: new Date(b) }));
}
// Lay blocks on a 0-100% track for a simple timeline bar.
export function track(span, block) {
  const s = new Date(span.start).getTime(), e = new Date(span.end).getTime(), w = e - s;
  const a = Math.max(s, new Date(block.start).getTime()), b = Math.min(e, new Date(block.end).getTime());
  return { left: ((a - s) / w) * 100, width: Math.max(0, ((b - a) / w) * 100) };
}
