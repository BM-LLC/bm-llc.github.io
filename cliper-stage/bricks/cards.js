/* Brick: brand cards. Draws every Barrington Music template piece on a canvas,
   so what you see is exactly what saves. Used by clipER, and later by any app
   that needs a title card, name strip, series tag, captions or end card.
   House style: DIN Condensed gold-glow series tag, Avenir Next Heavy 3D name strip,
   Cinzel title with gold caps line and thin gold border, gold logo end card,
   play-along letterhead. Gold + white = education, black + purple = creative. */
(() => {
  const QC = window.QC = window.QC || {};
  const logo = new Image(); logo.src = 'logo.png';
  const F = {
    din: '"DIN Condensed","Barlow Condensed","Arial Narrow",sans-serif',
    avn: '"Avenir Next","Nunito Sans",system-ui,sans-serif',
    cin: 'Cinzel,Georgia,serif',
    script: 'Pacifico,"Brush Script MT",cursive',
    geo: 'Georgia,"Times New Roman",serif',
    hel: '"Helvetica Neue",Helvetica,Arial,sans-serif',
    mono: '"Courier New",Courier,ui-monospace,monospace',
    sans: '"Avenir Next","Helvetica Neue","Nunito Sans",system-ui,sans-serif'
  };
  let GOLD = '#c9a84c', GOLD2 = '#e6c875', DGOLD = '#8a6d24', VIOLET = '#7a5ce0', INK = '#0b0a0f';
  const CREAM = '#fbf8f0';
  let GL = '201,168,76', GL2 = '230,200,117', PURP1 = '#4b2a7a', PURP2 = '#120a1e', PGLOW = '#9b7bff', PLUMA = 'rgba(42,22,64,.92)',
    ONG = '#140f02', TDARK = '#1a1405', TMID = '#5b4a1a', GOLDL = '#c9a84c', FW = '700', BR = null;
  const SIZES = { '916': [1080, 1920], '169': [1920, 1080], '45': [1080, 1350], '11': [1080, 1080] };
  let STUDIO = { name: 'Barrington Music', phone: '401-247-0008', site: 'barringtonmusicri.com', llc: 'Barrington Music LLC', addr: '33 Kent St STE G · Barrington, RI', tagline: 'Fostering Talent & Potential' };
  const CIN0 = F.cin;
  /* Point every color, the title font, the logo and the contact lines at one brand kit (see brand.js).
     Barrington Music keeps its exact house values. */
  function applyBrand(d) {
    const QB = QC.brand; if (!QB) return;
    const b = d && d.brandObj || QB.get(d && d.brand || QB.useId()); BR = b;
    STUDIO = { name: b.name || '', phone: b.phone || '', site: b.site || '', llc: b.llc || b.name || '', addr: b.addr || '', tagline: b.tagline || '' };
    const f = QB.font(b); F.cin = b.id === 'bm' ? CIN0 : f[1]; FW = b.id === 'bm' ? '700' : f[2];
    if (b.id === 'bm') {
      GOLD = '#c9a84c'; GOLD2 = '#e6c875'; DGOLD = '#8a6d24'; VIOLET = '#7a5ce0'; INK = '#0b0a0f'; GL = '201,168,76'; GL2 = '230,200,117';
      PURP1 = '#4b2a7a'; PURP2 = '#120a1e'; PGLOW = '#9b7bff'; PLUMA = 'rgba(42,22,64,.92)'; ONG = '#140f02'; TDARK = '#1a1405'; TMID = '#5b4a1a'; GOLDL = GOLD; return;
    }
    const m = QB.mix, rgb = h => QB.rgba(h, 1).slice(5, -3);
    GOLD = b.main; GOLD2 = m(b.main, '#ffffff', 0.35); DGOLD = m(b.main, '#000000', 0.45); VIOLET = b.second; INK = b.dark;
    GL = rgb(GOLD); GL2 = rgb(GOLD2); PURP1 = m(b.second, '#000000', 0.45); PURP2 = m(b.second, '#000000', 0.86); PGLOW = m(b.second, '#ffffff', 0.3);
    PLUMA = QB.rgba(m(b.second, '#000000', 0.72), 0.92); ONG = QB.onColor(GOLD); TDARK = m(GOLD, '#000000', 0.85); TMID = m(GOLD, '#000000', 0.6);
    GOLDL = QB.onColor(GOLD) === '#140f02' ? m(GOLD, '#000000', 0.42) : GOLD; // main color dark enough to read on a light card
  }

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = t => 1 - Math.pow(1 - clamp(t), 3);
  const sp = (x, px) => { if ('letterSpacing' in x) x.letterSpacing = px + 'px'; };
  const curLogo = () => (BR && QC.brand ? QC.brand.logoImg(BR) : logo);
  const logoOK = () => { const l = curLogo(); return !!l && l.complete && l.naturalWidth > 0; };
  function fit(x, text, font, size, maxW) { // shrink a line until it fits
    let s = size; x.font = font.replace('#', s);
    while (x.measureText(text).width > maxW && s > size * 0.4) { s *= 0.94; x.font = font.replace('#', s); }
    return s;
  }
  function wrap(x, text, maxW) {
    const out = []; let line = '';
    String(text).split(/\s+/).filter(Boolean).forEach(w => {
      const t = line ? line + ' ' + w : w;
      if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    });
    if (line) out.push(line); return out;
  }
  function rr(x, X, Y, w, h, r) {
    x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
    x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
  }
  function drawLogo(x, cx, cy, d, glow) {
    if (!logoOK()) { // monogram: the brand's initials in a coin of its main color
      x.save(); if (glow) { x.shadowColor = `rgba(${GL2},${glow})`; x.shadowBlur = d * 0.35; }
      x.fillStyle = GOLD; x.beginPath(); x.arc(cx, cy, d / 2, 0, 7); x.fill(); x.shadowBlur = 0;
      x.strokeStyle = GOLD2; x.lineWidth = d * 0.04; x.beginPath(); x.arc(cx, cy, d * 0.42, 0, 7); x.stroke();
      const t = BR && QC.brand ? QC.brand.initials(BR) : 'BM';
      x.fillStyle = ONG; x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, t, `${FW} #px ${F.cin}`, d * 0.42, d * 0.7); x.fillText(t, cx, cy + d * 0.02);
      x.restore(); return;
    }
    const l = curLogo(), r = l.naturalWidth / l.naturalHeight || 1, w = r >= 1 ? d : d * r, h = r >= 1 ? d / r : d;
    x.save(); if (glow) { x.shadowColor = `rgba(${GL2},${glow})`; x.shadowBlur = d * 0.35; }
    x.drawImage(l, cx - w / 2, cy - h / 2, w, h); x.restore();
  }
  // gold logo turning like a coin (the animated gold logo on the Final Cut end cards)
  function spinLogo(x, cx, cy, d, t, glow) {
    const k = Math.cos(t * 1.6); x.save(); x.translate(cx, cy); x.scale(Math.abs(k) < 0.06 ? 0.06 : Math.abs(k), 1); drawLogo(x, 0, 0, d, glow); x.restore();
  }
  const first = n => String(n || '').trim().split(/\s+/)[0] || '';
  function border(x, W, H, u, a = 1) {
    x.save(); x.globalAlpha *= a; x.strokeStyle = GOLD; x.lineWidth = Math.max(2, 0.35 * u);
    const m = 3 * u; rr(x, m, m, W - 2 * m, H - 2 * m, u); x.stroke(); x.restore();
  }
  function cardBg(x, W, H, pal, light) {
    if (pal === 'purple') {
      const g = x.createRadialGradient(W / 2, H * 0.35, 0, W / 2, H * 0.35, Math.max(W, H) * 0.7);
      g.addColorStop(0, PURP1); g.addColorStop(1, PURP2); x.fillStyle = g;
    } else x.fillStyle = light ? CREAM : INK;
    x.fillRect(0, 0, W, H);
  }

  /* ----- pieces. o = {W,H,u,wide,pal,d (template data),t (seconds, for video)} ----- */

  /* ----- travel look (Davey's Euro Trip): Mediterranean blue, sunset coral, sand. No studio branding. ----- */
  const SEA = '#0b3c5d', SEA2 = '#1d6fa3', CORAL = '#ff7a59', SAND = '#f6e3b4';
  function tripBg(x, W, H, t, night) {
    const g = x.createLinearGradient(0, 0, 0, H);
    if (night) { g.addColorStop(0, '#050816'); g.addColorStop(1, '#14204a'); }
    else { g.addColorStop(0, '#ffb36b'); g.addColorStop(0.45, CORAL); g.addColorStop(0.46, SEA2); g.addColorStop(1, SEA); }
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const u = Math.min(W, H) / 100;
    if (!night) { // sun on the horizon and soft waves
      x.save(); x.globalAlpha = 0.9; x.fillStyle = '#ffe2a0'; x.beginPath(); x.arc(W / 2, H * 0.45 + (1 - ease(t / 1.2)) * 10 * u, 14 * u, Math.PI, 0); x.fill(); x.restore();
      x.save(); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 0.5 * u;
      for (let i = 1; i < 7; i++) { const y = H * 0.46 + i * i * 1.6 * u; x.beginPath(); for (let X = 0; X <= W; X += 4 * u) x.lineTo(X, y + Math.sin(X / (6 * u) + t * 2 + i) * 0.6 * u); x.stroke(); }
      x.restore();
    }
    x.save(); x.strokeStyle = SAND; x.lineWidth = Math.max(2, 0.4 * u); x.setLineDash([2.4 * u, 1.6 * u]); x.globalAlpha = ease(t / 0.6);
    rr(x, 3 * u, 3 * u, W - 6 * u, H - 6 * u, 2 * u); x.stroke(); x.restore(); // postcard stamp edge
  }
  function tripText(x, o, txt, font, size, y, color, maxW) {
    const s = fit(x, txt, font, size, maxW || o.W - 14 * o.u); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 1.2 * o.u; x.fillText(txt, o.W / 2, y); x.shadowBlur = 0; return s;
  }
  function tripTitle(x, o) {
    const { W, H, u, d, t } = o; tripBg(x, W, H, t);
    x.globalAlpha = ease((t - 0.2) / 0.5); x.font = `700 ${4.4 * u}px ${F.din}`; sp(x, 0.8 * u);
    tripText(x, o, (d.tag || '').toUpperCase(), `700 #px ${F.din}`, 4.4 * u, H * 0.2, '#fff'); sp(x, 0);
    x.globalAlpha = ease((t - 0.5) / 0.6);
    tripText(x, o, d.title || '', `400 #px ${F.script}`, 12 * u, H * 0.3 + (1 - ease((t - 0.5) / 0.6)) * 3 * u, '#fff');
    x.globalAlpha = ease((t - 0.9) / 0.5);
    tripText(x, o, d.line2 || '', `800 #px ${F.avn}`, 4 * u, H * 0.72, SAND);
    x.globalAlpha = 1;
  }
  function port(x, o) {
    const { W, H, u, d, t } = o; tripBg(x, W, H, t);
    x.globalAlpha = ease(t / 0.4);
    x.fillStyle = 'rgba(11,60,93,.55)'; const bw = 30 * u, bh = 9 * u; rr(x, W / 2 - bw / 2, H * 0.2 - bh / 2, bw, bh, bh / 2); x.fill();
    sp(x, 0.8 * u); tripText(x, o, (d.day || 'Day 1').toUpperCase(), `700 #px ${F.din}`, 5 * u, H * 0.2, SAND, bw - 4 * u); sp(x, 0);
    x.globalAlpha = ease((t - 0.3) / 0.6);
    tripText(x, o, d.port || '', `400 #px ${F.script}`, 14 * u, H * 0.32 + (1 - ease((t - 0.3) / 0.6)) * 3 * u, '#fff');
    x.globalAlpha = ease((t - 0.8) / 0.5);
    if (d.portLine) tripText(x, o, d.portLine, `800 #px ${F.avn}`, 4 * u, H * 0.72, SAND);
    x.globalAlpha = 1;
  }
  function nye(x, o) {
    const { W, H, u, d, t } = o; tripBg(x, W, H, t, true);
    const bursts = [[0.25, 0.22, CORAL, 0], [0.72, 0.18, SAND, 0.4], [0.5, 0.33, '#7fd1ff', 0.8], [0.18, 0.4, '#ffd36b', 1.2], [0.84, 0.38, '#ff9ad1', 1.6]];
    bursts.forEach(([bx, by, col, delay]) => {
      const k = ((t - delay) % 2.2 + 2.2) % 2.2 / 1.6, r = ease(k) * 12 * u; if (t < delay && o.video) return;
      x.save(); x.globalAlpha = o.video ? Math.max(0, 1 - k) : 0.9; x.strokeStyle = col; x.lineWidth = 0.5 * u;
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; x.beginPath(); x.moveTo(bx * W + Math.cos(a) * r * 0.35, by * H + Math.sin(a) * r * 0.35); x.lineTo(bx * W + Math.cos(a) * (o.video ? r : 12 * u), by * H + Math.sin(a) * (o.video ? r : 12 * u)); x.stroke(); }
      x.restore();
    });
    x.globalAlpha = ease(t / 0.5);
    tripText(x, o, 'Happy New Year', `400 #px ${F.script}`, 12 * u, H * 0.55, '#fff');
    x.globalAlpha = ease((t - 0.4) / 0.5);
    tripText(x, o, String(d.year || '2027'), `900 #px ${F.avn}`, 16 * u, H * 0.68, '#ffd36b');
    x.globalAlpha = ease((t - 0.8) / 0.5);
    tripText(x, o, d.nyePlace || '', `800 #px ${F.avn}`, 4 * u, H * 0.8, SAND);
    x.globalAlpha = 1;
  }
  function tripEnd(x, o) {
    const { W, H, u, d, t } = o; tripBg(x, W, H, t);
    x.globalAlpha = ease(t / 0.5);
    tripText(x, o, d.endText || 'Ciao for now', `400 #px ${F.script}`, 11 * u, H * 0.3, '#fff');
    x.globalAlpha = ease((t - 0.5) / 0.5);
    tripText(x, o, d.endLine || '', `800 #px ${F.avn}`, 3.8 * u, H * 0.72, SAND);
    x.globalAlpha = 1;
  }
  function title(x, o) {
    if (o.pal === 'trip') return tripTitle(x, o);
    const { W, H, u, pal, d, t } = o, light = pal === 'gold';
    cardBg(x, W, H, pal, light); border(x, W, H, u, ease(t / 0.6));
    const cy = H / 2, s = 0.85 + 0.15 * ease(t / 0.7);
    x.globalAlpha = ease(t / 0.5);
    drawLogo(x, W / 2, cy - 17 * u, 28 * u * s, pal === 'purple' || !light ? 0.6 : 0);
    // gold caps line with rules
    const cap = (d.tag || STUDIO.name || '').toUpperCase();
    x.globalAlpha = ease((t - 0.3) / 0.5);
    x.font = `700 ${4.6 * u}px ${F.din}`; sp(x, 1 * u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = light ? GOLDL : GOLD;
    const cw = x.measureText(cap).width, ry = cy + 1.5 * u, rl = 8 * u * ease((t - 0.3) / 0.6);
    x.fillText(cap, W / 2, ry); sp(x, 0);
    x.fillRect(W / 2 - cw / 2 - 2 * u - rl, ry - 0.15 * u, rl, 0.3 * u); x.fillRect(W / 2 + cw / 2 + 2 * u, ry - 0.15 * u, rl, 0.3 * u);
    // Cinzel title
    x.globalAlpha = ease((t - 0.6) / 0.6);
    const lift = (1 - ease((t - 0.6) / 0.6)) * 2 * u;
    const ts = fit(x, d.title || ' ', `${FW} #px ${F.cin}`, 8.5 * u, W - 16 * u);
    x.fillStyle = light ? TDARK : GOLD2;
    if (!light) { x.shadowColor = `rgba(${GL},.5)`; x.shadowBlur = 2 * u; }
    x.fillText(d.title || '', W / 2, cy + 11 * u + lift); x.shadowBlur = 0;
    if (d.line2 && d.showLine2) {
      x.font = `800 ${3.6 * u}px ${F.avn}`; x.fillStyle = light ? TMID : '#fff';
      x.fillText(d.line2, W / 2, cy + 11 * u + ts * 0.9 + lift);
    }
    x.globalAlpha = 1;
  }
  function end(x, o) {
    if (o.pal === 'trip') return tripEnd(x, o);
    if (o.d.endKind === 'book' || o.d.endKind === 'phone') return fcEnd(x, o);
    if (o.d.endKind === 'social') return socialEnd(x, o);
    const { W, H, u, pal, t } = o;
    cardBg(x, W, H, pal === 'purple' ? 'purple' : 'ink', false); border(x, W, H, u, ease(t / 0.6));
    const pulse = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.6));
    x.globalAlpha = ease(t / 0.5);
    drawLogo(x, W / 2, H / 2 - 9 * u, 32 * u * (0.88 + 0.12 * ease(t / 0.7)), pulse);
    x.globalAlpha = ease((t - 0.5) / 0.5);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const l1 = STUDIO.phone || (STUDIO.site ? '' : STUDIO.name), l2 = STUDIO.site || (STUDIO.phone ? '' : STUDIO.tagline);
    if (l1) { fit(x, l1, `800 #px ${F.avn}`, 4.6 * u, W - 12 * u); x.fillStyle = '#fff'; x.fillText(l1, W / 2, H / 2 + 12 * u); }
    if (l2) { fit(x, l2, `800 #px ${F.avn}`, 3.9 * u, W - 12 * u); x.fillStyle = GOLD2; x.fillText(l2, W / 2, H / 2 + (l1 ? 18 : 12) * u); }
    x.globalAlpha = 1;
  }
  function tag(x, o) {
    const { W, H, u, wide, pal, d, t } = o; if (!d.tag) return;
    x.save(); x.globalAlpha = ease(t / 0.5);
    x.font = `700 ${8 * u}px ${F.din}`; sp(x, 0); x.textBaseline = 'top'; // Final Cut: DIN Condensed Bold, tracking 0
    x.textAlign = wide ? 'left' : 'center';
    const X = wide ? 4 * W / 100 : W / 2, Y = wide ? 5 * H / 100 : 5.5 * H / 100;
    const glow = pal === 'purple' ? [PGLOW, '#ffffff'] : pal === 'trip' ? ['rgba(255,122,89,.95)', '#ffffff'] : [`rgba(${GL},.95)`, GOLD2];
    if (pal !== 'trip' && pal !== 'purple') { x.fillStyle = DGOLD; x.fillText(d.tag, X + 0.35 * u, Y + 0.35 * u); } // Basic 3D depth
    x.fillStyle = glow[1];
    x.shadowColor = glow[0]; x.shadowBlur = 3.5 * u; x.fillText(d.tag, X, Y);
    x.shadowBlur = 1.4 * u; x.fillText(d.tag, X, Y);
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 0.5 * u; x.fillText(d.tag, X, Y);
    x.restore();
  }
  function strip(x, o) { // two-line name strip with logo badge
    const { W, H, u, wide, pal, d, t } = o;
    if (pal === 'trip') { // location strip: port and day on a sea-blue pill, no logo
      const slide = (1 - ease(t / 0.5)) * -40 * u, X = 5 * u, by = H - (wide ? 12 : 16) * H / 100;
      x.save(); x.globalAlpha = ease(t / 0.4); x.translate(slide, 0);
      const l1 = d.port || '', l2 = d.day || '';
      x.font = `400 ${6.4 * u}px ${F.script}`; const w1 = x.measureText(l1).width; x.font = `800 ${3.4 * u}px ${F.avn}`; const w2 = x.measureText(l2.toUpperCase()).width;
      const tw = Math.min(Math.max(w1, w2), W - 14 * u), bh = 15 * u;
      x.fillStyle = 'rgba(11,60,93,.88)'; x.strokeStyle = SAND; x.lineWidth = Math.max(2, 0.3 * u); rr(x, X, by - bh, tw + 6 * u, bh, 2 * u); x.fill(); x.stroke();
      x.fillStyle = CORAL; rr(x, X, by - bh, 1.2 * u, bh, 0.6 * u); x.fill();
      x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = SAND; sp(x, 0.4 * u); x.fillText(l2.toUpperCase(), X + 3 * u, by - bh + 5 * u); sp(x, 0);
      fit(x, l1, `400 #px ${F.script}`, 6.4 * u, W - 14 * u); x.fillStyle = '#fff'; x.fillText(l1, X + 3 * u, by - 2.8 * u);
      x.restore(); return;
    }
    if (d.ltStyle === 'name') return nameStrip(x, o);
    const slide = (1 - ease(t / 0.5)) * -40 * u;
    x.save(); x.globalAlpha = ease(t / 0.4); x.translate(slide, 0);
    const X = 5 * u, by = H - (wide ? 12 : 16) * H / 100, b = 12 * u;
    x.font = `900 ${6.4 * u}px ${F.avn}`; const w1 = x.measureText(d.title || '').width;
    x.font = `800 ${3.6 * u}px ${F.avn}`; const w2 = x.measureText(d.line2 || '').width;
    const tw = Math.min(Math.max(w1, w2), W - X - b - 10 * u), tx = X + b + 2.4 * u;
    if (pal === 'purple') {
      x.fillStyle = PLUMA; x.strokeStyle = GOLD; x.lineWidth = Math.max(2, 0.3 * u);
      rr(x, X - 1.6 * u, by - b - 1.6 * u, b + tw + 6 * u, b + 3.2 * u, 2 * u); x.fill(); x.stroke();
    }
    drawLogo(x, X + b / 2, by - b / 2, b, 0);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    const s1 = fit(x, d.title || '', `900 #px ${F.avn}`, 6.4 * u, W - tx - 5 * u), y1 = by - b * 0.42;
    if (pal !== 'purple') { // 3D gold extrude
      x.fillStyle = '#000000aa'; x.fillText(d.title || '', tx + 0.9 * u, y1 + 0.9 * u);
      x.fillStyle = DGOLD; x.fillText(d.title || '', tx + 0.5 * u, y1 + 0.5 * u);
      x.fillStyle = GOLD; x.fillText(d.title || '', tx + 0.25 * u, y1 + 0.25 * u);
    } else { x.shadowColor = '#000'; x.shadowBlur = 0.6 * u; }
    x.fillStyle = '#fff'; x.fillText(d.title || '', tx, y1); x.shadowBlur = 0;
    x.font = `800 ${3.6 * u}px ${F.avn}`; x.fillStyle = GOLD2; x.shadowColor = '#000'; x.shadowBlur = 0.6 * u;
    x.fillText(d.line2 || '', tx, y1 + s1 * 0.2 + 4.2 * u);
    x.restore();
  }
  /* words: draws a line (or lines) of words in one of the caption styles, centred on cx,cy.
     hi = index of the highlighted word. Returns the box it used (for tapping and dragging). */
  const CAPF = { pop: ['900 #px ' + F.avn, 7.2], glow: ['700 #px ' + F.din, 8], band: ['900 #px ' + F.avn, 5.6], pill: ['900 #px ' + F.avn, 6.2], clean: ['800 #px ' + F.avn, 6.4] };
  function words(x, o, text, style, cx, cy, scale, hi, maxW) {
    const { u } = o, P = CAPF[style] || CAPF.pop, size = P[1] * u * (scale || 1);
    const list = String(text || '').split(/\s+/).filter(Boolean).map(w => style === 'glow' || style === 'band' ? w.toUpperCase() : w);
    if (!list.length) return null;
    x.save(); x.font = P[0].replace('#', size); if (style === 'glow') sp(x, 0.3 * u);
    const lines = []; let cur = [];
    list.forEach(w => { const t = [...cur, w].join(' '); if (x.measureText(t).width > maxW && cur.length) { lines.push(cur); cur = []; } cur.push(w); });
    if (cur.length) lines.push(cur);
    const lh = size * 1.25, top = cy - (lines.length - 1) * lh / 2;
    let idx = 0, box = [1e9, 1e9, -1e9, -1e9]; x.textBaseline = 'middle'; x.textAlign = 'left';
    lines.forEach((ln, li) => {
      const gap = size * 0.28, ws = ln.map(w => x.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + gap * (ln.length - 1);
      let X = cx - tot / 2; const Y = top + li * lh;
      box = [Math.min(box[0], X - u), Math.min(box[1], Y - size * 0.7), Math.max(box[2], X + tot + u), Math.max(box[3], Y + size * 0.7)];
      ln.forEach((w, wi) => {
        const now = idx === hi, ww = ws[wi];
        x.save();
        if (style === 'pop') { x.fillStyle = now ? GOLD2 : '#fff'; x.shadowColor = now ? `rgba(${GL},.9)` : '#000'; x.shadowBlur = (now ? 1.6 : 0.8) * u; x.fillText(w, X, Y); x.shadowColor = '#000'; x.shadowBlur = 0.6 * u; x.fillText(w, X, Y); }
        if (style === 'glow') { x.fillStyle = now ? '#fff' : GOLD2; x.shadowColor = `rgba(${GL},.95)`; x.shadowBlur = 1.6 * u; x.fillText(w, X, Y); }
        if (style === 'band') { x.fillStyle = now ? GOLD : '#000'; x.fillRect(X - 0.8 * u, Y - size * 0.62, ww + 1.6 * u + (wi < ln.length - 1 ? gap : 0), size * 1.24); x.fillStyle = now ? ONG : '#fff'; x.fillText(w, X, Y); }
        if (style === 'pill') { x.fillStyle = now ? GOLD : VIOLET; rr(x, X - 1.2 * u, Y - size * 0.62, ww + 2.4 * u, size * 1.24, 1.6 * u); x.fill(); x.fillStyle = now ? ONG : '#fff'; x.fillText(w, X, Y); }
        if (style === 'clean') { x.lineWidth = 0.7 * u; x.strokeStyle = '#000'; x.lineJoin = 'round'; x.strokeText(w, X, Y); x.fillStyle = now ? GOLD2 : '#fff'; x.fillText(w, X, Y); }
        x.restore(); X += ww + gap; idx++;
      });
    });
    x.restore();
    return box;
  }
  function captions(x, o) {
    const { W, H, wide, d, t } = o, n = String(d.caption || '').split(/\s+/).filter(Boolean).length;
    const hi = o.video ? Math.min(n - 1, Math.floor(t / 0.45)) : d.capWord;
    return words(x, o, d.caption, d.capStyle || 'pop', W / 2, H - (wide ? 33 : 30) * H / 100, 1, hi, W * 0.86);
  }
  function sticker(x, o, style, text, cx, cy, scale) { // label stickers and the logo badge
    const { u } = o; scale = scale || 1;
    if (style === 'logo') { const d = 20 * u * scale; drawLogo(x, cx, cy, d, 0); return [cx - d / 2, cy - d / 2, cx + d / 2, cy + d / 2]; }
    const size = 4.6 * u * scale; x.save(); x.font = `700 ${size}px ${F.din}`; sp(x, 0.3 * u * scale);
    const tw = x.measureText(text).width, w = tw + 4.8 * u * scale, h = size * 1.6, X = cx - w / 2, Y = cy - h / 2;
    const look = { gold: [GOLD, ONG], live: ['#e8513a', '#fff'], out: ['rgba(0,0,0,.65)', GOLD2], purple: [VIOLET, '#fff'] }[style] || [GOLD, ONG];
    x.fillStyle = look[0]; rr(x, X, Y, w, h, 1.4 * u * scale); x.fill();
    if (style === 'out') { x.strokeStyle = GOLD; x.lineWidth = 0.4 * u * scale; x.stroke(); }
    x.fillStyle = look[1]; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cx, cy + size * 0.06);
    x.restore(); return [X, Y, X + w, Y + h];
  }
  function emoji(x, o, ch, cx, cy, scale) {
    const s = 11 * o.u * (scale || 1); x.save(); x.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, cx, cy); x.restore(); return [cx - s * 0.6, cy - s * 0.6, cx + s * 0.6, cy + s * 0.6];
  }
  function mark(x, o) {
    const { W, H, u, wide, d, t } = o;
    if (d.markStyle === 'bio' || d.markStyle === 'faint') { // Final Cut: logo bottom-left, 30% wide (bio) or faint (lessons), fades in
      const big = d.markStyle === 'bio', s = (big ? (wide ? 20 : 30) : (wide ? 12 : 16)) * (wide ? H : W) / 100, a = (big ? 0.9 : 0.3) * ease((o.video ? t : 9) / 1);
      const right = !big || wide; // the bio logo sits bottom left on a vertical video; elsewhere it moves right, clear of the name strip
      x.save(); x.globalAlpha = a; drawLogo(x, right ? W - 3 * W / 100 - s / 2 : 3 * W / 100 + s / 2, H - 3 * H / 100 - s / 2, s, 0); x.restore(); return;
    }
    x.save(); x.globalAlpha = 0.75; drawLogo(x, W - 3 * W / 100 - 4.5 * u, wide ? 4 * H / 100 + 4.5 * u : H - 3 * H / 100 - 4.5 * u, 9 * u, 0); x.restore(); }
  /* Final Cut "Lower Third 3D" for bios and performances: name in caps, Avenir Next Heavy, white with a drop shadow,
     smaller second line in a bar under it. Eases in over 1.5 s like the Final Cut title. */
  function nameStrip(x, o) {
    const { W, H, u, wide, d, t } = o, a = ease(t / 1.5);
    const name = (d.title || '').toUpperCase(), sub = (d.line2 || '').toUpperCase();
    const X = 6 * W / 100, maxW = W * (wide ? 0.6 : 0.86), base = H * (wide ? 0.78 : 0.62);
    x.save(); x.globalAlpha = a; x.translate((1 - a) * -6 * u, 0); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    const s1 = fit(x, name, `900 #px ${F.avn}`, (wide ? 6 : 5.4) * u, maxW); const w1 = x.measureText(name).width;
    let w2 = 0, s2 = 0;
    if (sub) { s2 = fit(x, sub, `800 #px ${F.avn}`, (wide ? 3.2 : 2.9) * u, maxW - 3 * u); w2 = x.measureText(sub).width; }
    const y1 = base, bh = s2 * 1.75, by = y1 + s1 * 0.32;
    if (sub) { // the bar
      x.fillStyle = GOLD; rr(x, X - 1.2 * u, by, Math.max(w2 + 3.4 * u, w1 * 0.55), bh, 0.5 * u); x.fill();
      x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(X - 1.2 * u, by + bh - 0.35 * u, Math.max(w2 + 3.4 * u, w1 * 0.55), 0.35 * u);
      x.font = `800 ${s2}px ${F.avn}`; x.fillStyle = ONG; x.fillText(sub, X + 0.5 * u, by + bh * 0.7);
    }
    x.font = `900 ${s1}px ${F.avn}`;
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillText(name, X + 0.5 * u, y1 + 0.5 * u); // 3D depth
    x.shadowColor = '#000'; x.shadowBlur = 0.6 * u; x.shadowOffsetX = 0.35 * u; x.shadowOffsetY = 0.35 * u; // drop shadow down-right
    x.fillStyle = '#fff'; x.fillText(name, X, y1);
    x.restore();
  }
  /* Final Cut end cards: the gold logo turning on black, then the lines under it.
     book: "Book a lesson with …" (Helvetica Neue Bold, white) and the booking link (Helvetica Neue Medium, gold).
     phone: phone number and site in Avenir Next Heavy. */
  function fcEnd(x, o) {
    const { W, H, u, wide, d, t } = o;
    const g = x.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.7); g.addColorStop(0, '#14110a'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const book = d.endKind === 'book', ls = wide ? H * 0.5 : W * 0.62, cy = H * (wide ? 0.4 : 0.42);
    x.globalAlpha = ease(t / 0.6); spinLogo(x, W / 2, cy, ls, o.video ? t : 0, 0.45);
    x.globalAlpha = ease((t - 0.5) / 0.5); x.textAlign = 'center'; x.textBaseline = 'middle';
    const ty = H * (wide ? 0.8 : 0.78), maxW = W * 0.9;
    if (book) {
      const l1 = d.endText || ('Book a lesson with ' + first(d.title)).trim(), site = STUDIO.site ? STUDIO.site + (BR && BR.id === 'bm' ? '/bookonline' : '') : '', l2 = d.endLine || site;
      const s1 = fit(x, l1, `700 #px ${F.hel}`, (wide ? 5.4 : 6.2) * u, maxW); x.fillStyle = '#fff'; x.fillText(l1, W / 2, ty);
      if (l2) { fit(x, l2, `500 #px ${F.hel}`, (wide ? 3.9 : 4.4) * u, maxW); x.fillStyle = BR && BR.id === 'bm' ? '#dbb86b' : GOLD2; x.fillText(l2, W / 2, ty + s1 * 1.05); }
    } else {
      const l1 = STUDIO.phone || STUDIO.name, l2 = STUDIO.site || STUDIO.tagline;
      const s1 = fit(x, l1 || '', `900 #px ${F.avn}`, (wide ? 5.6 : 6.4) * u, maxW); x.fillStyle = '#fff'; x.fillText(l1 || '', W / 2, ty);
      if (l2) { fit(x, l2, `900 #px ${F.avn}`, (wide ? 4 : 4.6) * u, maxW); x.fillStyle = GOLD2; x.fillText(l2, W / 2, ty + s1 * 1.05); }
    }
    x.globalAlpha = 1;
  }
  // intro bumper (bio): the gold logo turning in on black
  function intro(x, o) {
    const { W, H, wide, t } = o; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const s = (wide ? H * 0.55 : W * 0.66) * (0.7 + 0.3 * ease(t / 1.2));
    x.globalAlpha = ease(t / 0.8) * (o.video ? 1 - clamp((t - 2) / 0.5) : 1); spinLogo(x, W / 2, H / 2, s, o.video ? t * 1.3 : 0, 0.5); x.globalAlpha = 1;
  }
  // bloopers label on the last piece of a performance
  function bloop(x, o) {
    const { W, H, u, t, d } = o, txt = (d.bloopText || 'BLOOPERS').toUpperCase();
    x.save(); x.globalAlpha = ease(t / 0.4); x.font = `700 ${7 * u}px ${F.din}`; x.textAlign = 'center'; x.textBaseline = 'top';
    x.fillStyle = DGOLD; x.fillText(txt, W / 2 + 0.3 * u, 6 * H / 100 + 0.3 * u);
    x.fillStyle = GOLD2; x.shadowColor = `rgba(${GL},.95)`; x.shadowBlur = 3 * u; x.fillText(txt, W / 2, 6 * H / 100); x.shadowBlur = 0; x.fillText(txt, W / 2, 6 * H / 100);
    x.restore();
  }
  /* Socials: headline pieces for short vertical videos. One look per template, all editable words,
     colors from the brand in use. Works in any shape. */
  function head(x, o) {
    const { W, H, u, wide, d, t } = o, look = d.look2 || 'hook', txt = d.title || '', sub = d.line2 || '';
    if (!txt && !sub) return;
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
    const a = ease(t / 0.35); x.globalAlpha = a;
    if (look === 'hook') { // big bold words up top, thick outline, one word in the brand color
      const words = txt.split(/\s+/).filter(Boolean), hi = Math.max(0, Math.min(words.length - 1, d.hiWord == null ? words.length - 1 : d.hiWord));
      const size = (wide ? 7.5 : 9) * u * (0.92 + 0.08 * a), maxW = W * 0.88; x.font = `900 ${size}px ${F.sans}`; x.lineJoin = 'round';
      const lines = []; let cur = [];
      words.forEach((w, i) => { const tt = [...cur.map(c => c.w), w].join(' '); if (x.measureText(tt).width > maxW && cur.length) { lines.push(cur); cur = []; } cur.push({ w, i }); });
      if (cur.length) lines.push(cur);
      const lh = size * 1.08, top = H * (wide ? 0.16 : 0.15);
      lines.forEach((ln, li) => {
        const gap = size * 0.25, ws = ln.map(c => x.measureText(c.w.toUpperCase()).width), tot = ws.reduce((p, q) => p + q, 0) + gap * (ln.length - 1);
        let X = W / 2 - tot / 2; const Y = top + li * lh;
        ln.forEach((c, k) => { const w = c.w.toUpperCase(); x.textAlign = 'left';
          x.lineWidth = size * 0.16; x.strokeStyle = '#000'; x.strokeText(w, X, Y);
          x.fillStyle = c.i === hi ? GOLD : '#fff'; x.fillText(w, X, Y); X += ws[k] + gap; });
      });
      if (sub) { x.textAlign = 'center'; fit(x, sub, `800 #px ${F.sans}`, 3.6 * u, maxW); x.fillStyle = '#fff'; x.shadowColor = '#000'; x.shadowBlur = 0.8 * u; x.fillText(sub, W / 2, top + lines.length * lh + 1 * u); }
    } else if (look === 'neon') { // glowing sign in the brand colors, gentle flicker in
      const fl = o.video && t < 0.6 ? (Math.sin(t * 60) > 0 ? 1 : 0.35) : 1; x.globalAlpha = a * fl;
      const Y = H * (wide ? 0.2 : 0.2), s1 = fit(x, txt, `400 #px ${F.script}`, (wide ? 9 : 11) * u, W * 0.86);
      x.fillStyle = '#fff'; x.shadowColor = GOLD; x.shadowBlur = 3.5 * u; x.fillText(txt, W / 2, Y); x.shadowBlur = 1.4 * u; x.fillText(txt, W / 2, Y);
      if (sub) { fit(x, sub.toUpperCase(), `700 #px ${F.din}`, 4.2 * u, W * 0.8); sp(x, 0.6 * u); x.shadowColor = VIOLET; x.shadowBlur = 2.4 * u; x.fillStyle = '#fff'; x.fillText(sub.toUpperCase(), W / 2, Y + s1 * 0.85); sp(x, 0); }
    } else if (look === 'clean') { // small label, title and a thin rule, lower left
      x.textAlign = 'left'; x.textBaseline = 'alphabetic'; const X = 7 * W / 100, base = H * (wide ? 0.86 : 0.87), maxW = W * 0.8;
      if (sub) { x.font = `700 ${2.8 * u}px ${F.sans}`; sp(x, 0.5 * u); x.fillStyle = GOLD; x.fillText(sub.toUpperCase(), X, base - 9 * u); sp(x, 0); }
      const s1 = fit(x, txt, `800 #px ${F.sans}`, (wide ? 6 : 7) * u, maxW); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 1.2 * u; x.fillText(txt, X, base); x.shadowBlur = 0;
      x.fillStyle = GOLD; x.fillRect(X, base + 2 * u, Math.min(x.measureText(txt).width, maxW) * ease(t / 0.6), Math.max(2, 0.4 * u)); void s1;
    } else if (look === 'tape') { // home-video look: REC dot, time stamp, chunky mono title
      x.textBaseline = 'top'; x.textAlign = 'left'; x.font = `700 ${3.6 * u}px ${F.mono}`; x.shadowColor = '#000'; x.shadowBlur = 0.4 * u;
      if (!o.video || Math.floor(t * 1.6) % 2 === 0) { x.fillStyle = '#ff3b3b'; x.beginPath(); x.arc(6 * u, 6.5 * u, 1.3 * u, 0, 7); x.fill(); }
      x.fillStyle = '#fff'; x.fillText('REC', 8.6 * u, 4.8 * u);
      x.textAlign = 'right'; x.textBaseline = 'bottom'; x.fillText(sub || 'PLAY ▶', W - 5 * u, H - 5 * u);
      x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, txt.toUpperCase(), `700 #px ${F.mono}`, (wide ? 6 : 7) * u, W * 0.86);
      x.fillStyle = '#ffe14a'; x.shadowColor = '#000'; x.shadowBlur = 0; x.fillText(txt.toUpperCase(), W / 2 + 0.4 * u, H * 0.2 + 0.4 * u); x.fillStyle = '#ffe14a';
      x.fillStyle = '#000'; x.globalAlpha = a * 0.6; x.fillText(txt.toUpperCase(), W / 2 + 0.4 * u, H * 0.2 + 0.4 * u); x.globalAlpha = a; x.fillStyle = '#ffe14a'; x.fillText(txt.toUpperCase(), W / 2, H * 0.2);
    }
    x.restore();
  }
  // Socials end card: one line to follow and a handle, on the brand's dark color
  function socialEnd(x, o) {
    const { W, H, u, wide, d, t } = o;
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, INK); g.addColorStop(1, PURP1); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = ease(t / 0.4);
    const l1 = d.endText || 'Follow for more', l2 = d.endLine || STUDIO.site || STUDIO.name || '';
    const s1 = fit(x, l1, `900 #px ${F.sans}`, (wide ? 8 : 9.5) * u, W * 0.86); x.fillStyle = '#fff'; x.fillText(l1, W / 2, H * 0.45);
    if (l2) { x.globalAlpha = ease((t - 0.3) / 0.4); const s2 = fit(x, l2, `800 #px ${F.sans}`, (wide ? 4.5 : 5.2) * u, W * 0.8); const w2 = x.measureText(l2).width;
      x.fillStyle = GOLD; rr(x, W / 2 - w2 / 2 - 3 * u, H * 0.45 + s1 * 0.9 - s2 * 0.8, w2 + 6 * u, s2 * 1.6, s2 * 0.8); x.fill(); x.fillStyle = ONG; x.fillText(l2, W / 2, H * 0.45 + s1 * 0.9); }
    x.globalAlpha = 1;
  }
  function letterhead(x, o) {
    const { W, H, u, d, t } = o, bh = 13 * H / 100, fh = 8 * H / 100;
    x.save(); x.globalAlpha = ease(t / 0.4);
    x.fillStyle = INK; x.fillRect(0, 0, W, bh); x.fillStyle = GOLD; x.fillRect(0, bh, W, Math.max(2, 0.4 * u));
    x.textBaseline = 'middle'; x.textAlign = 'left';
    fit(x, (d.title || '').toUpperCase(), `900 #px ${F.avn}`, 5.2 * u, W * 0.58); x.fillStyle = '#fff'; x.fillText((d.title || '').toUpperCase(), 3 * W / 100, bh / 2);
    x.textAlign = 'right'; fit(x, (STUDIO.name || '').toUpperCase(), `800 #px ${F.avn}`, 2.8 * u, W * 0.36); x.fillText((STUDIO.name || '').toUpperCase(), W - 3 * W / 100, bh / 2 - 1.6 * u);
    x.font = `italic 600 ${2.6 * u}px ${F.geo}`; x.fillStyle = GOLD2; x.fillText(STUDIO.tagline, W - 3 * W / 100, bh / 2 + 1.8 * u);
    x.fillStyle = QC.brand ? QC.brand.rgba(INK, 0.88) : 'rgba(11,10,15,.88)'; x.fillRect(0, H - fh, W, fh);
    x.textAlign = 'center'; x.font = `800 ${2.8 * u}px ${F.avn}`;
    const a = (STUDIO.llc || '') + '   ', b = [STUDIO.addr, STUDIO.phone, STUDIO.addr ? '' : STUDIO.site].filter(Boolean).join(' · '), wa = x.measureText(a).width;
    x.font = `600 ${2.8 * u}px ${F.avn}`; const wb = x.measureText(b).width, sx = W / 2 - (wa + wb) / 2;
    x.textAlign = 'left'; x.font = `800 ${2.8 * u}px ${F.avn}`; x.fillStyle = GOLD2; x.fillText(a, sx, H - fh / 2);
    x.font = `600 ${2.8 * u}px ${F.avn}`; x.fillStyle = '#a9a6b3'; x.fillText(b, sx + wa, H - fh / 2);
    x.restore();
  }
  function countin(x, o) {
    const { W, H, u, t, d } = o, n = o.video ? Math.min(4, 1 + Math.floor(t / 0.75)) : (d.count || 1), r = 11 * u;
    x.save(); x.fillStyle = 'rgba(0,0,0,.8)'; x.beginPath(); x.arc(W / 2, H / 2, r, 0, 7); x.fill();
    x.lineWidth = u; x.strokeStyle = GOLD; x.stroke();
    x.fillStyle = '#fff'; x.font = `900 ${12 * u}px ${F.avn}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), W / 2, H / 2 + u * 0.6);
    x.restore();
  }

  /* Which pieces each template has, and what an "All overlays" frame stacks. */
  const PIECES = {
    title: { name: 'Title card', solid: true, draw: title, video: 3 },
    strip: { name: 'Name strip', draw: strip, video: 3 },
    tag: { name: 'Series tag', draw: tag, video: 3 },
    cap: { name: 'Captions', draw: captions, video: 3 },
    letter: { name: 'Letterhead', draw: letterhead, video: 3 },
    count: { name: 'Count-in', draw: countin, video: 3 },
    port: { name: 'Port card', solid: true, draw: port, video: 3 },
    nye: { name: "New Year's", solid: true, draw: nye, video: 3 },
    end: { name: 'End card', solid: true, draw: end, video: 3 },
    intro: { name: 'Intro', solid: true, draw: intro, video: 3 },
    bloop: { name: 'Bloopers', draw: bloop, video: 3 },
    head: { name: 'Headline', draw: (x, o) => head(x, o), video: 3 },
    all: { name: 'All overlays', video: 3 }
  };

  const ctxOf = (W, H, d, t, video) => ({ W, H, u: Math.min(W, H) / 100, wide: W > H, pal: d.pal, d, t: t == null ? 9 : t, video: !!video });
  function drawOn(x, W, H, d, piece, t, video) { applyBrand(d); const o = ctxOf(W, H, d, t, video); x.save(); const r = PIECES[piece].draw(x, o); x.restore(); return r; }
  function render(cv, d, piece, opts = {}) {
    const [W, H] = SIZES[d.shape] || SIZES['916'];
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    applyBrand(d); const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.globalAlpha = 1;
    const o = ctxOf(W, H, d, opts.t, opts.video);
    const P = PIECES[piece];
    if (!P.solid && opts.bg && opts.bg !== 'clear') { x.fillStyle = opts.bg === 'green' ? '#00b140' : '#000'; x.fillRect(0, 0, W, H); }
    if (piece === 'all') d.parts.forEach(k => PIECES[k] && !PIECES[k].solid && PIECES[k].draw(x, o));
    else P.draw(x, o);
    if (piece === 'all' && d.mark) mark(x, o);
  }
  const ready = () => Promise.all([
    new Promise(r => logo.complete && logo.naturalWidth ? r() : (logo.onload = logo.onerror = r)),
    document.fonts ? Promise.all(['400 40px Pacifico', '700 40px Cinzel', '700 40px "Barlow Condensed"', '900 40px "Nunito Sans"', '800 40px "Nunito Sans"'].map(f => document.fonts.load(f).catch(() => {}))) : 0
  ]);
  QC.cards = { render, drawOn, ctxOf, words, sticker, emoji, mark, PIECES, SIZES, get STUDIO() { return STUDIO; }, ready, logo, applyBrand };
})();
