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
    STUDIO = { name: b.name || '', phone: b.phone || '', handle: b.handle || '', site: b.site || '', llc: b.llc || b.name || '', addr: b.addr || '', tagline: b.tagline || '' };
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
  const CAPF = { pop: ['900 #px ' + F.avn, 7.2], glow: ['700 #px ' + F.din, 8], band: ['900 #px ' + F.avn, 5.6], pill: ['900 #px ' + F.avn, 6.2], clean: ['800 #px ' + F.avn, 6.4],
    // the main page looks, as text styles (same faces and colors as their templates)
    big: ['900 #px ' + F.sans, 8], box: ['800 #px ' + F.sans, 5.6], neon: ['400 #px ' + F.script, 8], tape: ['700 #px ' + F.mono, 6.4], serif: [null, 7.6], lyric: ['900 #px ' + F.sans, 7.2],
    bubble: [null, 7.2], punk: [null, 6.6], indie: [null, 5.6], alt: [null, 8.4], hiphop: [null, 6.2], country: [null, 6.4] };
  const UPPER = { glow: 1, band: 1, big: 1, tape: 1 };
  const capFont = (style, size) => { const P = CAPF[style] || CAPF.pop; return (P[0] || `${FW} #px ${F.cin}`).replace('#', size); };
  function words(x, o, text, style, cx, cy, scale, hi, maxW) {
    const { u } = o, P = CAPF[style] || CAPF.pop, size = P[1] * u * (scale || 1);
    if (GENRES[style]) return String(text || '').trim() ? gtext(x, style, text, cx, cy, size, maxW, u) : null;
    const list = String(text || '').split(/\s+/).filter(Boolean).map(w => UPPER[style] ? w.toUpperCase() : w);
    if (!list.length) return null;
    if ((style === 'big' || style === 'lyric') && (hi == null || hi < 0)) hi = list.length - 1; // still text: the last word in the brand color
    x.save(); x.font = capFont(style, size); if (style === 'glow') sp(x, 0.3 * u);
    const lines = []; let cur = [];
    list.forEach(w => { const t = [...cur, w].join(' '); if (x.measureText(t).width > maxW && cur.length) { lines.push(cur); cur = []; } cur.push(w); });
    if (cur.length) lines.push(cur);
    const lh = size * 1.25, top = cy - (lines.length - 1) * lh / 2;
    let idx = 0, box = [1e9, 1e9, -1e9, -1e9]; x.textBaseline = 'middle'; x.textAlign = 'left';
    lines.forEach((ln, li) => {
      const gap = size * 0.28, ws = ln.map(w => x.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + gap * (ln.length - 1);
      let X = cx - tot / 2; const Y = top + li * lh;
      box = [Math.min(box[0], X - u), Math.min(box[1], Y - size * 0.7), Math.max(box[2], X + tot + u), Math.max(box[3], Y + size * 0.7)];
      if (style === 'box') { x.save(); x.fillStyle = '#fff'; rr(x, X - 1.8 * u, Y - size * 0.75, tot + 3.6 * u, size * 1.5, 1.4 * u); x.fill(); x.restore(); }
      ln.forEach((w, wi) => {
        const now = idx === hi, ww = ws[wi];
        x.save();
        if (style === 'pop') { x.fillStyle = now ? GOLD2 : '#fff'; x.shadowColor = now ? `rgba(${GL},.9)` : '#000'; x.shadowBlur = (now ? 1.6 : 0.8) * u; x.fillText(w, X, Y); x.shadowColor = '#000'; x.shadowBlur = 0.6 * u; x.fillText(w, X, Y); }
        if (style === 'glow') { x.fillStyle = now ? '#fff' : GOLD2; x.shadowColor = `rgba(${GL},.95)`; x.shadowBlur = 1.6 * u; x.fillText(w, X, Y); }
        if (style === 'band') { x.fillStyle = now ? GOLD : '#000'; x.fillRect(X - 0.8 * u, Y - size * 0.62, ww + 1.6 * u + (wi < ln.length - 1 ? gap : 0), size * 1.24); x.fillStyle = now ? ONG : '#fff'; x.fillText(w, X, Y); }
        if (style === 'pill') { x.fillStyle = now ? GOLD : VIOLET; rr(x, X - 1.2 * u, Y - size * 0.62, ww + 2.4 * u, size * 1.24, 1.6 * u); x.fill(); x.fillStyle = now ? ONG : '#fff'; x.fillText(w, X, Y); }
        if (style === 'big') { x.lineJoin = 'round'; x.lineWidth = size * 0.16; x.strokeStyle = '#000'; x.strokeText(w, X, Y); x.fillStyle = now ? GOLD : '#fff'; x.fillText(w, X, Y); }
        if (style === 'box') { x.fillStyle = now ? GOLDL : '#111'; x.fillText(w, X, Y); }
        if (style === 'neon') { x.fillStyle = '#fff'; x.shadowColor = GOLD; x.shadowBlur = (now ? 3.2 : 2.2) * u; x.fillText(w, X, Y); x.shadowBlur = 1 * u; x.fillText(w, X, Y); }
        if (style === 'tape') { x.fillStyle = '#000'; x.globalAlpha *= 0.65; x.fillText(w, X + 0.4 * u, Y + 0.4 * u); x.globalAlpha /= 0.65; x.fillStyle = now ? '#fff' : '#ffe14a'; x.fillText(w, X, Y); }
        if (style === 'serif') { x.fillStyle = now ? GOLD2 : '#fff'; x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 1.4 * u; x.fillText(w, X, Y); }
        if (style === 'lyric') { x.lineJoin = 'round'; x.lineWidth = size * 0.14; x.strokeStyle = 'rgba(0,0,0,.85)'; x.strokeText(w, X, Y); x.fillStyle = idx < hi ? '#fff' : now ? GOLD : 'rgba(255,255,255,.5)'; x.fillText(w, X, Y); }
        if (style === 'clean') { x.lineWidth = 0.7 * u; x.strokeStyle = '#000'; x.lineJoin = 'round'; x.strokeText(w, X, Y); x.fillStyle = now ? GOLD2 : '#fff'; x.fillText(w, X, Y); }
        x.restore(); X += ww + gap; idx++;
      });
    });
    x.restore();
    return box;
  }
  function styleChip(cv, style, label, d) {
    applyBrand(d || {}); const W = 280, H = 96; if (cv.width !== W) { cv.width = W; cv.height = H; }
    const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1d1b26'); g.addColorStop(1, '#0d0c12'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (GENRES[style]) { const sz = gfit(x, style, label, 44, W - 40); gtext(x, style, label, W / 2, H / 2 + 2, sz, W * 2, 1.2); return; }
    const P = CAPF[style] || CAPF.pop, t = UPPER[style] ? label.toUpperCase() : label; let u = 46 / P[1];
    x.font = capFont(style, P[1] * u); if (style === 'glow') sp(x, 0.3 * u); const tw = x.measureText(t).width + (style === 'box' || style === 'pill' ? 4 * u : 0) + (t.split(' ').length - 1) * P[1] * u * 0.28; sp(x, 0);
    u *= Math.min(1, (W - 28) / Math.max(1, tw));
    words(x, { u }, label, style, W / 2, H / 2 + 2, 1, -1, W * 2);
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
    if (GENRES[look]) { x.save(); genreHead(x, o, look, txt, sub); x.restore(); return; }
    if (LOOKS2.includes(look)) { x.save(); head2(x, o, look, txt, sub); x.restore(); return; }
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
    const a = ease(t / 0.35); x.globalAlpha = a;
    if (look === 'hook') { // big bold words up top, thick outline, one word in the brand color
      const words = txt.split(/\s+/).filter(Boolean), hi = Math.max(0, Math.min(words.length - 1, d.hiWord == null ? words.length - 1 : d.hiWord));
      const size = (wide ? 7.5 : 9) * u * (0.92 + 0.08 * a), maxW = W * 0.88; x.font = `900 ${size}px ${F.sans}`; x.lineJoin = 'round';
      const lines = []; let cur = [];
      words.forEach((w, i) => { const tt = [...cur.map(c => c.w), w].join(' '); if (x.measureText(tt.toUpperCase()).width > maxW && cur.length) { lines.push(cur); cur = []; } cur.push({ w, i }); });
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
    const l1 = d.endText || 'Follow for more', l2 = d.endLine || STUDIO.handle || STUDIO.site || STUDIO.name || ''; // the brand's @handle, else its link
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
    const a = d.line2 ? '' : (STUDIO.llc || '') + '   ', b = d.line2 || [STUDIO.addr, STUDIO.phone, STUDIO.addr ? '' : STUDIO.site].filter(Boolean).join(' · '), wa = x.measureText(a).width;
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

  /* Creator + musician looks. Each draws the headline on the video, and badge() draws the same look,
     with the template's name as its words, for the template's own button. */
  const LOOKS2 = ['pov', 'rank', 'release', 'live', 'lyric', 'gig'];
  function head2(x, o, look, txt, sub) {
    const { W, H, u, wide, d, t } = o, a = ease(t / 0.35);
    if (look === 'pov') { // the plain white caption box people type on their own videos
      const s = (wide ? 5 : 6) * u, maxW = W * 0.8; x.font = `800 ${s}px ${F.sans}`;
      const lines = wrap(x, txt, maxW).slice(0, 3), lw = Math.max(...lines.map(l => x.measureText(l).width)), pad = 2.2 * u, lh = s * 1.22;
      const bw = lw + pad * 2, bh = lines.length * lh + pad * 1.2, X = W / 2 - bw / 2, Y = H * (wide ? 0.1 : 0.13);
      x.globalAlpha = a; x.translate(W / 2, Y); x.scale(0.94 + 0.06 * a, 0.94 + 0.06 * a); x.translate(-W / 2, -Y);
      x.fillStyle = '#fff'; rr(x, X, Y, bw, bh, 1.8 * u); x.fill();
      x.fillStyle = '#111'; x.textAlign = 'left'; x.textBaseline = 'middle';
      lines.forEach((l, i) => x.fillText(l, X + pad, Y + pad * 0.6 + lh * (i + 0.5)));
      return;
    }
    if (look === 'rank') { // big number, the thing it ranks beside it
      const num = d.tag || '#1', X = 7 * W / 100, base = H * (wide ? 0.3 : 0.22); // up top, clear of captions
      x.globalAlpha = a; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.lineJoin = 'round';
      const s1 = (wide ? 14 : 17) * u; x.font = `900 ${s1}px ${F.sans}`; const nw = x.measureText(num).width;
      x.lineWidth = s1 * 0.1; x.strokeStyle = '#000'; x.strokeText(num, X - (1 - a) * 6 * u, base); x.fillStyle = GOLD; x.fillText(num, X - (1 - a) * 6 * u, base);
      const tx = X + nw + 3 * u, room = W - tx - 5 * u;
      if (sub) { fit(x, sub.toUpperCase(), `800 #px ${F.sans}`, 3.2 * u, room); sp(x, 0.4 * u); x.fillStyle = GOLD2; x.shadowColor = '#000'; x.shadowBlur = 0.6 * u; x.fillText(sub.toUpperCase(), tx, base - s1 * 0.52); sp(x, 0); }
      fit(x, txt, `900 #px ${F.sans}`, (wide ? 6 : 7) * u, room); x.lineWidth = 0.9 * u; x.strokeStyle = '#000'; x.strokeText(txt, tx, base - s1 * 0.08); x.fillStyle = '#fff'; x.fillText(txt, tx, base - s1 * 0.08);
      return;
    }
    if (look === 'release') { // song name in the brand's title font, a tilted stamp under it
      const Y = H * (wide ? 0.3 : 0.24); x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = a;
      if (sub) { fit(x, sub.toUpperCase(), `800 #px ${F.sans}`, 3.4 * u, W * 0.8); sp(x, 0.9 * u); x.fillStyle = '#fff'; x.shadowColor = '#000'; x.shadowBlur = 0.8 * u; x.fillText(sub.toUpperCase(), W / 2, Y - 8 * u); sp(x, 0); }
      const s = fit(x, txt, `${FW} #px ${F.cin}`, (wide ? 10 : 12) * u, W * 0.88); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 1.6 * u; x.fillText(txt, W / 2, Y + s * 0.15); x.shadowBlur = 0;
      const st = d.tag || 'OUT NOW', k = ease((t - 0.25) / 0.3); if (k <= 0) return;
      x.save(); x.translate(W / 2, Y + s * 0.95 + 4 * u); x.rotate(-0.12); x.scale(1.4 - 0.4 * k, 1.4 - 0.4 * k); x.globalAlpha = a * k;
      const ss = 4.6 * u; x.font = `700 ${ss}px ${F.din}`; sp(x, 0.6 * u); const sw = x.measureText(st).width + 5 * u;
      x.strokeStyle = GOLD; x.lineWidth = 0.7 * u; rr(x, -sw / 2, -ss * 0.85, sw, ss * 1.7, 1 * u); x.stroke(); x.fillStyle = GOLD; x.fillText(st, 0, ss * 0.05); x.restore();
      return;
    }
    if (look === 'live') { // red live pill, song, then who and whose song
      const X = 7 * W / 100, base = H * (wide ? 0.84 : 0.86); x.globalAlpha = a; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
      const pl = d.tag || 'LIVE', ps = 3.2 * u; x.font = `700 ${ps}px ${F.din}`; sp(x, 0.4 * u); const pw = x.measureText(pl).width + 6.4 * u;
      x.fillStyle = '#e8313a'; rr(x, X, base - 15 * u, pw, ps * 1.7, ps * 0.85); x.fill();
      x.fillStyle = '#fff'; if (!o.video || Math.floor(t * 1.4) % 2 === 0) { x.beginPath(); x.arc(X + 2.4 * u, base - 15 * u + ps * 0.85, 0.8 * u, 0, 7); x.fill(); }
      x.fillText(pl, X + 4 * u, base - 15 * u + ps * 1.17); sp(x, 0);
      fit(x, txt, `900 #px ${F.sans}`, (wide ? 6 : 7) * u, W * 0.84); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 1.2 * u; x.fillText(txt, X, base - 4 * u);
      if (sub) { fit(x, sub, `600 #px ${F.sans}`, 3.8 * u, W * 0.84); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(sub, X, base + 1 * u); }
      return;
    }
    if (look === 'lyric') { // one line of the song, lit up word by word
      const words = txt.split(/\s+/).filter(Boolean); if (!words.length) return;
      const hi = o.video ? Math.min(words.length - 1, Math.floor(t / 0.5)) : (d.hiWord == null ? Math.floor(words.length / 2) : d.hiWord);
      const size = (wide ? 6.5 : 7.5) * u, maxW = W * 0.86; x.font = `900 ${size}px ${F.sans}`; x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round';
      const lines = []; let cur = [];
      words.forEach((w, i) => { const tt = [...cur.map(c => c.w), w].join(' '); if (x.measureText(tt).width > maxW && cur.length) { lines.push(cur); cur = []; } cur.push({ w, i }); });
      if (cur.length) lines.push(cur);
      const lh = size * 1.18, top = H * (wide ? 0.5 : 0.56) - (lines.length - 1) * lh / 2; x.globalAlpha = a;
      lines.forEach((ln, li) => { const gap = size * 0.26, ws = ln.map(c => x.measureText(c.w).width), tot = ws.reduce((p, q) => p + q, 0) + gap * (ln.length - 1);
        let X = W / 2 - tot / 2; const Y = top + li * lh;
        ln.forEach((c, k) => { x.lineWidth = size * 0.14; x.strokeStyle = 'rgba(0,0,0,.85)'; x.strokeText(c.w, X, Y);
          x.fillStyle = c.i < hi ? '#fff' : c.i === hi ? GOLD : 'rgba(255,255,255,.5)'; x.fillText(c.w, X, Y); X += ws[k] + gap; }); });
      if (sub) { x.textAlign = 'center'; fit(x, sub, `italic 600 #px ${F.geo}`, 3.4 * u, maxW); x.fillStyle = GOLD2; x.shadowColor = '#000'; x.shadowBlur = 0.8 * u; x.fillText(sub, W / 2, top + lines.length * lh + 0.5 * u); }
      return;
    }
    if (look === 'gig') { // a ticket stub: when on the left, where on the right
      const bw = W * (wide ? 0.6 : 0.86), bh = (wide ? 16 : 20) * u, X = W / 2 - bw / 2, Y = H * (wide ? 0.12 : 0.14), dw = bw * 0.3, r = 2 * u;
      x.globalAlpha = a; x.translate(0, (1 - a) * -6 * u);
      x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 2 * u; x.fillStyle = '#f3ead6'; rr(x, X, Y, bw, bh, r); x.fill(); x.restore();
      x.fillStyle = GOLD; x.beginPath(); x.moveTo(X + r, Y); x.lineTo(X + dw, Y); x.lineTo(X + dw, Y + bh); x.lineTo(X + r, Y + bh); x.arcTo(X, Y + bh, X, Y, r); x.arcTo(X, Y, X + dw, Y, r); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.35)'; x.setLineDash([1.2 * u, 1.2 * u]); x.lineWidth = 0.4 * u; x.beginPath(); x.moveTo(X + dw, Y + 1.5 * u); x.lineTo(X + dw, Y + bh - 1.5 * u); x.stroke(); x.setLineDash([]);
      x.textAlign = 'center'; x.textBaseline = 'middle'; const when = (d.tag || 'FRI 9 PM').toUpperCase().split(/\s+/);
      const top = when.slice(0, 1).join(' '), bot = when.slice(1).join(' ');
      fit(x, top, `700 #px ${F.din}`, 7 * u, dw * 0.8); x.fillStyle = ONG; x.fillText(top, X + dw / 2, Y + bh * (bot ? 0.4 : 0.5));
      if (bot) { fit(x, bot, `700 #px ${F.din}`, 4 * u, dw * 0.8); x.fillText(bot, X + dw / 2, Y + bh * 0.72); }
      x.textAlign = 'left'; const tx = X + dw + 3.5 * u, room = bw - dw - 6 * u;
      fit(x, txt.toUpperCase(), `900 #px ${F.sans}`, 6 * u, room); x.fillStyle = '#15110a'; x.fillText(txt.toUpperCase(), tx, Y + bh * (sub ? 0.4 : 0.5));
      if (sub) { fit(x, sub, `700 #px ${F.sans}`, 3.4 * u, room); x.fillStyle = '#6b6353'; x.fillText(sub, tx, Y + bh * 0.7); }
      return;
    }
  }
  /* Genre looks for bands and musicians. One drawing per genre (gtext) is used for the headline on the video,
     the Text and Captions styles, and the template's own button, so all three always match. Original designs. */
  const GENRES = { bubble: 1, punk: 1, indie: 1, alt: 1, hiphop: 1, country: 1 };
  F.type = '"Special Elite","Courier New",Courier,monospace'; F.block = 'Bungee,"Arial Black",Impact,sans-serif'; F.wood = 'Rye,Georgia,serif';
  const GFONT = { bubble: s => `900 ${s}px ${F.sans}`, punk: s => `700 ${s}px ${F.din}`, indie: s => `400 ${s}px ${F.type}`,
    alt: s => `700 ${s}px ${F.din}`, hiphop: s => `400 ${s}px ${F.block}`, country: s => `400 ${s}px ${F.wood}` };
  const GCASE = { punk: 'up', alt: 'up', hiphop: 'up', country: 'up', indie: 'low' };
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; // same jitter every frame
  function gtext(x, style, text, cx, cy, size, maxW, u, align) {
    const c = GCASE[style], T = c === 'up' ? String(text).toUpperCase() : c === 'low' ? String(text).toLowerCase() : String(text);
    const words = T.split(/\s+/).filter(Boolean); if (!words.length) return null;
    x.save(); x.font = GFONT[style](size); x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round';
    const gap = size * (style === 'punk' ? 0.42 : 0.28), sx = style === 'alt' ? 0.82 : 1;
    const lines = []; let cur = [];
    words.forEach((w, i) => { const tt = [...cur.map(c => c.w), w].join(' '); if (x.measureText(tt).width * sx > maxW && cur.length) { lines.push(cur); cur = []; } cur.push({ w, i }); });
    if (cur.length) lines.push(cur);
    const lh = size * (style === 'alt' ? 1.05 : style === 'punk' ? 1.45 : 1.22), top = cy - (lines.length - 1) * lh / 2;
    let box = [1e9, 1e9, -1e9, -1e9];
    lines.forEach((ln, li) => {
      const ws = ln.map(c => x.measureText(c.w).width * sx), tot = ws.reduce((a, b) => a + b, 0) + gap * (ln.length - 1);
      let X = align === 'left' ? cx : cx - tot / 2; const Y = top + li * lh;
      box = [Math.min(box[0], X - 2 * u), Math.min(box[1], Y - size * 0.8), Math.max(box[2], X + tot + 2 * u), Math.max(box[3], Y + size * 0.8)];
      if (style === 'country') { // stars at each end of the line, wood-type letters
        x.save(); x.font = `400 ${size * 0.5}px ${F.geo}`; x.fillStyle = GOLD; x.textAlign = 'center'; x.fillText('★', X - size * 0.55, Y); x.fillText('★', X + tot + size * 0.55, Y); x.restore();
      }
      ln.forEach((c, k) => {
        const w = c.w, ww = ws[k], j = c.i; x.save();
        if (style === 'bubble') { // sticker letters: thick white outline, tilted, two colors, dark drop
          x.translate(X + ww / 2, Y); x.rotate((j % 2 ? 1 : -1) * 0.06); x.translate(-ww / 2, 0);
          x.lineWidth = size * 0.3; x.strokeStyle = 'rgba(0,0,0,.45)'; x.strokeText(w, size * 0.06, size * 0.08);
          x.strokeStyle = '#fff'; x.strokeText(w, 0, 0); x.fillStyle = j % 2 ? VIOLET : GOLD; x.fillText(w, 0, 0);
        } else if (style === 'punk') { // cut-out boxes, each a different paper, crooked
          const look = [['#f4f1ea', '#111'], ['#111', '#f4f1ea'], [GOLD, ONG]][j % 3], pw = ww + size * 0.3, ph = size * 1.12;
          x.translate(X + ww / 2, Y + (rnd(j) - 0.5) * size * 0.18); x.rotate((rnd(j + 7) - 0.5) * 0.14);
          const q = [[-pw / 2, -ph / 2], [pw / 2, -ph / 2], [pw / 2, ph / 2], [-pw / 2, ph / 2]].map((p, n) => [p[0] + (rnd(j * 4 + n) - 0.5) * size * 0.12, p[1] + (rnd(j * 4 + n + 2) - 0.5) * size * 0.1]);
          x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); q.forEach((p, n) => n ? x.lineTo(p[0] + size * 0.06, p[1] + size * 0.08) : x.moveTo(p[0] + size * 0.06, p[1] + size * 0.08)); x.fill();
          x.fillStyle = look[0]; x.beginPath(); q.forEach((p, n) => n ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.fill();
          x.fillStyle = look[1]; x.textAlign = 'center'; x.fillText(w, 0, size * 0.04);
          if (j === 0) { x.fillStyle = 'rgba(240,228,190,.75)'; x.rotate(-0.5); x.fillRect(-pw / 2 - size * 0.25, -ph / 2 - size * 0.05, size * 0.9, size * 0.28); } // a strip of tape
        } else if (style === 'indie') { // typewriter, lowercase, cream, a soft shadow
          x.fillStyle = 'rgba(0,0,0,.55)'; x.fillText(w, X + size * 0.04, Y + size * 0.05); x.fillStyle = '#f3ead6'; x.fillText(w, X, Y);
        } else if (style === 'alt') { // tall letters, split color, sliced
          x.translate(X, Y); x.scale(sx, 1);
          x.globalAlpha *= 0.7; x.fillStyle = '#00e5ff'; x.fillText(w, -size * 0.035, 0); x.fillStyle = '#ff4a3d'; x.fillText(w, size * 0.035, 0); x.globalAlpha /= 0.7;
          x.lineWidth = size * 0.05; x.strokeStyle = 'rgba(0,0,0,.6)'; x.strokeText(w, 0, 0); x.fillStyle = '#fff'; x.fillText(w, 0, 0);
          [[0.1, 0.04, 1]].forEach(([y0, h, d]) => { x.save(); x.beginPath(); x.rect(-size * 0.2, y0 * size, ww / sx + size * 0.4, h * size); x.clip(); x.fillStyle = '#0b0a12'; x.fillRect(-size * 0.2, y0 * size, ww / sx + size * 0.4, h * size); x.fillStyle = '#fff'; x.fillText(w, d * size * 0.05, 0); x.restore(); });
        } else if (style === 'hiphop') { // blocky, leaning, chrome face over a deep extrude
          x.translate(X, Y); x.transform(1, 0, -0.16, 1, 0, 0);
          const n = Math.max(3, Math.round(size * 0.09)); for (let s = n; s > 0; s--) { x.fillStyle = s === n ? '#000' : DGOLD; x.fillText(w, s * 0.9, s); }
          const g = x.createLinearGradient(0, -size * 0.5, 0, size * 0.5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#d4d9e0'); g.addColorStop(0.52, '#7d8590'); g.addColorStop(1, '#f1f3f6'); // chrome
          x.lineWidth = size * 0.06; x.strokeStyle = '#000'; x.strokeText(w, 0, 0); x.fillStyle = g; x.fillText(w, 0, 0);
        } else if (style === 'country') { // cream wood type, dark brown edge
          x.fillStyle = 'rgba(0,0,0,.5)'; x.fillText(w, X + size * 0.05, Y + size * 0.06);
          x.lineWidth = size * 0.1; x.strokeStyle = '#3b2412'; x.strokeText(w, X, Y); x.fillStyle = '#f5e6c8'; x.fillText(w, X, Y);
        }
        x.restore(); X += ww + gap;
      });
    });
    if (style === 'indie') { // film grain over the words
      x.fillStyle = 'rgba(255,255,255,.18)'; const bw = box[2] - box[0], bh = box[3] - box[1];
      for (let i = 0; i < 140; i++) x.fillRect(box[0] + rnd(i) * bw, box[1] + rnd(i + 999) * bh, Math.max(1, u * 0.25), Math.max(1, u * 0.25));
    }
    if (style === 'bubble') { // two sparkles
      x.fillStyle = '#fff'; [[box[0] + size * 0.1, box[1] + size * 0.15, 0.35], [box[2] - size * 0.1, box[3] - size * 0.1, 0.25]].forEach(([sx2, sy2, r]) => {
        const R = size * r; x.beginPath(); x.moveTo(sx2, sy2 - R); x.quadraticCurveTo(sx2, sy2, sx2 + R, sy2); x.quadraticCurveTo(sx2, sy2, sx2, sy2 + R); x.quadraticCurveTo(sx2, sy2, sx2 - R, sy2); x.quadraticCurveTo(sx2, sy2, sx2, sy2 - R); x.fill(); });
    }
    x.restore(); return box;
  }
  const GSIZE = { bubble: 9, punk: 6.6, indie: 6, alt: 11, hiphop: 8.4, country: 8.6 }; // headline size (u) for each genre
  function genreHead(x, o, style, txt, sub) {
    const { W, H, u, wide, t } = o, a = ease(t / 0.35); x.globalAlpha = a;
    const s = GSIZE[style] * u * (wide ? 0.85 : 1), Y = H * ({ alt: 0.24, hiphop: 0.3, indie: 0.84 }[style] || 0.2);
    if (style === 'indie') { // lower left: a small side label, then the title
      const X = 7 * W / 100, b = gtext(x, style, txt, X, Y, s, W * 0.8, u, 'left');
      if (sub && b) { x.save(); x.font = `400 ${3.4 * u}px ${F.type}`; x.fillStyle = GOLD2; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillText('— ' + sub.toLowerCase(), X, b[1] - 0.6 * u); x.restore(); }
      return;
    }
    const b = gtext(x, style, txt, W / 2, Y + (1 - a) * 2 * u, s, W * 0.86, u);
    if (!sub || !b) return;
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; const sy = b[3] + 3.4 * u;
    if (style === 'punk') { fit(x, sub.toUpperCase(), `400 #px ${F.type}`, 3.4 * u, W * 0.7); const w = x.measureText(sub.toUpperCase()).width; x.fillStyle = '#111'; x.fillRect(W / 2 - w / 2 - 1.5 * u, sy - 2.4 * u, w + 3 * u, 4.8 * u); x.fillStyle = '#f4f1ea'; x.fillText(sub.toUpperCase(), W / 2, sy); }
    else if (style === 'country') { fit(x, sub.toUpperCase(), `700 #px ${F.din}`, 3.8 * u, W * 0.7); sp(x, 0.6 * u); x.fillStyle = '#f5e6c8'; x.shadowColor = '#000'; x.shadowBlur = 0.8 * u; x.fillText('— ' + sub.toUpperCase() + ' —', W / 2, sy); sp(x, 0); }
    else if (style === 'alt') { fit(x, sub.toUpperCase(), `700 #px ${F.din}`, 3.6 * u, W * 0.7); sp(x, 1 * u); x.fillStyle = '#fff'; x.shadowColor = '#ff4a3d'; x.shadowBlur = 1.2 * u; x.fillText(sub.toUpperCase(), W / 2, sy); sp(x, 0); }
    else if (style === 'hiphop') { fit(x, sub.toUpperCase(), `400 #px ${F.block}`, 3.4 * u, W * 0.7); x.fillStyle = '#fff'; x.shadowColor = '#000'; x.shadowBlur = 0.8 * u; x.fillText(sub.toUpperCase(), W / 2, sy); }
    else { fit(x, sub, `900 #px ${F.sans}`, 3.8 * u, W * 0.7); x.lineWidth = 0.9 * u; x.strokeStyle = '#000'; x.lineJoin = 'round'; x.strokeText(sub, W / 2, sy); x.fillStyle = '#fff'; x.fillText(sub, W / 2, sy); }
    x.restore();
  }
  function gfit(x, style, text, size, maxW) { // one line that fits
    const c = GCASE[style], T = c === 'up' ? String(text).toUpperCase() : c === 'low' ? String(text).toLowerCase() : String(text), sx = style === 'alt' ? 0.82 : 1;
    let s = size; x.font = GFONT[style](s); while (x.measureText(T).width * sx * (style === 'punk' ? 1.15 : 1) > maxW && s > 6) { s *= 0.94; x.font = GFONT[style](s); } return s;
  }
  /* The template's button: its name drawn in its own look, on a dark ground in the brand colors. */
  function badge(cv, d) {
    applyBrand(d); const W = 520, H = 200; if (cv.width !== W) { cv.width = W; cv.height = H; }
    const x = cv.getContext('2d'), look = d.look2 || d.btn || 'title', name = d.name || '', sub = d.btnSub || '';
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, INK); g.addColorStop(1, PURP2); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const cx = W / 2, cy = H / 2;
    if (look === 'hook') {
      const ws = name.toUpperCase().split(/\s+/); x.font = `900 76px ${F.sans}`; const gap = 18, wd = ws.map(w => x.measureText(w).width), tot = wd.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
      const k = Math.min(1, (W - 40) / tot); x.font = `900 ${76 * k}px ${F.sans}`; let X = cx - tot * k / 2; x.textAlign = 'left';
      ws.forEach((w, i) => { x.lineWidth = 12 * k; x.strokeStyle = '#000'; x.strokeText(w, X, cy + 4); x.fillStyle = i === ws.length - 1 ? GOLD : '#fff'; x.fillText(w, X, cy + 4); X += (wd[i] + gap) * k; });
    } else if (look === 'pov') {
      const s = fit(x, name + ':', `800 #px ${F.sans}`, 64, 300), w = x.measureText(name + ':').width + 56;
      x.fillStyle = '#fff'; rr(x, cx - w / 2, cy - s * 0.85, w, s * 1.7, 16); x.fill(); x.fillStyle = '#111'; x.fillText(name + ':', cx, cy + 2);
    } else if (look === 'rank') {
      const rest = name.replace(/^#?\d+\s*/, '') || name; x.textAlign = 'left';
      x.font = `900 120px ${F.sans}`; const nw = x.measureText('#1').width;
      const s = fit(x, rest, `900 #px ${F.sans}`, 64, W - nw - 90), rw = x.measureText(rest).width, X = cx - (nw + 20 + rw) / 2;
      x.font = `900 120px ${F.sans}`; x.lineWidth = 10; x.strokeStyle = '#000'; x.strokeText('#1', X, cy + 8); x.fillStyle = GOLD; x.fillText('#1', X, cy + 8);
      x.font = `900 ${s}px ${F.sans}`; x.fillStyle = '#fff'; x.fillText(rest, X + nw + 20, cy + 8);
    } else if (look === 'neon') {
      fit(x, name, `400 #px ${F.script}`, 80, W - 70); x.fillStyle = '#fff'; x.shadowColor = GOLD; x.shadowBlur = 30; x.fillText(name, cx, cy); x.shadowBlur = 12; x.fillText(name, cx, cy);
    } else if (look === 'tape') {
      x.fillStyle = '#ff3b3b'; x.beginPath(); x.arc(34, 34, 10, 0, 7); x.fill(); x.font = `700 26px ${F.mono}`; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText('REC', 52, 35);
      x.textAlign = 'right'; x.fillText('▶ 0:00', W - 24, H - 28); x.textAlign = 'center';
      fit(x, name.toUpperCase(), `700 #px ${F.mono}`, 62, W - 60); x.fillStyle = '#000'; x.fillText(name.toUpperCase(), cx + 4, cy + 8); x.fillStyle = '#ffe14a'; x.fillText(name.toUpperCase(), cx, cy + 4);
    } else if (look === 'release') {
      const s = fit(x, name, `${FW} #px ${F.cin}`, 70, W - 60); x.fillStyle = '#fff'; x.fillText(name, cx, cy - 22);
      x.save(); x.translate(cx, cy + s * 0.55 + 6); x.rotate(-0.12); x.font = `700 28px ${F.din}`; sp(x, 5); const sw = x.measureText('OUT NOW').width + 30;
      x.strokeStyle = GOLD; x.lineWidth = 4; rr(x, -sw / 2, -22, sw, 44, 6); x.stroke(); x.fillStyle = GOLD; x.fillText('OUT NOW', 2, 1); x.restore();
    } else if (look === 'live') {
      x.font = `700 30px ${F.din}`; sp(x, 3); const pw = x.measureText('LIVE').width + 54; sp(x, 0);
      const s = fit(x, name, `900 #px ${F.sans}`, 70, W - pw - 70), tw = x.measureText(name).width, X = cx - (pw + 22 + tw) / 2;
      x.fillStyle = '#e8313a'; rr(x, X, cy - 26, pw, 52, 26); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + 22, cy, 7, 0, 7); x.fill();
      x.textAlign = 'left'; x.font = `700 30px ${F.din}`; sp(x, 3); x.fillText('LIVE', X + 36, cy + 2); sp(x, 0);
      x.font = `900 ${s}px ${F.sans}`; x.fillText(name, X + pw + 22, cy + 3);
    } else if (look === 'lyric') {
      const ws = name.split(/\s+/); x.font = `900 70px ${F.sans}`; const gap = 18, wd = ws.map(w => x.measureText(w).width), tot = wd.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
      const k = Math.min(1, (W - 80) / tot); x.font = `900 ${70 * k}px ${F.sans}`; let X = cx - tot * k / 2; x.textAlign = 'left';
      ws.forEach((w, i) => { x.lineWidth = 9 * k; x.strokeStyle = '#000'; x.strokeText(w, X, cy); x.fillStyle = i === ws.length - 1 ? GOLD : '#fff'; x.fillText(w, X, cy); X += (wd[i] + gap) * k; });
      x.font = `italic 700 90px ${F.geo}`; x.fillStyle = GOLD2; x.globalAlpha = 0.5; x.textAlign = 'center'; x.fillText('“', 40, 62); x.fillText('”', W - 40, H - 30); x.globalAlpha = 1;
    } else if (look === 'gig') {
      const bw = W - 60, bh = 130, X = 30, Y = cy - bh / 2, dw = 130, r = 12;
      x.fillStyle = '#f3ead6'; rr(x, X, Y, bw, bh, r); x.fill();
      x.fillStyle = GOLD; x.beginPath(); x.moveTo(X + r, Y); x.lineTo(X + dw, Y); x.lineTo(X + dw, Y + bh); x.lineTo(X + r, Y + bh); x.arcTo(X, Y + bh, X, Y, r); x.arcTo(X, Y, X + dw, Y, r); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.35)'; x.setLineDash([7, 7]); x.lineWidth = 3; x.beginPath(); x.moveTo(X + dw, Y + 10); x.lineTo(X + dw, Y + bh - 10); x.stroke(); x.setLineDash([]);
      x.fillStyle = ONG; x.font = `700 46px ${F.din}`; x.fillText('FRI', X + dw / 2, cy - 14); x.font = `700 28px ${F.din}`; x.fillText('9 PM', X + dw / 2, cy + 26);
      x.textAlign = 'left'; fit(x, name.toUpperCase(), `900 #px ${F.sans}`, 52, bw - dw - 40); x.fillStyle = '#15110a'; x.fillText(name.toUpperCase(), X + dw + 22, cy + 2);
    } else if (GENRES[look]) {
      const sz = gfit(x, look, name, { bubble: 104, alt: 132, punk: 84, indie: 92, hiphop: 86, country: 80 }[look] || 80, look === 'country' ? W - 170 : W - 80); gtext(x, look, name, cx, cy + 2, sz, W * 2, 2);
    } else if (look === 'letter') {
      x.fillStyle = INK; x.fillRect(0, 0, W, 112); x.fillStyle = GOLD; x.fillRect(0, 112, W, 4);
      x.textAlign = 'left'; fit(x, name.toUpperCase(), `900 #px ${F.avn}`, 50, W - 60); x.fillStyle = '#fff'; x.fillText(name.toUpperCase(), 28, 58);
      x.font = `800 26px ${F.avn}`; const chips = ['KEY G', '92 BPM']; let X = 28;
      chips.forEach(c => { const w = x.measureText(c).width + 28; x.strokeStyle = GOLD; x.lineWidth = 3; rr(x, X, 136, w, 44, 22); x.stroke(); x.fillStyle = GOLD2; x.fillText(c, X + 14, 159); X += w + 12; });
    } else {
      fit(x, name, `${FW} #px ${F.cin}`, 64, W - 60); x.fillStyle = '#fff'; x.fillText(name, cx, cy);
    }
    x.globalAlpha = 1; sp(x, 0);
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
    document.fonts ? Promise.all(['400 40px Pacifico', '700 40px Cinzel', '700 40px "Barlow Condensed"', '900 40px "Nunito Sans"', '800 40px "Nunito Sans"', '400 40px "Special Elite"', '400 40px Bungee', '400 40px Rye'].map(f => document.fonts.load(f).catch(() => {}))) : 0
  ]);
  QC.cards = { badge, styleChip, render, drawOn, ctxOf, words, sticker, emoji, mark, PIECES, SIZES, get STUDIO() { return STUDIO; }, ready, logo, applyBrand };
})();
