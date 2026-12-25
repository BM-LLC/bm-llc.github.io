// UI brick: small shared helpers. Everything a person types goes through esc() before it reaches the page.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const tip = text => `<button class="tip" type="button" data-tip="${esc(text)}" aria-label="Help">?</button>`;
let popOn = false;
export function hideTip() { const p = $("#pop"); if (p) p.hidden = true; popOn = false; }
document.addEventListener("click", e => {
  const b = e.target.closest?.("[data-tip]"), p = $("#pop"); if (!p) return;
  if (!b) { if (popOn) hideTip(); return; }
  p.textContent = b.dataset.tip; p.hidden = false; popOn = true;
  const r = b.getBoundingClientRect(), h = p.offsetHeight;
  p.style.top = `${r.bottom + h + 16 > innerHeight ? Math.max(8, r.top - h - 8) : r.bottom + 8}px`;
  p.style.left = `${Math.max(12, Math.min(innerWidth - p.offsetWidth - 12, r.left - 120))}px`;
});
addEventListener("scroll", () => { if (popOn) hideTip(); }, { passive: true });
// First tap arms the button ("Tap again"), second tap does it. No pop-up boxes.
export function twoTap(btn, run, ask = "Tap again") { let armed = false; const was = btn.textContent; btn.onclick = () => { if (armed) return run(); armed = true; btn.textContent = ask; setTimeout(() => { armed = false; if (btn.isConnected) btn.textContent = was; }, 3000); }; }
export function sheet(html) {
  closeSheet(); const d = document.createElement("div"); d.className = "menu"; d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  d.addEventListener("click", e => { if (e.target === d) closeSheet(); }); document.body.append(d); $("button", d)?.focus({ preventScroll: true }); return d;
}
export function closeSheet() { $(".menu")?.remove(); }
addEventListener("keydown", e => { if (e.key === "Escape") { closeSheet(); hideTip(); } });
