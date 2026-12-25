// Countdown brick: ticks every second, calls render with the time left.
// Usage: const stop = countdown(target, ({ms, d, h, m, s, done}) => {...});
import { parts } from "./time.js";
const timers = new Set();
export function countdown(target, render) {
  const t = new Date(target).getTime();
  const tick = () => { const ms = t - Date.now(); render({ ms, done: ms <= 0, ...parts(ms) }); };
  tick();
  const id = setInterval(tick, 1000);
  timers.add(id);
  return () => { clearInterval(id); timers.delete(id); };
}
export function stopAll() { timers.forEach(clearInterval); timers.clear(); }
// Big clock text, e.g. "2d 04:12:09" or "04:12:09"
export function bigText({ d, h, m, s, done }) {
  if (done) return "0:00:00";
  const pad = n => String(n).padStart(2, "0");
  return (d ? `${d}d ` : "") + `${d ? pad(h) : h}:${pad(m)}:${pad(s)}`;
}
