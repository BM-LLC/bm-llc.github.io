/* Brick: save. Pictures (PNG, see-through where the piece is an overlay), short videos (MP4 or WebM,
   drawn live from the cards brick) and a ZIP of a whole set. Goes through the page's downloads
   capability; returns null when saving isn't available in this view. */
(() => {
  const QC = window.QC = window.QC || {};
  let dl = null;
  const avail = (async () => { try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; } return !!dl; })();

  const toBlob = cv => new Promise(r => cv.toBlob(r, 'image/png'));
  function plain(filename, data) { // outside Claude (a downloaded copy or the hosted app)
    // On a phone, a tap that saves at once (a picture, a ZIP) opens the share sheet, so it can go to Photos.
    // Videos finish recording after the tap has expired, so they use a normal download.
    try {
      const blob = data instanceof Blob ? data : new Blob([data]), ua = navigator.userActivation;
      if (navigator.share && navigator.canShare && ua && ua.isActive && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
        const f = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
        if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).then(() => ({ status: 'saved' }), e => (e && e.name === 'AbortError' ? { status: 'cancelled' } : download(filename, blob)));
      }
    } catch (e) {}
    return download(filename, data);
  }
  function download(filename, data) {
    const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000); return { status: 'saved' };
  }
  const inClaude = !!(window.claude && window.claude.use);
  async function save(filename, data) {
    if (dl) return dl.save({ filename, data });
    if (!inClaude) return plain(filename, data);
    await avail; if (dl) return dl.save({ filename, data });
    throw { code: 'unavailable' };
  }

  function videoType() {
    if (!window.MediaRecorder) return null;
    for (const m of ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'])
      if (MediaRecorder.isTypeSupported(m)) return m;
    return null;
  }
  function record(cv, drawAt, secs, onTick) { // real-time capture of a canvas animation
    const mime = videoType(); if (!mime || !cv.captureStream) return Promise.reject({ code: 'novideo' });
    const stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8e6 }), parts = [];
    rec.ondataavailable = e => e.data && e.data.size && parts.push(e.data);
    return new Promise(res => {
      rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); res({ blob: new Blob(parts, { type: mime }), ext: mime.includes('mp4') ? 'mp4' : 'webm' }); };
      drawAt(0); rec.start();
      const t0 = performance.now();
      (function frame() {
        const t = (performance.now() - t0) / 1000; drawAt(Math.min(t, secs)); onTick && onTick(t / secs);
        if (t < secs + 0.15) requestAnimationFrame(frame); else rec.stop();
      })();
    });
  }

  /* minimal ZIP (stored, no compression: PNGs are already compressed) */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  async function zip(files) { // files: [{name, blob}]
    const enc = new TextEncoder(), chunks = [], central = []; let off = 0;
    for (const f of files) {
      const data = new Uint8Array(await f.blob.arrayBuffer()), name = enc.encode(f.name), crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
      chunks.push(h, name, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(c, name); off += 30 + name.length + data.length;
    }
    const csize = central.reduce((a, b) => a + b.byteLength, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob([...chunks, ...central, e], { type: 'application/zip' });
  }
  QC.save = { avail, save, toBlob, record, videoType, zip, crc32 };
})();
