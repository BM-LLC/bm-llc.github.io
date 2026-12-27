/* Brick: media. Loads clips and songs from the device, makes timeline thumbnails,
   and reads sound levels so Tighten can find quiet gaps. Nothing leaves the device. */
(() => {
  const QC = window.QC = window.QC || {};
  const clips = {};
  let n = 0;
  const box = () => document.getElementById('vids') || document.body;

  function wait(el, ev, ms = 15000) {
    return new Promise((res, rej) => {
      const done = (f, v) => { clearTimeout(tm); el.removeEventListener(ev, ok); el.removeEventListener('error', bad); f(v); };
      const ok = () => done(res), bad = () => done(rej, new Error('load'));
      const tm = setTimeout(() => done(rej, new Error('timeout')), ms);
      el.addEventListener(ev, ok); el.addEventListener('error', bad);
    });
  }
  function makeVideo(url, muted) {
    const v = document.createElement('video');
    v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.preload = 'auto'; v.muted = !!muted; if (muted) v.setAttribute('muted', ''); v.src = url;
    box().appendChild(v);
    return v;
  }

  async function addClip(blob, name, url) {
    const own = !url;
    url = url || URL.createObjectURL(blob);
    const v = makeVideo(url);
    await wait(v, 'loadedmetadata');
    const c = { id: 'c' + (++n), num: n, blob, url, own, name, v, dur: v.duration || 0, w: v.videoWidth || 9, h: v.videoHeight || 16, strip: null };
    // scrub copy: a muted twin that iPhones let us load and seek without a tap, used for the picture while paused
    c.sv = makeVideo(url, true);
    QC.media.prime(c.sv);
    if (!own) c.noWA = true; // a file we can't read directly keeps its own sound path
    clips[c.id] = c;
    if (QC.audio) QC.audio.attach(c);
    makeStrip(c).then(() => QC.store.emit());
    return c;
  }

  async function makeStrip(c, count = 8) {
    let v;
    try {
      v = makeVideo(c.url, true);
      await wait(v, 'loadeddata');
      const fh = 64, fw = Math.max(24, Math.round(fh * c.w / c.h));
      const cv = document.createElement('canvas');
      cv.width = fw * count; cv.height = fh;
      const x = cv.getContext('2d');
      for (let i = 0; i < count; i++) {
        v.currentTime = Math.min(c.dur - 0.05, (i + 0.5) * c.dur / count);
        await wait(v, 'seeked', 5000);
        x.drawImage(v, i * fw, 0, fw, fh);
      }
      c.strip = cv.toDataURL('image/jpeg', 0.7);
    } catch (e) { /* thumbnails are optional */ }
    if (v) { v.removeAttribute('src'); v.load(); v.remove(); }
  }

  async function levels(c) {
    if (c.lv) return c.lv;
    if (!c.blob) throw new Error('nosound');
    const buf = await c.blob.arrayBuffer();
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const oc = new OAC(1, 44100, 44100);
    const ab = await new Promise((res, rej) => { const p = oc.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
    const d = ab.getChannelData(0), sr = ab.sampleRate, win = 0.05, step = Math.max(1, Math.floor(sr * win));
    const rms = [];
    for (let i = 0; i < d.length; i += step) {
      let s = 0, k = 0;
      for (let j = i, e = Math.min(d.length, i + step); j < e; j += 4) { s += d[j] * d[j]; k++; }
      rms.push(Math.sqrt(s / Math.max(1, k)));
    }
    const sorted = rms.slice().sort((a, b) => a - b);
    const loud = sorted[Math.floor(sorted.length * 0.95)] || 0;
    c.lv = { win, rms, thr: Math.max(0.006, loud * 0.12) };
    return c.lv;
  }

  // Pieces of [a,b] to keep once quiet gaps longer than minGap are cut out.
  function keepParts(lv, a, b, minGap = 0.55, pad = 0.15) {
    const quiet = []; let qs = null;
    for (let t = a; t < b; t += lv.win) {
      const l = lv.rms[Math.floor(t / lv.win)] || 0;
      if (l < lv.thr) { if (qs === null) qs = t; }
      else if (qs !== null) { quiet.push([qs, t]); qs = null; }
    }
    if (qs !== null) quiet.push([qs, b]);
    const keep = []; let cur = a;
    for (const [qa, qb] of quiet) {
      if (qb - qa < minGap) continue;
      const ca = qa <= a + 1e-6 ? a : qa + pad, cb = qb >= b - 1e-6 ? b : qb - pad;
      if (cb <= ca) continue;
      if (ca > cur + 0.05) keep.push([cur, ca]);
      cur = Math.max(cur, cb);
    }
    if (b > cur + 0.05) keep.push([cur, b]);
    return keep;
  }

  async function setMusic(blob, name) {
    const old = QC.media.music;
    if (old) { old.el.pause(); old.el.remove(); URL.revokeObjectURL(old.url); }
    const url = URL.createObjectURL(blob);
    const el = document.createElement('audio');
    el.preload = 'auto'; el.loop = true; el.setAttribute('playsinline', ''); el.src = url;
    box().appendChild(el);
    await wait(el, 'loadedmetadata');
    const m = { blob, url, el, name, dur: el.duration || 1 };
    QC.media.music = m;
    if (QC.audio) QC.audio.attachMusic(m);
    return m;
  }

  // iPhones don't paint a paused video's frames until it has played once: start and stop it straight away.
  function prime(v) {
    if (v.qcPrimed) return; v.qcPrimed = true;
    try { const p = v.play(); if (p && p.then) p.then(() => v.pause()).catch(() => { v.qcPrimed = false; }); else v.pause(); } catch (e) { v.qcPrimed = false; }
  }
  /* seek to the latest wanted time only, once the previous seek has finished (no pile-up while dragging) */
  function scrub(v, t) {
    v.qcWant = t;
    if (v.qcBusy) return;
    const go = () => {
      if (v.qcWant == null) { v.qcBusy = false; return; }
      const w = v.qcWant; v.qcWant = null; v.qcBusy = true;
      const done = () => { v.removeEventListener('seeked', done); clearTimeout(v.qcTo); v.qcBusy = false; if (v.qcWant != null) go(); };
      v.addEventListener('seeked', done); v.qcTo = setTimeout(done, 700);
      try { if (Math.abs(v.currentTime - w) > 0.001) v.currentTime = w; else done(); } catch (e) { done(); }
    };
    go();
  }
  QC.media = { clips, music: null, addClip, levels, keepParts, setMusic, prime, scrub };
})();
