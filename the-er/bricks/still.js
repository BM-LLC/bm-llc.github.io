/* Brick: still. Phone rules for pages with no sound: no pinch or double-tap zoom, no text selection.
   (Apps that play sound use the fuller touch.js brick instead.) */
(() => {
  const field = el => el && el.closest && el.closest('input,textarea,[contenteditable]');
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  ['dblclick', 'selectstart'].forEach(ev => document.addEventListener(ev, e => { if (!field(e.target)) e.preventDefault(); }));
})();
