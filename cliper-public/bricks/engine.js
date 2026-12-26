/* Brick: engine (player + compositor). Plays the program in order (title card, pieces, end card),
   follows each clip's own clock, frames it for the shape (crop or blurred sides), punch-in zooms,
   warm look, then the template overlays, captions, text and stickers. Export records this same canvas. */
(() => {
  const QC = window.QC = window.QC || {};
  const ST = QC.store, S = ST.S, C = QC.cards;
  const E = QC.engine = { t: 0, playing: false, exporting: false, expScale: 1, onEnd: null, boxes: [], sel: null };
  let cv, x, cvx, cur = null, curSeg = null, last = performance.now();
  const tiny = document.createElement('canvas'), tx = tiny.getContext('2d');
  const subs = new Set();
  E.on = f => subs.add(f);
  E.emit = () => subs.forEach(f => f());

  E.mount = function (canvas) { cv = canvas; cvx = x = cv.getContext('2d'); E.resize(); requestAnimationFrame(loop); };
  E.size = () => C.SIZES[S.shape] || C.SIZES['916'];
  E.resize = function () {
    const [w, h] = E.size(), k = E.exporting ? E.expScale : 0.5;
    const W = Math.round(w * k / 2) * 2, H = Math.round(h * k / 2) * 2;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  };
  const clipOf = seg => seg && QC.media.clips[seg.clip];
  function pauseAll(except) { Object.values(QC.media.clips).forEach(c => { if (c.v !== except && !c.v.paused) c.v.pause(); }); }
  function rate(v) { try { if (v.playbackRate !== S.speed) v.playbackRate = S.speed; v.preservesPitch = true; } catch (e) {} }

  E.seek = function (t) {
    E.t = Math.max(0, Math.min(t, ST.total()));
    const loc = ST.locate(E.t), c = loc && loc.kind === 'clip' && clipOf(loc.seg);
    if (c && E.playing) {
      pauseAll(c.v); rate(c.v);
      const to = loc.seg.a + (E.t - loc.start) * S.speed, A = QC.audio;
      if (Math.abs(c.v.currentTime - to) > 0.03 || c.v.paused) {
        const id = A && A.hush ? A.hush(c) : 0, v0 = c.v;
        if (id) v0.addEventListener('seeked', () => A.open(c, id), { once: true });
        try { v0.currentTime = to; } catch (e) { if (id) A.open(c, id); }
      }
      cur = c.v; curSeg = loc.seg;
      const p = c.v.play(); p && p.catch && p.catch(() => {});
    } else if (c) { // paused: scrub the muted twin, latest position only
      pauseAll(); cur = null; curSeg = null;
      const to = loc.seg.a + (E.t - loc.start) * S.speed;
      QC.media.scrub(c.sv || c.v, to);
    } else { pauseAll(); cur = null; curSeg = null; }
    syncMusic(true); E.emit();
  };
  // iPhones only let a video play by itself after it was started once from a tap: start each one briefly.
  E.warm = function () {
    Object.values(QC.media.clips).forEach(c => c.sv && QC.media.prime(c.sv));
    const els = Object.values(QC.media.clips).map(c => c.v);
    if (QC.media.music) els.push(QC.media.music.el);
    const A = QC.audio, clipOfEl = el => Object.values(QC.media.clips).find(c => c.v === el);
    els.forEach(el => {
      if (el.qcWarm) return; el.qcWarm = true;
      const c = clipOfEl(el); if (c && A && A.hush) A.hush(c); // started only to unlock it: not heard
      const p = el.play();
      if (p && p.then) p.then(() => { if (el !== cur || !E.playing) { el.pause(); if (c && A && el !== cur) A.open(c); } }).catch(() => { el.qcWarm = false; if (c && A) A.open(c); });
    });
  };
  E.play = function () {
    if (!S.segs.length) return;
    const lc = ST.locate(E.t), cc = lc && lc.kind === 'clip' && clipOf(lc.seg); if (cc && cc.sv) QC.media.scrub(cc.sv, lc.seg.a + (E.t - lc.start) * S.speed);
    if (QC.audio) QC.audio.init();
    E.warm();
    if (E.t >= ST.total() - 0.05) E.t = 0;
    E.playing = true; E.seek(E.t);
  };
  E.pause = function () { E.playing = false; pauseAll(); const m = QC.media.music; if (m) m.el.pause(); E.seek(E.t); };
  E.toggle = () => (E.playing ? E.pause() : E.play());

  function syncMusic(force) {
    const m = QC.media.music;
    if (!m) return;
    if (!E.playing || !S.audio.musicOn) { if (!m.el.paused) m.el.pause(); return; }
    const want = E.t % m.dur, off = m.el.currentTime - want; // + means the song is ahead of the picture
    if (force || Math.abs(off) > 0.15) { try { m.el.currentTime = want; m.el.playbackRate = 1; } catch (e) {} }
    else { // small drift: lean the song's speed a touch until it lines up again, no audible jump
      const r = Math.abs(off) < 0.025 ? 1 : off > 0 ? 0.96 : 1.04;
      try { if (m.el.playbackRate !== r) { m.el.preservesPitch = true; m.el.playbackRate = r; } } catch (e) {}
    }
    if (m.el.paused) { const p = m.el.play(); p && p.catch && p.catch(() => {}); }
  }
  let quietSince = 0, told = false;
  function soundCheck() { // sound engine stopped while a clip plays: try to start it, and say how if it can't
    const A = QC.audio; if (!A || A.running()) { quietSince = 0; return; }
    A.kick(); const now = performance.now(); if (!quietSince) quietSince = now;
    if (!told && now - quietSince > 1200 && QC.toast) { told = true; QC.toast('No sound? Tap anywhere'); }
  }
  function step(dt) {
    if (!E.playing) { quietSince = 0; return; }
    soundCheck();
    const total = ST.total(), loc = ST.locate(E.t);
    if (loc && loc.kind === 'clip') {
      const c = clipOf(loc.seg), L = ST.segLen(loc.seg);
      if (!c) { E.t = loc.start + L + 1e-4; return; }
      if (curSeg !== loc.seg || cur !== c.v) { E.seek(E.t); return; }
      const v = c.v; rate(v);
      if (!v.seeking) {
        if (c.shut && QC.audio && QC.audio.open) QC.audio.open(c, c.gateId); // the jump has landed
        if (v.paused && !v.ended) { const p = v.play(); p && p.catch && p.catch(() => {}); }
        const i = S.segs.indexOf(loc.seg), nx = S.segs[i + 1];
        const flows = nx && nx.clip === loc.seg.clip && Math.abs(nx.a - loc.seg.b) < 0.06; // a plain split: no jump, no gap
        if (flows && v.currentTime >= loc.seg.b) { curSeg = nx; E.t = loc.start + L + Math.max(1e-4, (v.currentTime - nx.a) / S.speed); }
        else if (!flows && (v.currentTime >= loc.seg.b - 0.02 || v.ended)) E.t = loc.start + L + 1e-4;
        else if (v.ended) E.t = loc.start + L + 1e-4;
        else E.t = loc.start + Math.max(0, (v.currentTime - loc.seg.a) / S.speed);
      }
    } else {
      if (cur) { pauseAll(); cur = null; curSeg = null; }
      E.t += dt;
    }
    if (E.t >= total) {
      E.t = total; E.playing = false; pauseAll();
      const m = QC.media.music; if (m) m.el.pause();
      E.emit(); if (E.onEnd) E.onEnd();
    }
    syncMusic(false);
  }

  const ZOOM = { hands: [1.6, 0.5, 0.65], face: [1.45, 0.5, 0.22] };
  function drawVideo(c, seg, W, H, src) {
    const v = src || c.v, vw = v.videoWidth || c.w, vh = v.videoHeight || c.h, z = ZOOM[seg.zoom];
    x.save();
    if (z) { x.translate(W * z[1], H * z[2]); x.scale(z[0], z[0]); x.translate(-W * z[1], -H * z[2]); }
    const k = seg.scale || 1; // his own size from a pinch: bigger or smaller, moved by ox/oy (share of the frame)
    if (k !== 1 || seg.ox || seg.oy) { x.translate(W / 2 + (seg.ox || 0) * W, H / 2 + (seg.oy || 0) * H); x.scale(k, k); x.translate(-W / 2, -H / 2); }
    if (S.fit === 'fit') {
      tiny.width = Math.max(8, W / 40 | 0); tiny.height = Math.max(8, H / 40 | 0);
      const s0 = Math.max(tiny.width / vw, tiny.height / vh);
      tx.drawImage(v, (tiny.width - vw * s0) / 2, (tiny.height - vh * s0) / 2, vw * s0, vh * s0);
      x.imageSmoothingEnabled = true; x.drawImage(tiny, 0, 0, W, H);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, W, H);
      const s = Math.min(W / vw, H / vh); x.drawImage(v, (W - vw * s) / 2, (H - vh * s) / 2, vw * s, vh * s);
    } else {
      const s = Math.max(W / vw, H / vh) * (E.zoom || 1), dw = vw * s, dh = vh * s; // template crop (Final Cut: 105–115%)
      x.drawImage(v, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    x.restore();
  }
  function grade(W, H, amt = 0.5) { // Teal & Orange; Final Cut templates use 25%
    x.globalCompositeOperation = 'soft-light'; const k = amt / 0.5;
    const g = x.createLinearGradient(0, H, W, 0);
    g.addColorStop(0, `rgba(0,120,130,${0.55 * k})`); g.addColorStop(1, `rgba(255,140,50,${0.45 * k})`);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
  }
  E.d = () => ({ ...(QC.templates.find(t => t.id === S.tpl) || QC.templates[0]), name: 'clipER', brand: S.brand || 'bm', shape: S.shape, pal: S.pal, title: S.title, line2: S.line2, tag: S.tag, capStyle: S.capStyle, showLine2: S.showLine2, port: S.port, day: S.day, portLine: S.portLine, year: S.year, nyePlace: S.nyePlace, endText: S.endText, endLine: S.endLine });

  function overlays(W, H, t) {
    const d = E.d(), vs = ST.titleLen(), vt = t - vs, P = S.parts; C.applyBrand(d); const o = C.ctxOf(W, H, d, vt, true);
    E.boxes = [];
    if (d.fadeIn && vt >= 0 && vt < 1) { x.save(); x.globalAlpha = 1 - vt; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.restore(); } // the video fades in from black; titles, text and captions sit on top
    if (P.letter) C.drawOn(x, W, H, d, 'letter', vt, true);
    if (P.count && vt < 2) C.drawOn(x, W, H, d, 'count', vt * 1.5, true);
    if (P.tag && S.tag) C.drawOn(x, W, H, d, 'tag', vt, true);
    if (P.strip && vt >= 0.6 && vt < 5.6) { const k = vt - 0.6, a = k > 4.5 ? Math.max(0, 1 - (k - 4.5) * 2) : 1; x.save(); x.globalAlpha = a; C.drawOn(x, W, H, d, 'strip', k, true); x.restore(); }
    if (P.cap) {
      const c = S.caps.find(c => t >= c.s && t < c.e);
      if (c && c.text) {
        const n = c.text.split(/\s+/).filter(Boolean).length, hi = Math.min(n - 1, Math.floor((t - c.s) / (c.e - c.s) * n));
        const b = C.words(x, o, c.text, S.capStyle, W / 2, H - (W > H ? 33 : 30) * H / 100, 1, hi, W * 0.86);
        if (b) E.boxes.push({ kind: 'cap', id: c.id, b });
      }
    }
    S.items.forEach(it => {
      if (t < it.s || t >= it.e) return;
      const cx = it.x * W, cy = it.y * H; let b;
      if (it.kind === 'emoji') b = C.emoji(x, o, it.txt, cx, cy, it.size);
      else if (it.kind === 'sticker') b = C.sticker(x, o, it.style, it.txt, cx, cy, it.size);
      else b = C.words(x, o, it.txt, it.style, cx, cy, it.size, -1, W * 0.9);
      if (b) {
        E.boxes.push({ kind: 'item', id: it.id, b });
        if (E.sel === it.id && !E.exporting) { x.save(); x.setLineDash([6, 5]); x.strokeStyle = '#e6c875'; x.lineWidth = 2; x.strokeRect(b[0] - 6, b[1] - 6, b[2] - b[0] + 12, b[3] - b[1] + 12); x.restore(); }
      }
    });
    if (P.head && vt >= 0 && vt < 5) { x.save(); x.globalAlpha = vt > 4.5 ? Math.max(0, (5 - vt) * 2) : 1; C.drawOn(x, W, H, d, 'head', vt, true); x.restore(); }
    if (P.bloop && S.segs.length > 1) { const last = S.segs[S.segs.length - 1], st = ST.segStart(last.id); if (t >= st && t < st + 4) C.drawOn(x, W, H, d, 'bloop', t - st, true); }
    if (P.mark) C.mark(x, o);
  }
  function draw() {
    const W = x.canvas.width, H = x.canvas.height;
    if (E.playing && S.segs.length) { // the playing video is jumping to a new spot: keep the last picture, no stale frame
      const l0 = ST.locate(Math.min(E.t, ST.total() - 1e-3)), c0 = l0 && l0.kind === 'clip' && clipOf(l0.seg);
      if (c0 && (c0.v.seeking || c0.v.readyState < 2) && E.hasFrame) return false;
    }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    if (!S.segs.length) { E.boxes = []; return; }
    const t = Math.min(E.t, ST.total() - 1e-3), loc = ST.locate(t), d = E.d();
    if (loc && loc.kind === 'title') C.drawOn(x, W, H, d, C.PIECES[S.titleKind] ? S.titleKind : 'title', t, true);
    else if (loc && loc.kind === 'end') C.drawOn(x, W, H, d, 'end', t - loc.start, true);
    else if (loc) {
      const c = clipOf(loc.seg);
      // no flash when switching: while playing, show the scrub copy until the playing video has landed;
      // while paused, show the playing video's frame until the scrub copy has landed near it
      let src = null;
      if (c) {
        const want = loc.seg.a + (t - loc.start) * S.speed, sv = c.sv, v = c.v;
        if (E.playing) src = (v.seeking || v.readyState < 2) && sv && sv.readyState >= 2 ? sv : v;
        else if (sv && sv.readyState >= 2 && !(sv.qcBusy && v.readyState >= 2 && Math.abs(v.currentTime - want) < Math.abs(sv.currentTime - want))) src = sv;
        else src = v;
      }
      if (E.playing) src = c && c.v.readyState >= 2 ? c.v : null; // while playing, always the playing video
      E.zoom = d.zoom || 1;
      if (src && src.readyState >= 2) { drawVideo(c, loc.seg, W, H, src); if (S.look) grade(W, H, d.lookAmt || 0.5); }
      overlays(W, H, t);
    }
    if (QC.audio) QC.audio.update(E.t, ST.total(), !!(loc && loc.kind !== 'clip'));
    return true;
  }
  E.draw = () => { const k = x; x = cvx; E.resize(); const r = draw(); x = k; E.hasFrame = true; return r; };

  /* Sound and picture in step. Clip sound goes through the device's audio output, which plays it a little
     late (a few hundredths of a second on speakers, much more on Bluetooth). So while playing, the picture
     is held back by that same delay. Export records before the speakers, so it gets no delay. */
  const SYNC_KEY = 'qc.syncms';
  E.syncMs = () => { try { return +localStorage.getItem(SYNC_KEY) || 0; } catch (e) { return 0; } };
  E.setSyncMs = v => { try { localStorage.setItem(SYNC_KEY, String(Math.round(v))); } catch (e) {} };
  E.outLatency = () => { const c = QC.audio && QC.audio.ctx; if (!c) return 0; return Math.max(0, Math.min(0.6, (c.outputLatency || 0) + (c.baseLatency || 0))); };
  // the drawn picture already trails the playing video by about this much, so only hold back the rest
  E.autoLatency = () => Math.max(0, E.outLatency() - 0.045);
  E.delay = () => (E.playing && !E.exporting ? Math.max(0, Math.min(0.8, E.autoLatency() + E.syncMs() / 1000)) : 0);
  let ring = [], pool = [];
  const takeCanvas = () => { const f = pool.pop() || document.createElement('canvas'); if (f.width !== cv.width || f.height !== cv.height) { f.width = cv.width; f.height = cv.height; } return f; };
  function flushRing() { ring.forEach(r => pool.push(r.f)); ring = []; }
  function present(at) {
    let k = -1; for (let i = 0; i < ring.length; i++) if (ring[i].t <= at) k = i;
    if (k < 0) k = 0; // just started: show the oldest frame we have
    const r = ring[k]; if (!r) return;
    cvx.setTransform(1, 0, 0, 1, 0, 0); cvx.globalAlpha = 1; cvx.globalCompositeOperation = 'copy'; cvx.drawImage(r.f, 0, 0); cvx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < k; i++) pool.push(ring[i].f);
    ring = ring.slice(k); if (pool.length > 60) pool.length = 60;
  }
  function frame(now) {
    E.resize();
    const L = E.delay();
    if (L > 0.008) {
      const f = takeCanvas(); x = f.getContext('2d');
      if (draw() === false && ring.length) pool.push(f); else ring.push({ t: now, f });
      x = cvx; present(now - L * 1000);
    } else {
      if (ring.length) flushRing();
      x = cvx; draw();
    }
    E.hasFrame = true;
  }
  E.hit = (px, py) => { for (let i = E.boxes.length - 1; i >= 0; i--) { const b = E.boxes[i].b; if (px >= b[0] - 10 && px <= b[2] + 10 && py >= b[1] - 10 && py <= b[3] + 10) return E.boxes[i]; } return null; };
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    step(dt); frame(now);
    requestAnimationFrame(loop);
  }
})();
