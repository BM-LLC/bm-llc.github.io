// Bubble brick: a chat-style bubble that rotates lines on its own.
// Tap or swipe for the next one; fades between lines; stops when removed.
// Usage: bubble(el, lines, { every: 9000 })
let live = null;
export function bubble(el, lines, { every = 9000 } = {}) {
  stopBubble();
  if (!el || !lines.length) return;
  const txt = el.querySelector("[data-line]") || el;
  let i = 0, fading = false;
  const show = (dir = 1) => {
    if (fading) return;
    fading = true;
    txt.classList.add("fade");
    setTimeout(() => {
      i = (i + dir + lines.length) % lines.length;
      txt.textContent = lines[i];
      txt.classList.remove("fade");
      fading = false;
    }, 350);
  };
  txt.textContent = lines[0];
  let x0 = null;
  const down = e => { x0 = e.clientX; };
  const up = e => {
    if (x0 == null) return;
    const dx = e.clientX - x0; x0 = null;
    show(dx > 40 ? -1 : 1); restart();
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointerup", up);
  let id;
  const restart = () => { clearInterval(id); id = setInterval(() => { if (!el.isConnected) return stopBubble(); show(1); }, every); };
  restart();
  live = () => { clearInterval(id); el.removeEventListener("pointerdown", down); el.removeEventListener("pointerup", up); };
}
export function stopBubble() { if (live) { live(); live = null; } }
// Shuffle a copy (day lines first, then the shared pool).
export function mix(first, pool) {
  const a = [...pool];
  for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
  const f = [...first];
  for (let k = f.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [f[k], f[j]] = [f[j], f[k]]; }
  return [...f, ...a];
}
