/* Brick: splicer. A film-splicer trim tool, drawn after an old tabletop splicer: the clip runs through
   the bed as a film strip, the blade sits at the centre, a viewer window shows the frame under the blade,
   and pulling the lever makes the cut (trim the start, trim the end, or split). Click and snap sounds.
   Works on any clip: QC.splicer.open(segId). Uses store + media; changes go through store (undo works). */
(() => {
  const QC = window.QC = window.QC || {};
  const ST = QC.store, S = ST.S, M = QC.media;
  const $ = id => document.getElementById(id);
  const FRAME = 1 / 30;
  let seg = null, clip = null, cur = 0, mode = 'start', Ps = 80, vid = null, want = null, busy = false, onDone = null;

  /* ---- sound: a lever click, then the blade snap ---- */
  let ac;
  function tick(freq, len, vol, noise) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      const n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) { const e = Math.pow(1 - i / n, 4); d[i] = (noise ? (Math.random() * 2 - 1) : Math.sin(i / ac.sampleRate * freq * 6.283)) * e; }
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = noise ? 'highpass' : 'lowpass'; f.frequency.value = noise ? 3000 : 1800; g.gain.value = vol;
      s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start();
    } catch (e) {}
  }
  const clunk = () => tick(180, 0.07, 0.6, false);
  const snap = () => { tick(0, 0.05, 0.55, true); setTimeout(() => tick(900, 0.03, 0.25, false), 40); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {} };

  /* ---- the drawn splicer: metal bed, pins, blade, lever (original drawing, Barrington gold trim) ---- */
  const BODY = `
  <svg class="spl-bed" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="splM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d5b66"/><stop offset=".5" stop-color="#3a3842"/><stop offset="1" stop-color="#24222b"/></linearGradient></defs>
    <rect x="0" y="6" width="400" height="108" rx="10" fill="url(#splM)" stroke="#16151b" stroke-width="2"/>
    <rect x="0" y="30" width="400" height="60" fill="#121117"/>
    <circle cx="18" cy="18" r="5" fill="#c9a84c"/><circle cx="382" cy="18" r="5" fill="#c9a84c"/><circle cx="18" cy="102" r="5" fill="#c9a84c"/><circle cx="382" cy="102" r="5" fill="#c9a84c"/>
  </svg>`;
  const LEVER = `
  <svg class="spl-lever" viewBox="0 0 120 150" aria-hidden="true">
    <rect x="44" y="96" width="32" height="44" rx="6" fill="#4a4852" stroke="#16151b" stroke-width="2"/>
    <g class="arm"><rect x="54" y="18" width="12" height="90" rx="6" fill="#2b2a31" stroke="#16151b" stroke-width="2"/>
      <rect x="30" y="6" width="60" height="22" rx="11" fill="#1b1a20" stroke="#c9a84c" stroke-width="2"/></g>
    <circle cx="60" cy="104" r="9" fill="#c9a84c" stroke="#16151b" stroke-width="2"/>
  </svg>`;

  function html() {
    return `<div class="grab"></div>
    <h3>Splicer<span class="sp"></span><button class="q" data-tip="splice" aria-label="Help">?</button><button class="chip" id="splDone">Done</button></h3>
    <div class="spl-top">
      <div class="spl-view"><canvas id="splCv" width="320" height="180"></canvas><span id="splT">0:00.00</span></div>
      <div class="spl-modes" role="group" aria-label="What the lever does">
        <button class="chip" data-sm="start" aria-label="Cut off the start">⟦ Start</button>
        <button class="chip" data-sm="split" aria-label="Split here">✂ Split</button>
        <button class="chip" data-sm="end" aria-label="Cut off the end">End ⟧</button>
      </div>
    </div>
    <div class="spl-machine">
      ${BODY}
      <div class="spl-film" id="splFilm"><div class="spl-strip" id="splStrip"></div></div>
      <div class="spl-blade"></div>
      <button class="spl-pull" id="splLever" aria-label="Pull the lever to cut">${LEVER}</button>
    </div>
    <div class="spl-nudge">
      <button class="chip" data-nudge="-10" aria-label="Back 10 frames">«</button><button class="chip" data-nudge="-1" aria-label="Back 1 frame">‹</button>
      <button class="chip" id="splPlay" aria-label="Play the film through the blade">▶</button>
      <span class="time" id="splLen"></span>
      <button class="chip" data-nudge="1" aria-label="Forward 1 frame">›</button><button class="chip" data-nudge="10" aria-label="Forward 10 frames">»</button>
    </div>`;
  }
  const fmt = s => { s = Math.max(0, s); const m = Math.floor(s / 60); return m + ':' + (s % 60).toFixed(2).padStart(5, '0'); };

  function frames() { // the film: one picture per step across the whole source clip
    const strip = $('splStrip'), dur = clip.dur, W = $('splFilm').clientWidth || 360;
    Ps = dur > 120 ? 24 : dur > 40 ? 48 : 80;
    const step = Math.max(0.5, dur / 240), fw = step * Ps;
    strip.style.width = (dur * Ps) + 'px'; strip.style.paddingLeft = strip.style.paddingRight = (W / 2) + 'px'; // first frame to last frame under the blade
    const n = Math.ceil(dur / step);
    strip.innerHTML = `<div class="spl-cells" style="width:${dur * Ps}px">${Array.from({ length: n }, (_, i) => `<i style="width:${fw}px" data-f="${i}"></i>`).join('')}</div><b class="spl-out a"></b><b class="spl-out b"></b><u class="spl-mk a"></u><u class="spl-mk b"></u>`;
    marks();
    // paint pictures into the cells from a separate muted video, in order
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = clip.url;
    (document.getElementById('vids') || document.body).appendChild(v);
    const cells = [...strip.querySelectorAll('[data-f]')], cv = document.createElement('canvas'), x = cv.getContext('2d');
    cv.height = 64; cv.width = Math.max(24, Math.round(64 * (clip.w / clip.h)));
    let i = 0; const alive = session; // keep painting after a split (the piece object changes), stop only when the splicer closes or reopens
    const next = () => {
      if (alive !== session || !clip || i >= cells.length) { v.removeAttribute('src'); v.load(); v.remove(); return; }
      v.currentTime = Math.min(dur - 0.05, (i + 0.5) * step);
    };
    v.addEventListener('seeked', () => { try { x.drawImage(v, 0, 0, cv.width, cv.height); cells[i].style.backgroundImage = `url(${cv.toDataURL('image/jpeg', 0.6)})`; } catch (e) {} i++; next(); });
    v.addEventListener('loadeddata', next, { once: true });
    v.addEventListener('error', () => v.remove(), { once: true });
  }
  function marks() { // dim what's cut away, gold brackets at the kept start and end
    const s = $('splStrip'); if (!s) return; const W = $('splFilm').clientWidth || 360, pad = W / 2, dur = clip.dur;
    const A = s.querySelector('.spl-out.a'), B = s.querySelector('.spl-out.b'), ma = s.querySelector('.spl-mk.a'), mb = s.querySelector('.spl-mk.b');
    A.style.left = pad + 'px'; A.style.width = (seg.a * Ps) + 'px';
    B.style.left = (pad + seg.b * Ps) + 'px'; B.style.width = ((dur - seg.b) * Ps) + 'px';
    ma.style.left = (pad + seg.a * Ps) + 'px'; mb.style.left = (pad + seg.b * Ps) + 'px';
    $('splLen').textContent = fmt(seg.b - seg.a);
  }
  let programmatic = false, lastProg = -99, playing = false, finger = false, wasP = false, resumeT = 0;
  function moveFilm() { const x = Math.round(cur * Ps); lastProg = x; programmatic = true; $('splFilm').scrollLeft = x; requestAnimationFrame(() => { programmatic = false; }); }
  function setCur(t, scroll) {
    cur = Math.max(0, Math.min(clip.dur - 0.01, t));
    $('splT').textContent = fmt(cur);
    if (scroll) moveFilm();
    want = cur; pump();
  }
  /* play the film through the blade, with sound, so a cut can land on a moment you hear */
  function view(v) { try { const c = $('splCv'), x = c.getContext('2d'), vw = v.videoWidth || clip.w, vh = v.videoHeight || clip.h, s = Math.min(c.width / vw, c.height / vh); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.drawImage(v, (c.width - vw * s) / 2, (c.height - vh * s) / 2, vw * s, vh * s); } catch (e) {} }
  function play() {
    if (playing || !clip) return; const v = clip.v;
    if (QC.audio) QC.audio.init();
    if (cur >= clip.dur - 0.1) cur = 0;
    try { v.playbackRate = 1; v.currentTime = cur; } catch (e) {}
    const p = v.play(); p && p.catch && p.catch(() => stop());
    playing = true; $('splPlay').textContent = '❚❚';
    (function loop() {
      if (!playing || !clip) return;
      if (v.ended || v.currentTime >= clip.dur - 0.04) { stop(); return; }
      if (!v.seeking) { cur = v.currentTime; $('splT').textContent = fmt(cur); view(v); if (!finger) moveFilm(); }
      requestAnimationFrame(loop);
    })();
  }
  function stop() { if (!clip) return; playing = false; try { clip.v.pause(); } catch (e) {} const b = $('splPlay'); if (b) b.textContent = '▶'; want = cur; pump(); }
  function grab() { if (playing) { wasP = true; stop(); } clearTimeout(resumeT); }
  function settle() { clearTimeout(resumeT); resumeT = setTimeout(() => { if (!finger && wasP) { wasP = false; play(); } }, 160); }
  function pump() { // show the frame under the blade in the viewer, one seek at a time
    if (busy || want == null || !vid) return;
    busy = true; const t = want, v = vid; want = null; let fin = false;
    const done = () => {
      if (fin) return; fin = true; v.removeEventListener('seeked', done);
      if (v !== vid || !clip) return; // the splicer closed or reopened meanwhile
      try { const c = $('splCv'), x = c.getContext('2d'), vw = v.videoWidth || clip.w, vh = v.videoHeight || clip.h, k = Math.min(c.width / vw, c.height / vh); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.drawImage(v, (c.width - vw * k) / 2, (c.height - vh * k) / 2, vw * k, vh * k); } catch (e) {}
      busy = false; pump();
    };
    v.addEventListener('seeked', done);
    try { v.currentTime = t; } catch (e) { busy = false; }
    setTimeout(done, 600);
  }
  function setMode(m) { mode = m; document.querySelectorAll('[data-sm]').forEach(b => b.classList.toggle('on', b.dataset.sm === m)); }

  function cut() {
    const lv = $('splLever'); lv.classList.remove('down'); void lv.offsetWidth; lv.classList.add('down'); clunk(); setTimeout(snap, 90);
    setTimeout(() => lv.classList.remove('down'), 260);
    const t = cur, min = 0.2;
    if (mode === 'start') { if (seg.b - t < min) return QC.toast('Too close to the end'); ST.change(() => { seg.a = t; }); }
    else if (mode === 'end') { if (t - seg.a < min) return QC.toast('Too close to the start'); ST.change(() => { seg.b = t; }); }
    else {
      if (t - seg.a < min || seg.b - t < min) return QC.toast('Slide inside the kept part');
      const i = S.segs.indexOf(seg); ST.change(S => { S.segs.splice(i, 1, { ...seg, b: t }, { ...seg, id: ST.id(), a: t }); });
      seg = S.segs[i];
    }
    const fl = document.querySelector('.spl-view'); if (fl) { fl.classList.remove('flash'); void fl.offsetWidth; fl.classList.add('flash'); }
    marks();
  }

  let session = 0;
  function open(segId, done) {
    session++;
    seg = S.segs.find(s => s.id === segId); clip = seg && M.clips[seg.clip]; onDone = done;
    if (!seg || !clip) return false;
    const sh = $('sheet'); sh.innerHTML = html(); sh.classList.add('on', 'tall'); sh.dataset.owner = 'splicer';
    if (!clip.v.paused) clip.v.pause();
    // the window gets its own quiet copy of the clip, so it never fights the editor over the same video
    if (vid && vid.qcSplicer) { vid.removeAttribute('src'); vid.load(); vid.remove(); }
    vid = document.createElement('video'); vid.qcSplicer = true; vid.muted = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.setAttribute('muted', ''); vid.preload = 'auto'; vid.src = clip.url;
    (document.getElementById('vids') || document.body).appendChild(vid); busy = false; want = null;
    if (QC.media.prime) QC.media.prime(vid);
    vid.addEventListener('loadeddata', () => { if (seg) { want = cur; pump(); } }, { once: true });
    setMode(mode);
    requestAnimationFrame(() => { frames(); setCur(seg.a + Math.min(0.5, (seg.b - seg.a) / 2), true); });
    const film = $('splFilm');
    film.addEventListener('scroll', () => {
      const x = film.scrollLeft;
      if (Math.abs(x - lastProg) < 2) return; // the film moving itself while it plays
      if (programmatic && !finger) return;
      lastProg = -99; grab(); setCur(x / Ps, false); if (!finger) settle();
    }, { passive: true });
    film.addEventListener('touchstart', () => { finger = true; grab(); }, { passive: true });
    film.addEventListener('touchend', () => { finger = false; settle(); }, { passive: true });
    film.addEventListener('touchcancel', () => { finger = false; settle(); }, { passive: true });
    $('splPlay').addEventListener('click', () => (playing ? stop() : play()));
    $('splLever').addEventListener('click', cut);
    sh.querySelectorAll('[data-sm]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.sm)));
    sh.querySelectorAll('[data-nudge]').forEach(b => b.addEventListener('click', () => { if (playing) stop(); setCur(cur + (+b.dataset.nudge) * FRAME, true); }));
    $('splDone').addEventListener('click', close);
    return true;
  }
  function close() {
    stop(); wasP = false; clearTimeout(resumeT);
    const sh = $('sheet'); sh.classList.remove('on', 'tall'); sh.dataset.owner = '';
    const s = seg; seg = null; clip = null; if (vid && vid.qcSplicer) { vid.removeAttribute('src'); vid.load(); vid.remove(); } vid = null; busy = false; want = null;
    if (onDone) onDone(s);
  }
  QC.splicer = { open, close, isOpen: () => !!seg, isPlaying: () => playing };
})();
