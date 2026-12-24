/* Brick: export. Plays the edit once in real time and records the canvas plus the audio mix
   into an MP4 (or WebM where MP4 recording isn't offered). Runs on the device.
   chops(): the Factory, one branded file per piece. */
(() => {
  const QC = window.QC = window.QC || {};
  const E = QC.engine, ST = QC.store;
  const X = QC.exporter = {};

  X.pickMime = function () {
    if (!window.MediaRecorder) return null;
    const list = [
      ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'mp4'], ['video/mp4;codecs=avc1,mp4a', 'mp4'], ['video/mp4', 'mp4'],
      ['video/webm;codecs=vp9,opus', 'webm'], ['video/webm;codecs=vp8,opus', 'webm'], ['video/webm', 'webm']
    ];
    for (const [m, e] of list) { try { if (MediaRecorder.isTypeSupported(m)) return { m, e }; } catch (err) {} }
    return null;
  };
  X.supported = () => !!(X.pickMime() && HTMLCanvasElement.prototype.captureStream);

  // ctl.cancel() stops early; onProg gets 0..1.
  X.run = async function (canvas, scale, onProg, ctl) {
    const mm = X.pickMime();
    if (!mm || !canvas.captureStream) throw new Error('nosupport');
    if (ST.S.segs.some(s => { const c = QC.media.clips[s.clip]; return !c || !c.own; })) throw new Error('locked');
    if (QC.audio) QC.audio.init();
    E.warm();
    E.pause();
    E.exporting = true; E.expScale = scale; E.sel = null; E.resize();
    let vs;
    try { vs = canvas.captureStream(30); }
    catch (e) { E.exporting = false; E.resize(); throw new Error('locked'); }
    const tracks = vs.getVideoTracks().slice();
    if (QC.audio && QC.audio.rec) tracks.push(...QC.audio.rec.stream.getAudioTracks());
    // the video's picture is timed to when its sound reaches the speakers, but the recorder takes the sound
    // before the speakers, so the sound goes in a little late to match the picture
    const A = QC.audio, lag = A && A.rec && A.ctx.createDelay ? Math.min(0.4, E.outLatency() + 0.05) : 0;
    let dly = null;
    if (lag) { try { dly = A.ctx.createDelay(1); dly.delayTime.value = lag; A.master.disconnect(A.rec); A.master.connect(dly); dly.connect(A.rec); } catch (e) { dly = null; } }
    const unDelay = () => { if (dly) { try { A.master.disconnect(dly); dly.disconnect(); A.master.connect(A.rec); } catch (e) {} dly = null; } };
    const rec = new MediaRecorder(new MediaStream(tracks), {
      mimeType: mm.m, videoBitsPerSecond: scale >= 1 ? 10e6 : 5e6, audioBitsPerSecond: 160000
    });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const total = ST.total();
    let cancelled = false;
    const done = new Promise(res => { E.onEnd = res; ctl.cancel = () => { cancelled = true; E.pause(); res(); }; });
    E.seek(0);
    await new Promise(r => setTimeout(r, 400));
    rec.start(500);
    E.play();
    const iv = setInterval(() => onProg(Math.min(1, E.t / total)), 200);
    await done;
    clearInterval(iv); E.onEnd = null;
    await new Promise(r => setTimeout(r, 250 + lag * 1000));
    const stopped = new Promise(r => { rec.onstop = r; });
    try { rec.stop(); } catch (e) {}
    await stopped;
    unDelay();
    vs.getVideoTracks().forEach(t => t.stop());
    E.exporting = false; E.resize(); E.seek(0);
    if (cancelled) return null;
    return { blob: new Blob(chunks, { type: mm.m.split(';')[0] }), ext: mm.e };
  };
  // Factory: each piece becomes its own short file (no title card, end card kept).
  X.chops = async function (canvas, scale, onProg, ctl, onFile) {
    const S = ST.S, keep = { segs: S.segs, title: S.parts.title, caps: S.caps, items: S.items };
    const list = S.segs.slice();
    try {
      for (let i = 0; i < list.length; i++) {
        const seg = list[i], from = ST.segStart(seg.id), len = ST.segLen(seg), shift = from - ST.titleLen();
        const inside = a => a.filter(c => c.e > from && c.s < from + len).map(c => ({ ...c, s: Math.max(0, c.s - from), e: c.e - from }));
        S.segs = [seg]; S.parts.title = 0; S.caps = inside(keep.caps); S.items = inside(keep.items);
        void shift;
        const out = await X.run(canvas, scale, p => onProg((i + p) / list.length), ctl);
        S.segs = keep.segs; S.parts.title = keep.title; S.caps = keep.caps; S.items = keep.items;
        if (!out) return false;
        await onFile(out, i + 1, list.length);
      }
      return true;
    } finally { S.segs = keep.segs; S.parts.title = keep.title; S.caps = keep.caps; S.items = keep.items; E.seek(0); }
  };
})();