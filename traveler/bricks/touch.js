// Touch brick: no pinch zoom, no double-tap zoom, no text selection or callouts. Text boxes still work normally.
// Double-tap zoom is turned off with CSS (touch-action: manipulation) and the viewport tag,
// never by cancelling touchend, because that also cancels quick taps and taps after a swipe.
const field = el => el?.closest?.("input,textarea,select");
export function lockTouch() {
  for (const ev of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
  document.addEventListener("touchmove", e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  for (const ev of ["dblclick", "selectstart", "contextmenu"]) document.addEventListener(ev, e => { if (!field(e.target)) e.preventDefault(); });
}
