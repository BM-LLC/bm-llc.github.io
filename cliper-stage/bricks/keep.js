/* Brick: keep. Saves the edit you have open (clips, cuts, words, sound) on this device, so a refresh,
   a crash or closing the tab doesn't lose it. Clips are kept in the browser's own storage; nothing leaves the device. */
(() => {
  const QC = window.QC = window.QC || {};
  const ST = QC.store, S = ST.S, M = QC.media, E = QC.engine;
  const DB = (window.QC_KEEP_DB || 'qc-keep'), FIELDS = Object.keys(S);
  const K = QC.keep = { ready: false };
  let db = null, timer = 0, restoring = false, full = false;
  function open() {
    return new Promise(res => {
      if (!window.indexedDB) return res(null);
      let r; try { r = indexedDB.open(DB, 1); } catch (e) { return res(null); }
      r.onupgradeneeded = () => { r.result.createObjectStore('kv'); };
      r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null);
    });
  }
  const tx = (mode, fn) => new Promise(res => { try { const t = db.transaction('kv', mode), s = t.objectStore('kv'); const out = fn(s); t.oncomplete = () => res(out && out.result !== undefined ? out.result : true); t.onerror = t.onabort = () => res(null); } catch (e) { res(null); } });
  const get = k => db ? new Promise(res => { try { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); } catch (e) { res(null); } }) : Promise.resolve(null);
  const put = (k, v) => db ? tx('readwrite', s => s.put(v, k)) : Promise.resolve(null);
  const del = k => db ? tx('readwrite', s => s.delete(k)) : Promise.resolve(null);

  // a clip is kept once, the first time it's used
  async function keepClip(c) {
    if (!db || full || !c || !c.own || c.kept) return;
    c.kept = true; c.keyId = c.keyId || ('clip-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
    const ok = await put(c.keyId, { blob: c.blob, name: c.name });
    if (!ok) { full = true; c.kept = false; if (QC.toast) QC.toast("This clip is too big to keep after a refresh"); }
  }
  async function save() {
    if (!db || restoring) return;
    const used = [...new Set(S.segs.map(s => s.clip))].map(id => M.clips[id]).filter(Boolean);
    for (const c of used) await keepClip(c);
    const m = M.music;
    if (m && !m.kept && !full) { m.kept = true; m.keyId = 'song-' + Date.now().toString(36); if (!await put(m.keyId, { blob: m.blob, name: m.name })) { m.kept = false; full = true; } }
    const state = { v: 1, at: Date.now(), t: E.t, S: FIELDS.reduce((o, k) => (o[k] = S[k], o), {}),
      clips: used.filter(c => c.kept).map(c => ({ id: c.id, key: c.keyId })), song: m && m.kept ? m.keyId : null };
    await put('state', JSON.parse(JSON.stringify(state)));
    // drop kept clips the edit no longer uses
    const keep = new Set(['state', ...state.clips.map(c => c.key), state.song].filter(Boolean));
    if (db) await tx('readwrite', s => { const q = s.getAllKeys(); q.onsuccess = () => q.result.forEach(k => { if (!keep.has(k)) s.delete(k); }); return null; });
  }
  K.save = () => { clearTimeout(timer); timer = setTimeout(save, 600); };
  K.forget = () => del('state');

  // bring the last edit back after a refresh
  K.restore = async function () {
    const st = await get('state');
    if (!st || !st.S || !st.S.segs || !st.S.segs.length) return false;
    restoring = true;
    try {
      const map = {};
      for (const k of st.clips || []) {
        const rec = await get(k.key); if (!rec || !rec.blob) continue;
        try { const c = await M.addClip(rec.blob, rec.name || 'Clip'); c.kept = true; c.keyId = k.key; map[k.id] = c.id; } catch (e) {}
      }
      const segs = st.S.segs.filter(s => map[s.clip]).map(s => ({ ...s, clip: map[s.clip] }));
      if (!segs.length) return false;
      Object.assign(S, st.S, { segs });
      if (st.song) { const rec = await get(st.song); if (rec && rec.blob) { try { await M.setMusic(rec.blob, rec.name || 'Song'); M.music.kept = true; M.music.keyId = st.song; } catch (e) {} } }
      E.t = Math.min(st.t || 0, ST.total());
      return true;
    } finally { restoring = false; }
  };

  (async () => {
    db = await open();
    if (!db) return;
    const back = await K.restore();
    K.ready = true;
    const chip = () => { const b = document.getElementById('resume'); if (b) b.style.display = S.segs.length ? '' : 'none'; };
    ST.on(K.save); ST.on(chip);
    if (back) { ST.emit(); E.seek(E.t); } chip();
  })();
  window.addEventListener('pagehide', () => { clearTimeout(timer); save(); });
})();
