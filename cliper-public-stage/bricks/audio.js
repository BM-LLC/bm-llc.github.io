/* Brick: audio. Voice and music levels, music that dips under talking, fade at the end,
   and one mixed output the exporter records. iPhones ignore element volume, so all levels go through here. */
(() => {
  const QC = window.QC = window.QC || {};
  const A = QC.audio = { ctx: null };
  let hold = 0;

  // a silent looping sound element: on iPhones it keeps the page's sound on the media channel (plays with the ringer off)
  let quiet = null;
  function keepAlive() {
    try {
      if (!quiet) { quiet = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='); quiet.loop = true; quiet.setAttribute('playsinline', ''); quiet.volume = 0.01; }
      if (quiet.paused) { const p = quiet.play(); p && p.catch && p.catch(() => {}); }
    } catch (e) {}
  }
  /* Called from a tap (Play). If the sound engine was left stopped or interrupted (the page was hidden, another app
     took the sound), stop and start it again from this tap. If it still won't run, build a fresh one. */
  A.init = function () {
    keepAlive();
    if (A.ctx) {
      const c = A.ctx;
      if (c.state !== 'running') {
        const go = () => { const p = c.resume(); p && p.catch && p.catch(() => {}); };
        if (c.state === 'interrupted' || c.state === 'suspended') { const s = c.suspend && c.suspend(); s && s.then ? s.then(go, go) : go(); } else go();
        clearTimeout(A.checkT); A.checkT = setTimeout(() => { if (A.ctx === c && c.state !== 'running') A.rebuild(); }, 700);
      }
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const c = A.ctx = new AC();
    c.onstatechange = () => { if (c.state !== 'running' && c.state !== 'closed') A.kick(); };
    A.master = c.createGain(); A.master.connect(c.destination);
    A.rec = c.createMediaStreamDestination ? c.createMediaStreamDestination() : null;
    if (A.rec) A.master.connect(A.rec);
    A.voice = c.createGain(); A.voice.connect(A.master);
    A.an = c.createAnalyser(); A.an.fftSize = 1024; A.voice.connect(A.an);
    A.buf = new Float32Array(A.an.fftSize);
    A.music = c.createGain(); A.duck = c.createGain();
    A.music.connect(A.duck); A.duck.connect(A.master);
    Object.values(QC.media.clips).forEach(A.attach);
    if (QC.media.music) A.attachMusic(QC.media.music);
    c.resume().catch(() => {});
  };

  // Browsers can pause the sound engine (tab switch, new headphones, another app). Start it again on any tap or key
  // and when the page comes back, so clips never play silent.
  A.kick = function () { const c = A.ctx; if (c && c.state !== 'running' && c.state !== 'closed') { const p = c.resume(); p && p.catch && p.catch(() => {}); } };
  A.running = () => !A.ctx || A.ctx.state === 'running';
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, () => { A.kick(); if (A.ctx) keepAlive(); }, true));
  // leaving the page: stop playback where it is and rest the sound engine; coming back: wake it (a tap finishes the job)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { const E = QC.engine; if (E && E.playing) E.pause(); if (A.ctx && A.ctx.state === 'running' && A.ctx.suspend) A.ctx.suspend().catch(() => {}); if (quiet) quiet.pause(); }
    else A.kick();
  });
  window.addEventListener('focus', () => A.kick());
  window.addEventListener('pageshow', () => A.kick());
  /* A fresh sound engine. A video can only feed one engine, so each clip gets a fresh video element too
     (same file, same spot); the engine picks them up on the next seek. */
  A.rebuild = function () {
    const old = A.ctx; A.ctx = null;
    try { old && old.close && old.close(); } catch (e) {}
    const M = QC.media;
    Object.values(M.clips).forEach(c => {
      if (c.noWA) return;
      const o = c.v, v = document.createElement('video');
      v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'auto'; v.src = c.url;
      try { v.currentTime = o.currentTime; } catch (e) {}
      o.pause(); o.parentNode && o.parentNode.insertBefore(v, o); o.removeAttribute('src'); o.load(); o.remove();
      c.v = v; c.node = null; c.gate = null; clearTimeout(c.gateT);
    });
    const m = M.music;
    if (m) { const o = m.el, el = document.createElement('audio'); el.preload = 'auto'; el.loop = true; el.setAttribute('playsinline', ''); el.src = m.url; o.pause(); o.parentNode && o.parentNode.insertBefore(el, o); o.remove(); m.el = el; m.node = null; }
    A.init();
    const E = QC.engine; if (E && E.seek) E.seek(E.t);
  };

  A.attach = function (clip) {
    if (!A.ctx || clip.node || clip.noWA) return;
    try { clip.node = A.ctx.createMediaElementSource(clip.v); clip.gate = A.ctx.createGain(); clip.node.connect(clip.gate); clip.gate.connect(A.voice); }
    catch (e) { clip.noWA = true; }
  };
  /* Each clip's sound has its own gate. It closes while the video jumps to a new spot (a cut, a deleted piece, the start)
     so the old spot is never heard, and opens once the jump has landed. It always opens again within a second. */
  A.hush = function (clip) {
    if (!clip) return 0; clearTimeout(clip.gateT); const id = clip.gateId = (clip.gateId || 0) + 1; clip.shut = true;
    if (clip.gate && A.ctx) { const g = clip.gate.gain, n = A.ctx.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(0, n); }
    else if (clip.v && !clip.v.muted) { clip.v.muted = true; clip.selfMuted = true; }
    clip.gateT = setTimeout(() => A.open(clip, id), 1000);
    return id;
  };
  A.open = function (clip, id) {
    if (!clip || (id != null && id !== clip.gateId) || !clip.shut) return; clearTimeout(clip.gateT); clip.shut = false;
    if (clip.gate && A.ctx) { const g = clip.gate.gain, n = A.ctx.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(1, n + 0.015); }
    if (clip.selfMuted) { clip.v.muted = false; clip.selfMuted = false; }
  };
  A.attachMusic = function (m) {
    if (!A.ctx || m.node) return;
    try { m.node = A.ctx.createMediaElementSource(m.el); m.node.connect(A.music); } catch (e) {}
  };

  // Called every frame by the engine.
  A.update = function (t, total, inEnd) {
    if (!A.ctx) return;
    const S = QC.store.S, now = A.ctx.currentTime;
    A.voice.gain.setTargetAtTime(S.audio.voice, now, 0.05);
    let mv = S.audio.musicOn ? S.audio.music : 0;
    if (S.audio.fade && total - t < 1.5) mv *= Math.max(0, (total - t) / 1.5);
    A.music.gain.setTargetAtTime(mv, now, 0.05);
    let d = 1;
    if (S.audio.dip && !inEnd) {
      A.an.getFloatTimeDomainData(A.buf);
      let s = 0; for (let i = 0; i < A.buf.length; i++) s += A.buf[i] * A.buf[i];
      const r = Math.sqrt(s / A.buf.length);
      const p = performance.now();
      if (r > 0.015) hold = p + 450;
      d = p < hold ? 0.3 : 1;
    }
    A.duck.gain.setTargetAtTime(d, now, d < 1 ? 0.08 : 0.35);
  };
})();
