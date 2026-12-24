/* Brick: audio. Voice and music levels, music that dips under talking, fade at the end,
   and one mixed output the exporter records. iPhones ignore element volume, so all levels go through here. */
(() => {
  const QC = window.QC = window.QC || {};
  const A = QC.audio = { ctx: null };
  let hold = 0;

  A.init = function () {
    if (A.ctx) { if (A.ctx.state !== 'running') A.ctx.resume().catch(() => {}); return; }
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
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, () => A.kick(), true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) A.kick(); });
  window.addEventListener('focus', () => A.kick());

  A.attach = function (clip) {
    if (!A.ctx || clip.node || clip.noWA) return;
    try { clip.node = A.ctx.createMediaElementSource(clip.v); clip.gate = A.ctx.createGain(); clip.node.connect(clip.gate); clip.gate.connect(A.voice); }
    catch (e) { clip.noWA = true; }
  };
  /* Each clip's sound has its own gate. It closes while the video jumps to a new spot (a cut, a deleted piece, the start)
     so the old spot is never heard, and opens once the jump has landed. It always opens again within a second. */
  A.hush = function (clip) {
    if (!clip) return; clearTimeout(clip.gateT);
    if (clip.gate && A.ctx) { const g = clip.gate.gain, n = A.ctx.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(0, n); }
    else if (clip.v && !clip.v.muted) { clip.v.muted = true; clip.selfMuted = true; }
    clip.gateT = setTimeout(() => A.open(clip), 1000);
  };
  A.open = function (clip) {
    if (!clip) return; clearTimeout(clip.gateT);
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
