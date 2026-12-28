/* Brick: brand kits. Every card, strip, caption and end card draws in the colors, font, logo and
   contact lines of one brand. A starter brand is built in and can't be deleted.
   Brands live on this device only. Each project remembers which brand it was made with. */
(() => {
  const QC = window.QC = window.QC || {};
  const KEY = 'qcp.brands.v1';
  const BM = { id: 'bm', name: 'My brand', tagline: '', owner: '', phone: '', handle: '', site: '', addr: '', llc: '', main: '#c9a84c', second: '#3a86ff', dark: '#0b0a14', font: 'nun', logo: 'initials', fixed: true };
  const FONTS = {
    cin: ['Classic', 'Cinzel,Georgia,serif', '700'],
    bar: ['Bold', '"Barlow Condensed","Arial Narrow",sans-serif', '700'],
    nun: ['Round', '"Nunito Sans",system-ui,sans-serif', '900'],
    pac: ['Script', 'Pacifico,"Brush Script MT",cursive', '400'],
    geo: ['Serif', 'Georgia,"Times New Roman",serif', '700']
  };
  /* Ready-made styles: generic starting points, named as styles, not anyone's brand. */
  const STYLES = [
    { id: 'gold', name: 'Gold classic', main: '#c9a84c', second: '#7a5ce0', dark: '#0b0a0f', font: 'cin' },
    { id: 'neon', name: 'Neon night', main: '#35e0ff', second: '#c03cff', dark: '#07060f', font: 'bar' },
    { id: 'clean', name: 'Clean blue', main: '#3a86ff', second: '#14b8a6', dark: '#0d1b2a', font: 'nun' },
    { id: 'sunset', name: 'Sunset script', main: '#ff7a59', second: '#1d6fa3', dark: '#1a0f14', font: 'pac' },
    { id: 'red', name: 'Bold red', main: '#ef3b2d', second: '#f5b700', dark: '#0c0c0c', font: 'bar' },
    { id: 'forest', name: 'Forest', main: '#7fb069', second: '#d9a441', dark: '#13201a', font: 'geo' }
  ];
  const SWATCH = ['#c9a84c', '#e6c875', '#ff7a59', '#ef3b2d', '#ff4f9a', '#c03cff', '#7a5ce0', '#3a86ff', '#35e0ff', '#14b8a6', '#7fb069', '#ffffff'];
  const DARKS = ['#0b0a0f', '#000000', '#13201a', '#0d1b2a', '#1a0f14', '#221a33'];

  let db = null;
  function load() {
    let d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!d || !Array.isArray(d.list)) d = { list: [], use: 'bm', seen: false, v: 2 };
    if (!d.list.some(b => b.id === 'bm')) d.list.unshift({ ...BM });
    d.list = d.list.map(b => (b.id === 'bm' ? { ...BM, ...b, fixed: true, id: 'bm' } : b));
    if (!d.v) { // once per device: a starter brand still in the first pink colors moves to today's; colors someone picked stay
      const s = d.list.find(b => b.id === 'bm');
      if (s && s.main === '#ff4f9a' && s.second === '#35e0ff' && s.dark === '#0b0a14') Object.assign(s, { main: BM.main, second: BM.second });
      d.v = 2;
    }
    if (!d.list.some(b => b.id === d.use)) d.use = 'bm';
    db = d;
  }
  let memOnly = false; // no storage at all (some private windows): keep brands for this visit only
  try { localStorage.setItem('qcp.probe', '1'); localStorage.removeItem('qcp.probe'); } catch (e) { memOnly = true; }
  function save() { if (memOnly) return true; try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; } }
  load();

  /* colors */
  const hex = h => { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
  const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  const lum = h => { const c = hex(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const onColor = h => (lum(h) > 0.35 ? '#140f02' : '#ffffff');

  /* logos: an image per brand, loaded once; 'initials' draws a monogram */
  const imgs = {}, waiters = new Set();
  function logoImg(b) {
    const src = b.logo === 'default' ? 'logo.png' : b.logo && b.logo.startsWith('data:') ? b.logo : null;
    if (!src) return null;
    if (!imgs[src]) { const i = new Image(); i.onload = () => waiters.forEach(f => f()); i.src = src; imgs[src] = i; }
    return imgs[src];
  }
  const initials = b => (String(b.name || 'Q').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('') || 'Q').toUpperCase();

  const uid = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const B = QC.brand = {
    BM, FONTS, STYLES, SWATCH, DARKS, mix, rgba, onColor, initials, logoImg,
    list: () => db.list,
    get: id => db.list.find(b => b.id === id) || db.list.find(b => b.id === 'bm'),
    inUse: () => B.get(db.use),
    useId: () => db.use,
    use(id) { if (db.list.some(b => b.id === id)) { db.use = id; save(); B.emit(); } },
    seen: () => !!db.seen,
    markSeen() { db.seen = true; save(); },
    put(b) { // add or update; returns false if the device is out of room (big logo)
      const old = JSON.stringify(db);
      if (!b.id) b.id = uid();
      const i = db.list.findIndex(x => x.id === b.id);
      if (i >= 0) db.list[i] = b.id === 'bm' ? { ...b, fixed: true } : b; else db.list.push(b);
      if (!save()) { db = JSON.parse(old); return false; }
      B.emit(); return b.id;
    },
    dup(id) { const s = B.get(id), c = { ...s, id: uid(), name: s.name + ' copy', fixed: false }; if (c.logo === 'default') c.logo = 'default'; return B.put(c); },
    remove(id) { if (id === 'bm') return false; db.list = db.list.filter(b => b.id !== id); if (db.use === id) db.use = 'bm'; save(); B.emit(); return true; },
    fromStyle(sid) { const s = STYLES.find(x => x.id === sid) || STYLES[0]; return { name: '', tagline: '', owner: '', phone: '', handle: '', site: '', main: s.main, second: s.second, dark: s.dark, font: s.font, logo: 'initials', style: s.id }; },
    font: b => FONTS[b.font] || FONTS.cin,
    /* words that templates default to: the studio's own lines become this brand's */
    fill(v, b) {
      if (!b || b.id === 'bm') return v;
      if (v === BM.owner) return b.owner || b.tagline || '';
      if (v === BM.name) return b.name || '';
      return v;
    },
    onLogo(f) { waiters.add(f); },
    subs: new Set(), on(f) { B.subs.add(f); }, emit() { B.subs.forEach(f => f()); },
    reload: load
  };
})();
