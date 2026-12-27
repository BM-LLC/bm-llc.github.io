/* Brick: store. One project: the template and its words, the cut list, captions, text and stickers,
   speed and sound. Undo/redo. Program order: title card, the pieces, end card. Times are program seconds. */
(() => {
  const QC = window.QC = window.QC || {};
  const TITLE = 2.5, END = 2.5, KEY = 'qc.v3.words';
  const DEF_AUDIO = { voice: 1, music: 0.5, dip: true, musicOn: true, fade: true };
  const S = { tpl: 'social', brand: 'bm', shape: '916', pal: 'purple', fit: 'fill', look: false, speed: 1,
    title: '', line2: '', tag: '', capStyle: 'pop', showLine2: false, port: '', day: '', portLine: '', year: '2027', nyePlace: '', endText: '', endLine: '', titleKind: 'title',
    parts: { title: 0, end: 1, tag: 1, strip: 0, cap: 1, mark: 1, letter: 0, count: 0 },
    segs: [], caps: [], items: [], audio: { ...DEF_AUDIO } };
  const FIELDS = Object.keys(S);
  const snap = () => JSON.stringify(FIELDS.reduce((o, k) => (o[k] = S[k], o), {}));
  let undo = [], redo = [], n = 0;
  const subs = new Set();
  function words() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  const TW = ['title', 'line2', 'tag', 'capStyle', 'pal', 'port', 'day', 'portLine', 'year', 'nyePlace', 'endText', 'endLine'];
  function keepWords() { try { const w = words(); w[S.tpl] = TW.reduce((o, k) => (o[k] = S[k], o), {}); localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {} }

  const ST = QC.store = {
    S, TITLE, END,
    id: () => 'x' + (++n) + Math.random().toString(36).slice(2, 6),
    commit() { undo.push(snap()); if (undo.length > 80) undo.shift(); redo = []; },
    change(fn, noUndo) { if (!noUndo) ST.commit(); fn(S); ST.emit(); },
    undo() { if (!undo.length) return; redo.push(snap()); Object.assign(S, JSON.parse(undo.pop())); ST.emit(); },
    redo() { if (!redo.length) return; undo.push(snap()); Object.assign(S, JSON.parse(redo.pop())); ST.emit(); },
    canUndo: () => undo.length > 0,
    on(f) { subs.add(f); },
    emit() { if (S.tpl !== 'blank') keepWords(); subs.forEach(f => f()); },
    useTemplate(id, keepCuts) {
      const QB = QC.brand, bid = QB ? QB.useId() : 'bm', fill = v => (QB ? QB.fill(v, QB.get(bid)) : v);
      if (id === 'blank') { // plain project: no branding until you turn it on
        Object.assign(S, { tpl: 'blank', brand: bid, shape: '916', pal: 'gold', title: '', line2: '', tag: '', capStyle: 'pop', showLine2: false, look: false,
          parts: { title: 0, end: 0, tag: 0, strip: 0, cap: 1, mark: 0, letter: 0, count: 0 } });
        if (!keepCuts) { S.segs = []; S.caps = []; S.items = []; S.audio = { ...DEF_AUDIO }; undo = []; redo = []; }
        return;
      }
      const d = QC.templates.find(t => t.id === id), w = words()[id] || {};
      if (id === 'trip' && w.endLine === 'Barcelona · Sète · Villefranche · Rome') { delete w.endLine; if (!w.portLine) delete w.portLine; } // older trip defaults
      const has = p => d.pieces.includes(p) || (d.parts || []).includes(p);
      Object.assign(S, { tpl: id, brand: keepCuts && S.brand ? S.brand : bid, shape: d.shape, pal: w.pal || d.pal, title: fill(w.title ?? d.title), line2: fill(w.line2 ?? d.line2), tag: fill(w.tag ?? d.tag),
        capStyle: w.capStyle || d.capStyle, showLine2: !!d.showLine2, look: d.look != null ? !!d.look : false,
        ...['port', 'day', 'portLine', 'year', 'nyePlace', 'endText', 'endLine'].reduce((o, k) => (o[k] = w[k] ?? d[k] ?? '', o), {}), titleKind: d.titleKind || 'title',
        parts: { title: has('title') ? 1 : 0, end: 1, tag: has('tag') && !!fill(w.tag ?? d.tag) ? 1 : 0, strip: has('strip') ? 1 : 0, cap: has('cap') ? 1 : 0, mark: d.mark ? 1 : 0, letter: has('letter') ? 1 : 0, count: has('count') ? 1 : 0, head: has('head') ? 1 : 0, bloop: 0 } });
      if (!keepCuts) { S.segs = []; S.caps = []; S.items = []; S.audio = { ...DEF_AUDIO }; undo = []; redo = []; }
    },
    segLen: s => (s.b - s.a) / S.speed,
    titleLen: () => (S.parts.title && S.segs.length ? TITLE : 0),
    videoLen() { return S.segs.reduce((t, s) => t + ST.segLen(s), 0); },
    total() { const v = ST.videoLen(); return v > 0 ? ST.titleLen() + v + (S.parts.end ? END : 0) : 0; },
    locate(t) { // what plays at program time t
      const tl = ST.titleLen(); if (t < tl) return { kind: 'title', start: 0 };
      let st = tl;
      for (let i = 0; i < S.segs.length; i++) { const s = S.segs[i], L = ST.segLen(s); if (t < st + L) return { kind: 'clip', seg: s, i, start: st }; st += L; }
      return S.parts.end && S.segs.length ? { kind: 'end', start: st } : null;
    },
    segStart(id) { let st = ST.titleLen(); for (const s of S.segs) { if (s.id === id) return st; st += ST.segLen(s); } return st; }
  };
})();
