/* Brick: touch. Phone rules for every Barrington app:
   no pinch or double-tap zoom, no text selection, full screen when turned sideways,
   and sound that plays on iPhone even with the silent switch on. */
(() => {
  const QC = window.QC = window.QC || {};
  const isField = el => el && el.closest && el.closest('input,textarea,[contenteditable]');

  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev =>
    document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('dblclick', e => { if (!isField(e.target)) e.preventDefault(); });
  document.addEventListener('selectstart', e => { if (!isField(e.target)) e.preventDefault(); });
  document.addEventListener('contextmenu', e => { if (!isField(e.target)) e.preventDefault(); });

  // Sideways on a phone: ask for full screen on the next tap (browsers only allow it from a tap).
  const coarse = matchMedia('(pointer:coarse)'), land = matchMedia('(orientation:landscape)');
  function goFull() {
    if (!coarse.matches || !land.matches) return;
    const el = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) return;
    const fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (fn) { try { const p = fn.call(el); p && p.catch && p.catch(() => {}); } catch (e) {} }
  }
  document.addEventListener('click', goFull, true);

  // iPhone silent switch: mark the page as media playback and keep a silent loop running.
  function silentWav() {
    const sr = 8000, n = sr / 2, b = new ArrayBuffer(44 + n * 2), d = new DataView(b);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true);
    w(36, 'data'); d.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
  let unlocked = false;
  const firstTap = [];
  function unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!unlocked) {
      unlocked = true;
      try {
        const a = document.createElement('audio');
        a.src = silentWav(); a.loop = true; a.setAttribute('playsinline', '');
        (document.getElementById('vids') || document.body).appendChild(a);
        const p = a.play(); p && p.catch && p.catch(() => {});
      } catch (e) {}
    }
    firstTap.splice(0).forEach(f => { try { f(); } catch (e) {} });
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);

  QC.touch = { onFirstTap(f) { if (unlocked) f(); else firstTap.push(f); }, isField };
})();
