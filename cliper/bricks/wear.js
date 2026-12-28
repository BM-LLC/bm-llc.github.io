/* Brick: wear. Draws three 9:16 posts wearing one brand (its card, a video cover, its end card),
   so people see their own look before they add a clip. Uses the brand card and the looks the videos use. */
(() => {
  const QC = window.QC, B = QC.brand, C = QC.cards, W = 1080, H = 1920;
  const KINDS = [['card', 'Title'], ['cover', 'Video'], ['end', 'End']];
  /* stage light standing in for a clip */
  function light(x, b) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, B.mix(b.dark, '#000000', 0.35)); g.addColorStop(0.62, B.mix(b.dark, b.second, 0.35)); g.addColorStop(1, '#050507');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    [[0.16, b.main, 0.5], [0.84, b.second, 0.55], [0.5, '#ffffff', 0.2]].forEach(([at, c, a]) => {
      const X = W * at, to = W * (1 - at), y = H * 0.8, beam = x.createLinearGradient(X, 0, to, y);
      beam.addColorStop(0, B.rgba(c, a)); beam.addColorStop(1, B.rgba(c, 0));
      x.save(); if ('filter' in x) x.filter = 'blur(26px)'; x.fillStyle = beam; x.beginPath(); x.moveTo(X - 40, -40); x.lineTo(X + 40, -40); x.lineTo(to + 330, y); x.lineTo(to - 330, y); x.fill(); x.restore();
    });
    const f = x.createRadialGradient(W / 2, H * 0.78, 0, W / 2, H * 0.78, W * 0.8); f.addColorStop(0, B.rgba(b.main, 0.3)); f.addColorStop(1, B.rgba(b.main, 0)); x.fillStyle = f; x.fillRect(0, 0, W, H);
  }
  let pad;
  function draw(cv, b, kind) {
    const w = cv.width = 360, h = cv.height = 640, x = cv.getContext('2d');
    if (kind === 'card') { x.setTransform(1, 0, 0, 1, 0, 0); return QC.brandScreen.card(x, w, h, b); }
    pad = pad || document.createElement('canvas');
    const t = QC.templates.find(q => q.id === 'hook') || QC.templates[0];
    const d = { ...t, brandObj: b, brand: b.id, shape: '916', title: 'This one is for you', line2: '', caption: 'and it looks like you', capStyle: 'pop', capWord: 4, parts: ['head', 'cap'], mark: false, endKind: 'social', endText: 'Follow for more', endLine: '' };
    if (kind === 'cover') { const u = document.createElement('canvas'); u.width = W; u.height = H; light(u.getContext('2d'), b); x.drawImage(u, 0, 0, w, h); }
    C.render(pad, d, kind === 'end' ? 'end' : 'all', { t: 9, bg: 'clear' });
    const z = 1.14; x.drawImage(pad, -w * (z - 1) / 2, -h * (z - 1) * 0.36, w * z, h * z); // a touch closer, so the words read at this size
  }
  QC.wear = {
    html: () => KINDS.map(([k, n]) => `<button class="wp" data-wear="${k}" aria-label="${n}: change your brand"><canvas data-wearcv="${k}"></canvas></button>`).join(''),
    draw(root, b) { root.querySelectorAll('[data-wearcv]').forEach(cv => draw(cv, b, cv.dataset.wearcv)); }
  };
})();
