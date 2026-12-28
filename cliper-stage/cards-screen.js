/* Title cards screen: branded cards and overlays with no footage. Uses the same cards and templates
   bricks as the editor, so a card made here matches the video exactly. */
{
const QC = window.QC, C = QC.cards, T = QC.templates.filter(t => !t.hidden), TM = Object.fromEntries(T.map(t => [t.id, t]));
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SHAPES = [['916', '9:16'], ['169', '16:9'], ['45', '4:5'], ['11', '1:1']];
const CAPS_BM = [['pop', 'Gold pop'], ['glow', 'Series glow'], ['band', 'Letterhead'], ['pill', 'Purple pill'], ['clean', 'Clean']], CAPS_ANY = [['pop', 'Pop'], ['glow', 'Glow'], ['band', 'Band'], ['pill', 'Pill'], ['clean', 'Clean']];
let CAPS = CAPS_BM;
const KEY = 'qc-templates-v1';
let st = { tpl: TM.wise ? 'wise' : T[0].id, piece: 'title', E: {} };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.E) st = s; } catch (e) {}
if (!TM[st.tpl]) st.tpl = T[0].id; if (!TM[st.tpl].pieces.includes(st.piece)) st.piece = TM[st.tpl].pieces[0];
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
function cur() { const d = TM[st.tpl], e = st.E[d.id] = st.E[d.id] || {}, QB = QC.brand, b = QB.inUse(), f = v => QB.fill(v, b); return { ...d, ...e, brand: b.id, tag: f(e.tag ?? d.tag), line2: f(e.line2 ?? d.line2), title: f(e.title ?? d.title), parts: d.parts, pieces: d.pieces, shape: e.shape || d.shape, pal: e.pal || d.pal, bg: e.bg || 'clear', capWord: 1, count: 1 }; }
const setE = (k, v) => { (st.E[st.tpl] = st.E[st.tpl] || {})[k] = v; persist(); };
const cv = $('ccv'); let anim = 0;
function fitC() { const s = $('c-stage'), W = s.clientWidth - 20, H = s.clientHeight - 16, r = cv.width / cv.height; if (W <= 0 || H <= 0) return; let w = W, h = w / r; if (h > H) { h = H; w = h * r; } cv.style.width = (w | 0) + 'px'; cv.style.height = (h | 0) + 'px'; }
function draw(t) { const d = cur(); C.render(cv, d, st.piece, { t: t == null ? 9 : t, bg: d.bg === 'clear' ? '' : d.bg, video: t != null }); fitC(); }
function play() { cancelAnimationFrame(anim); const t0 = performance.now(); (function f() { const t = (performance.now() - t0) / 1000; draw(Math.min(t, 3)); if (t < 3.2) anim = requestAnimationFrame(f); else draw(); })(); }
cv.onclick = play;
function ui() {
  const d = cur(); if (!d.pieces.includes(st.piece)) st.piece = d.pieces[0];
  $('c-tpls').innerHTML = T.map(t => `<button class="chip${t.id === st.tpl ? ' on' : ''}" data-ct="${t.id}">${esc(t.name)}</button>`).join('');
  $('c-pieces').innerHTML = d.pieces.map(p => `<button class="chip${p === st.piece ? ' on' : ''}" data-cp="${p}">${C.PIECES[p].name}</button>`).join('');
  const solid = C.PIECES[st.piece].solid;
  $('c-opts').innerHTML = SHAPES.map(([s, l]) => `<button class="chip${d.shape === s ? ' on' : ''}" data-cs="${s}">${l}</button>`).join('') +
    (d.travel ? '' : (() => { const b = QC.brand.inUse(), bm = b.id === 'bm', dot = c => `<i class="dot" style="background:${c}"></i>`; return `<button class="chip" data-go="brands">${dot(b.main)}${esc(b.name || 'Brand')}</button><button class="chip${d.pal !== 'purple' ? ' on' : ''}" data-cpal="gold">${bm ? 'Gold' : dot(b.main) + 'Light'}</button><button class="chip${d.pal === 'purple' ? ' on' : ''}" data-cpal="purple">${bm ? 'Purple' : dot(b.second) + 'Dark'}</button>`; })()) +
    (solid ? '' : [['clear', 'Clear'], ['black', 'Black'], ['green', 'Green']].map(([b, l]) => `<button class="chip${d.bg === b ? ' on' : ''}" data-cbg="${b}">${l}</button>`).join(''));
  if (d.stops && (st.piece === 'port' || st.piece === 'strip' || st.piece === 'all')) $('c-opts').innerHTML = d.stops.map((s, i) => `<button class="chip${d.day === s[0] && d.port === s[1] ? ' on' : ''}" data-cstop="${i}">${esc(s[0] === 'Dec 26' ? '✈ Dec 26' : s[0].replace('Day ', 'D'))} ${esc(s[1])}</button>`).join('') + $('c-opts').innerHTML;
  $('c-vid').disabled = !QC.save.videoType();
  draw();
}
$('cards').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.dataset;
  if (k.ct) { st.tpl = k.ct; persist(); ui(); play(); }
  else if (k.cp) { st.piece = k.cp; persist(); ui(); play(); }
  else if (k.cs) { setE('shape', k.cs); ui(); }
  else if (k.cpal) { setE('pal', k.cpal); ui(); }
  else if (k.cbg) { setE('bg', k.cbg); ui(); }
  else if (k.cstop) { const s = TM[st.tpl].stops[+k.cstop]; setE('day', s[0]); setE('port', s[1]); setE('portLine', s[2]); ui(); play(); }
});
function textSheet() {
  CAPS = QC.brand.inUse().id === 'bm' ? CAPS_BM : CAPS_ANY;
  const d = cur(), sh = $('sheet');
  const fld = (id, l, v) => `<label class="f">${l}<input id="${id}" maxlength="60" value="${esc(v || '')}" placeholder="${l}"></label>`;
  let h = '<div class="grab"></div><h3>Text<span class="sp"></span><button class="chip" id="ctdone">Done</button></h3>';
  if (d.travel) {
    h += fld('cf-title', 'Trip title', d.title) + fld('cf-tag', 'Top line', d.tag) + fld('cf-line2', 'Second line', d.line2) + fld('cf-day', 'Day', d.day) + fld('cf-port', 'Port', d.port) + fld('cf-portLine', 'Port line', d.portLine) +
      fld('cf-nyePlace', "New Year's place", d.nyePlace) + fld('cf-endText', 'End card', d.endText) + fld('cf-endLine', 'End line', d.endLine);
  } else {
  if (d.pieces.some(p => ['title', 'strip', 'letter'].includes(p))) h += fld('cf-title', 'Title', d.title);
  if (d.pieces.includes('strip') || d.showLine2) h += fld('cf-line2', 'Second line', d.line2);
  if (d.pieces.some(p => ['tag', 'title'].includes(p))) h += fld('cf-tag', 'Series tag', d.tag);
  }
  if (d.pieces.includes('cap')) h += fld('cf-cap', 'Caption', d.caption) + `<div class="wrap">${CAPS.map(([c, l]) => `<button class="chip${d.capStyle === c ? ' on' : ''}" data-ccap="${c}">${l}</button>`).join('')}</div>`;
  h += `<button class="chip" id="ctreset">Reset words</button>`;
  sh.innerHTML = h; sh.classList.add('on'); sh.dataset.owner = 'cards';
}
$('sheet').addEventListener('input', e => { if ($('sheet').dataset.owner !== 'cards') return; const id = e.target.id || '', m = id === 'cf-cap' ? 'caption' : id.startsWith('cf-') ? id.slice(3) : null; if (m) { setE(m, e.target.value); draw(); } });
$('sheet').addEventListener('click', e => {
  if ($('sheet').dataset.owner !== 'cards') return;
  if (e.target.closest('#ctdone')) { $('sheet').classList.remove('on'); $('sheet').dataset.owner = ''; }
  const c = e.target.closest('[data-ccap]'); if (c) { setE('capStyle', c.dataset.ccap); textSheet(); draw(); }
  if (e.target.closest('#ctreset')) { const k = st.E[st.tpl] || {}; Object.keys(k).filter(x => !['shape', 'pal', 'bg'].includes(x)).forEach(x => delete k[x]); persist(); textSheet(); draw(); }
});
$('c-text').onclick = () => ($('sheet').classList.contains('on') && $('sheet').dataset.owner === 'cards') ? ($('sheet').classList.remove('on'), $('sheet').dataset.owner = '') : textSheet();
$('c-stage').addEventListener('pointerdown', () => { if ($('sheet').dataset.owner === 'cards') $('sheet').classList.remove('on'); });
const SL = { '916': '9x16', '169': '16x9', '45': '4x5', '11': '1x1' };
const fname = (d, p, ext) => `${d.name.replace(/[^A-Za-z0-9]+/g, '')}_${C.PIECES[p].name.replace(/\s+/g, '-')}_${SL[d.shape]}.${ext}`;
function why(err) {
  const c = err && err.code; if (c === 'declined') return;
  if (c === 'rate_limited') return QC.toast('One moment, then try again');
  if (c === 'host_unavailable') return QC.toast('Open this in a browser or on your laptop to save');
  if (c === 'novideo') return QC.toast("This browser can't make video. Try Safari or Chrome.");
  QC.toast("Saving isn't available in this view");
}
async function savePng() { const d = cur(), c = document.createElement('canvas'); C.render(c, d, st.piece, { bg: d.bg === 'clear' ? '' : d.bg }); try { const r = await QC.save.save(fname(d, st.piece, 'png'), await QC.save.toBlob(c)); if (r && r.status === 'saved') QC.toast('Saved'); } catch (e) { why(e); } }
async function saveVid() {
  const d = cur(), c = document.createElement('canvas'), sh = $('sheet'), bg = d.bg === 'clear' ? 'black' : d.bg;
  sh.dataset.owner = 'cards'; sh.innerHTML = `<div class="grab"></div><h3>Making video</h3><div class="prog"><i id="cpg"></i></div>`; sh.classList.add('on');
  C.render(c, d, st.piece, { t: 0, bg });
  try {
    const out = await QC.save.record(c, t => { C.render(c, d, st.piece, { t, bg, video: true }); C.render(cv, d, st.piece, { t, bg, video: true }); }, 3, p => { const g = $('cpg'); if (g) g.style.width = Math.min(100, p * 100) + '%'; });
    sh.innerHTML = `<div class="grab"></div><h3>Video ready</h3><button class="gbtn" id="cvsave" style="width:100%">Save ${out.ext.toUpperCase()}</button>`;
    $('cvsave').onclick = async () => { try { const r = await QC.save.save(fname(d, st.piece, out.ext), out.blob); sh.classList.remove('on'); if (r && r.status === 'saved') QC.toast('Saved'); } catch (e) { why(e); } };
  } catch (e) { sh.classList.remove('on'); why(e); }
  draw();
}
async function saveSet() {
  const d = cur(), files = [];
  for (const p of d.pieces) {
    if (p === 'port' && d.stops) { // every stop of the trip, one card each
      for (let i = 0; i < d.stops.length; i++) { const s = d.stops[i], c = document.createElement('canvas'); C.render(c, { ...d, day: s[0], port: s[1], portLine: s[2] }, 'port', {}); files.push({ name: `${String(i).padStart(2, '0')}_${(s[0] + '-' + s[1]).replace(/[^A-Za-z0-9]+/g, '-')}.png`, blob: await QC.save.toBlob(c) }); }
      continue;
    }
    const c = document.createElement('canvas'); C.render(c, d, p, { bg: d.bg === 'clear' ? '' : d.bg }); files.push({ name: fname(d, p, 'png'), blob: await QC.save.toBlob(c) });
  }
  try { const r = await QC.save.save(`${d.name.replace(/[^A-Za-z0-9]+/g, '')}_set_${SL[d.shape]}.zip`, await QC.save.zip(files)); if (r && r.status === 'saved') QC.toast('Saved'); } catch (e) { why(e); }
}
$('c-png').onclick = savePng; $('c-vid').onclick = saveVid; $('c-set').onclick = saveSet;
addEventListener('resize', () => { if ($('cards').classList.contains('on')) fitC(); });
QC.cardsScreen = { show() { requestAnimationFrame(() => { ui(); C.ready().then(() => { draw(); play(); }); }); } };
}
