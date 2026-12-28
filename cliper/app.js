/* clipER app (formerly Quick Cut): wires the bricks into the cutting room. Home (templates), editor, sheets, export. */
{
const QC = window.QC, ST = QC.store, S = ST.S, E = QC.engine, M = QC.media, X = QC.exporter, C = QC.cards;
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => { s = Math.max(0, s); const m = Math.floor(s / 60); return m + ':' + (s % 60).toFixed(1).padStart(4, '0'); };
const TM = Object.fromEntries(QC.templates.map(t => [t.id, t])); TM.blank = { id: 'blank', name: 'New project' };
const tplOf = () => QC.templates.find(t => t.id === S.tpl) || {}, lab = (k, d) => (tplOf().labels || {})[k] || d;
const SUB = { trip: 'Travel', wise: 'Theory', adv: 'How-to', bio: 'About 45 sec', perf: 'Song take', play: 'Letterhead', social: 'Creative side', portal: 'Voice-over', recap: 'Numbers',
  hook: 'Hook up top', neon: 'Neon glow', clean: 'Clean title', tape: 'Camcorder' };
const CAPS_BM = [['big', 'Big Words'], ['box', 'POV'], ['neon', 'Glow Sign'], ['tape', 'Session Tape'], ['serif', 'New Single'], ['lyric', 'Lyric Line'], ['bubble', 'Pop'], ['punk', 'Punk'], ['indie', 'Indie'], ['alt', 'Alt'], ['hiphop', 'Hip-Hop'], ['country', 'Country'], ['pop', 'Gold pop'], ['glow', 'Series glow'], ['band', 'Letterhead'], ['pill', 'Purple pill'], ['clean', 'Clean']];
const CAPS_ANY = [['big', 'Big Words'], ['box', 'POV'], ['neon', 'Glow Sign'], ['tape', 'Session Tape'], ['serif', 'New Single'], ['lyric', 'Lyric Line'], ['bubble', 'Pop'], ['punk', 'Punk'], ['indie', 'Indie'], ['alt', 'Alt'], ['hiphop', 'Hip-Hop'], ['country', 'Country'], ['pop', 'Bold'], ['glow', 'Glow'], ['band', 'Band'], ['pill', 'Pill'], ['clean', 'Clean']];
const B = QC.brand, pb = () => B.get(S.brand);
let CAPSTYLES = CAPS_BM; const capsFor = () => { CAPSTYLES = pb().id === 'bm' ? CAPS_BM : CAPS_ANY; };
const STICKERS = [['logo', ''], ['gold', 'OUT NOW'], ['live', 'LIVE'], ['purple', 'NEW MUSIC'], ['out', 'LINK IN BIO'], ['gold', 'PART 2'], ['out', 'SWIPE ➜'], ['live', '1 OF 3'], ['gold', 'NOW ENROLLING'], ['out', 'PRACTICE TIP'], ['gold', 'BOOK A LESSON']];
const EMOJI = '🎸 🎹 🥁 🎤 🎧 🎶 🎼 🔥 🤘 ✨ ⭐ 💯 👏 🙌 😂 😎 🤯 👀 ❤️ 💛 👉 ⬇️ ✅ 🎉'.split(' ');
let lastSheet = '';
let screen = 'home', prevScreen = 'home', sel = null, selItem = null, selCap = null, sheetName = '', P = 40;

/* ---------- screens ---------- */
let brandsFrom = 'home';
function go(id) {
  if (id === 'back') id = prevScreen;
  if (id === 'brandsback') id = brandsFrom || 'home';
  if (id === 'brands' && screen !== 'setup' && screen !== 'brands') brandsFrom = screen;
  if (screen !== id && id !== 'help') prevScreen = screen;
  if (id === 'help') prevScreen = screen;
  screen = id; $('sheet').dataset.owner = ''; closeSheet(); if (E.playing) E.pause();
  document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id));
  if (id === 'home') { home(); if (S.segs.length) document.querySelector('#home .body').scrollTop = 0; } // Back to your edit sits up top
  if (id === 'edit') requestAnimationFrame(() => { fit(); build(); });
  if (id === 'cards' && QC.cardsScreen) QC.cardsScreen.show();
  if (id === 'brands' && QC.brandScreen) QC.brandScreen.show();
}
QC.go = go; QC.screen = () => screen;
B.on(() => { if (screen === 'home') home(); }); B.onLogo(() => { if (screen === 'home') home(); });
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  const n = e.target.closest('[data-new]'); if (n) { ST.useTemplate(n.dataset.new); sel = selItem = selCap = null; E.t = 0; go('edit'); ST.emit(); return; }
  const q = e.target.closest('[data-tip]'); if (q) { $('tipt').innerHTML = TIPS[q.dataset.tip] || ''; $('tip').classList.add('on'); }
});
$('tip').onclick = () => $('tip').classList.remove('on');
const TIPS = {
  yours: 'Your posts, in the brand you picked. Tap one to change it.',
  new: 'Pick a look. Your brand is already on it. Then add clips and trim.',
  edit: 'Slide the film, or drag sideways on the video, to scrub. Tap the <b>scissors</b> to cut. Tap a piece for its tools. <b>Hold</b> a piece, then drag to move it. Drag text on the video.',
  cards: 'Branded cards and overlays with no footage. <b>Picture</b> comes out see-through. <b>Set</b> is every piece as a ZIP.',
  cap: 'Tap <b>+</b> to add a caption where the gold line is. Auto captions need a speech service, so type or paste.',
  music: 'Music dips when someone talks.',
  sync: 'Sound late on headphones? Slide right until lips match.',
  splice: 'Slide the film under the red blade. Pick <b>Start</b>, <b>Split</b> or <b>End</b>, then pull the lever. The window shows the exact frame. ‹ › move one frame.', export: 'It plays once while it records. Keep the screen on.',
  brand: 'This project\'s brand and words. Words are remembered for this template.',
  brands: 'Tap a brand to change it. <b>In use</b> goes on new projects.', speed: '1.05 to 1.08x for live cuts.'
};
let tt; function toast(m) { const el = $('toast'); el.textContent = m; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2200); }
QC.toast = toast;

/* ---------- home: your brand, then the looks, then plain editing ---------- */
function home() {
  const cur = B.inUse(), n = S.segs.length;
  $('now').innerHTML = n ? `<button class="tc big" data-go="edit" style="width:100%;margin-bottom:18px"><div class="mf"><svg class="i" style="color:var(--gold2)"><use href="#i-vid"/></svg></div><div><b>Back to your edit</b><small>${esc(TM[S.tpl].name)} · ${n} piece${n > 1 ? 's' : ''}</small></div></button>` : '';
  if (!$('ybp').firstChild) $('ybp').innerHTML = QC.wear.html();
  if (QC.brandScreen) QC.wear.draw($('ybp'), cur);
  $('ybs').innerHTML = B.list().map(b => `<button class="chip${b.id === cur.id ? ' on' : ''}" data-wearuse="${b.id}">${dot(b.main)}${esc(b.name || 'Untitled')}</button>`).join('') + '<button class="chip" data-wearnew="1"><svg class="i"><use href="#i-plus"/></svg>New</button>';
  $('tgrid').innerHTML = tplButtons('new');
  $('tgrid').querySelectorAll('[data-tplbtn]').forEach(c => C.badge(c, { ...TM[c.dataset.tplbtn], brand: cur.id }));
}
$('yb').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.wear) { brandsFrom = 'home'; QC.brandScreen.wizard('edit', B.useId()); }
  if (d.wearuse) B.use(d.wearuse); // everything below redraws in that brand
  if (d.wearnew) { brandsFrom = 'home'; QC.brandScreen.wizard('new'); }
});

/* every template button is drawn as that template's own title, in its own look */
const shown = () => QC.templates.filter(t => !t.hidden);
function tplButtons(kind) {
  const b = t => `<button class="tpb${kind === 'set' && S.tpl === t.id ? ' on' : ''}" data-${kind === 'set' ? 'tplset' : 'new'}="${t.id}" aria-label="${esc(t.name)}"><canvas data-tplbtn="${t.id}" width="520" height="200"></canvas></button>`;
  const mine = shown().filter(t => !t.group), genre = shown().filter(t => t.group === 'genre'), studio = shown().filter(t => t.group === 'studio');
  return `<div class="tplg">${mine.map(b).join('')}</div>` + (genre.length ? `<h2 class="grp">Genres</h2><div class="tplg">${genre.map(b).join('')}</div>` : '') + (studio.length ? `<h2 class="grp">Studio</h2><div class="tplg">${studio.map(b).join('')}</div>` : '');
}
/* ---------- editor ---------- */
const cv = $('cv'), stage = $('stage');
E.mount(cv);
function fit() {
  const [w, h] = E.size(), r = w / h, W = stage.clientWidth - 16, H = stage.clientHeight - 16; if (W <= 0 || H <= 0) return;
  let a = W, b = a / r; if (b > H) { b = H; a = b * r; }
  cv.style.width = (a | 0) + 'px'; cv.style.height = (b | 0) + 'px';
}
addEventListener('resize', () => { fit(); tl(); });
function build() {
  $('tplchip').textContent = S.tpl === 'blank' ? 'Template' : TM[S.tpl].name;
  stage.classList.toggle('noclips', !S.segs.length);
  tools(); tl(); fit();
}
ST.on(() => { if (screen === 'edit') { build(); if (sheetName && sheetName !== 'export' && sheetName !== 'splice') sheet(sheetName, true); } });
E.on(() => { stage.classList.toggle('playing', E.playing); $('ppi').innerHTML = E.playing ? '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>' : '<path d="M6 4l14 8-14 8z"/>'; });

/* timeline: film strip, tapes, music */
let progScroll = false;
function tl() {
  const total = ST.total(), W = $('tls').clientWidth || 360, pad = W / 2;
  P = total > 90 ? 12 : total > 40 ? 22 : 40;
  $('tli').style.width = (total * P + W) + 'px';
  let h = '', st = ST.titleLen();
  if (st) h += `<div class="seg card" style="left:${pad}px;width:${st * P}px">TITLE</div>`;
  S.segs.forEach(s => {
    const c = M.clips[s.clip], L = ST.segLen(s), full = c ? c.dur / S.speed * P : L * P;
    h += `<div class="seg${sel === s.id ? ' sel' : ''}" data-seg="${s.id}" role="button" aria-label="Clip ${S.segs.indexOf(s) + 1}" style="left:${pad + st * P}px;width:${L * P}px;${c && c.strip ? `background-image:url(${c.strip});background-size:${full}px 100%;background-position:${-s.a / S.speed * P}px 0` : ''}">${s.zoom ? `<span class="zb">${s.zoom === 'hands' ? '🖐' : '🙂'}</span>` : (s.scale && s.scale !== 1 ? '<span class="zb">⤢</span>' : '')}</div>`;
    st += L;
  });
  if (S.parts.end && S.segs.length) h += `<div class="seg card" style="left:${pad + st * P}px;width:${ST.END * P}px">END</div>`;
  if (!S.segs.length) h = `<button class="seg card" id="addfilm" style="left:${pad - 70}px;width:140px;border:2px dashed var(--gold);font:700 13px system-ui">+ Add clips</button>`;
  $('lfilm').innerHTML = h;
  const af = $('addfilm'); if (af) af.onclick = () => $('fClip').click();
  $('ltape').innerHTML = (S.parts.cap ? S.caps.map(c => `<div class="tape cp${selCap === c.id ? ' sel' : ''}" data-cap="${c.id}" style="left:${pad + c.s * P}px;width:${Math.max(16, (c.e - c.s) * P - 2)}px">${esc(c.text || '…')}</div>`).join('') : '') +
    S.items.map(it => `<div class="tape${it.kind === 'text' ? '' : ' em'}${selItem === it.id ? ' sel' : ''}" data-ti="${it.id}" style="left:${pad + it.s * P}px;width:${Math.max(16, (it.e - it.s) * P - 2)}px;top:${it.kind === 'text' ? 0 : 0}px">${esc(it.kind === 'sticker' && it.style === 'logo' ? 'Logo' : it.txt)}</div>`).join('');
  const m = M.music;
  $('lmag').innerHTML = m && S.audio.musicOn && total ? `<div class="mag" style="left:${pad}px;width:${total * P}px">♪ ${esc(m.name)}${S.audio.dip ? ' · dips under talking' : ''}</div>` : '';
  $('segbar').classList.toggle('on', !!sel && S.segs.some(s => s.id === sel));
  $('len').textContent = fmt(total).replace(/\.\d$/, '');
  scrollTo_();
}
/* Scrubbing the timeline, also while it plays: a finger (or wheel) on the timeline takes over at once,
   the sound stops while dragging, and playback carries on from the new spot when the film settles. */
let lastProg = -99, finger = false, wasPlaying = false, resumeT = 0;
function scrollTo_() { const x = Math.round(E.t * P); lastProg = x; progScroll = true; $('tls').scrollLeft = x; requestAnimationFrame(() => { progScroll = false; }); }
function grab() { if (E.playing) { wasPlaying = true; E.pause(); } clearTimeout(resumeT); }
function settle() { clearTimeout(resumeT); resumeT = setTimeout(() => { if (!finger && wasPlaying) { wasPlaying = false; E.play(); } }, 160); }
const tlsEl = $('tls');
tlsEl.addEventListener('touchstart', () => { finger = true; grab(); }, { passive: true });
tlsEl.addEventListener('touchend', () => { finger = false; settle(); }, { passive: true });
tlsEl.addEventListener('touchcancel', () => { finger = false; settle(); }, { passive: true });
tlsEl.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { finger = true; grab(); } });
addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && finger) { finger = false; settle(); } });
tlsEl.addEventListener('scroll', () => {
  const x = tlsEl.scrollLeft;
  if (lift) return; // the film rolls under a lifted clip; no scrubbing
  if (Math.abs(x - lastProg) < 2) return; // our own playhead move, not a finger
  if (progScroll && !finger) return;
  lastProg = -99; grab();
  E.seek(x / P);
  if (!finger) settle(); // momentum after the finger lifts, or a wheel: resume once it stops
}, { passive: true });
(function tick() { if (screen === 'edit') { $('time').innerHTML = '<b>' + fmt(E.t) + '</b> / ' + fmt(ST.total()).replace(/\.\d$/, ''); if (E.playing && !finger) scrollTo_(); } requestAnimationFrame(tick); })();
$('pp').onclick = () => E.toggle();
$('undo').onclick = () => { if (!ST.canUndo()) return toast('Nothing to undo'); ST.undo(); };
$('redo').onclick = () => ST.redo();
if ($('sample')) $('sample').onclick = async () => {
  try { const r = await fetch('clip.mp4'); if (!r.ok) throw 0; const b = await r.blob(); const c = await M.addClip(b, 'Sample clip'); ST.change(S => { S.segs.push({ id: ST.id(), clip: c.id, a: 0, b: c.dur, zoom: '' }); }); E.seek(0); }
  catch (e) { toast("Couldn't load the sample"); }
};
$('tplchip').onclick = () => sheet('tpl');

/* scissors */
let actx;
function snipSound() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume();
    const n = actx.sampleRate * 0.06, b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
    f.type = 'highpass'; f.frequency.value = 2500; g.gain.value = 0.5; s.buffer = b; s.connect(f).connect(g).connect(actx.destination); s.start();
  } catch (e) {}
}
$('snip').onclick = () => {
  E.pause(); snipSound();
  $('snip').classList.add('cut'); setTimeout(() => $('snip').classList.remove('cut'), 160);
  const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  const loc = ST.locate(E.t);
  if (!loc || loc.kind !== 'clip') return toast(S.segs.length ? 'Slide onto the film' : 'Add clips first');
  const at = loc.seg.a + (E.t - loc.start) * S.speed;
  if (at - loc.seg.a < 0.2 || loc.seg.b - at < 0.2) return toast('Too close to an edge');
  ST.change(S => { const i = S.segs.indexOf(loc.seg); S.segs.splice(i, 1, { ...loc.seg, b: at }, { ...loc.seg, id: ST.id(), a: at }); });
};
$('lfilm').addEventListener('click', e => { if (eatClick) return; const s = e.target.closest('[data-seg]'); if (!s) return; sel = sel === s.dataset.seg ? null : s.dataset.seg; selItem = selCap = null; if (sel) E.seek(Math.max(ST.segStart(sel) + 0.01, Math.min(E.t, ST.segStart(sel) + ST.segLen(S.segs.find(x => x.id === sel)) - 0.05))); closeSheet(); tl(); tools(); });
/* Reorder: press and hold a piece of film (~0.35 s) to pick it up, drag, let go to drop.
   A quick drag still scrubs. Near either edge the film rolls. Captions and text that sit inside a clip go with it. */
let lift = null, hold = null, eatClick = false;
const HOLD = 350, SLOP = 8, EDGE = 44;
function holdBegin(segEl, x, y, mouse) {
  holdCancel();
  hold = { id: segEl.dataset.seg, el: segEl, x, y, mouse, t: setTimeout(() => pickUp(x), HOLD) };
}
function holdCancel() { if (hold) clearTimeout(hold.t); hold = null; }
function pickUp(x) {
  if (!hold || lift) return;
  const { id, el } = hold; holdCancel();
  const r = el.getBoundingClientRect(), tr = tlsEl.getBoundingClientRect();
  const g = el.cloneNode(true); g.className = 'seg ghost'; g.removeAttribute('data-seg');
  const gw = Math.max(44, Math.min(r.width || 90, 120)), gh = (r.height || 70);
  g.style.cssText += `;position:fixed;left:${x - gw / 2}px;top:${(r.top || tr.top + 10) - 8}px;width:${gw}px;height:${gh}px;bottom:auto`;
  document.body.appendChild(g);
  el.classList.add('lifted');
  const mk = document.createElement('div'); mk.className = 'dropmk'; $('lfilm').appendChild(mk);
  lift = { id, el, g, gw, mk, x, idx: S.segs.findIndex(s => s.id === id), raf: 0 };
  try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
  liftMove(x); edgeRoll();
}
function dropIndex(x) {
  const tr = tlsEl.getBoundingClientRect(), pad = (tlsEl.clientWidth || 360) / 2;
  const t = (tlsEl.scrollLeft + (x - tr.left) - pad) / P;
  const others = S.segs.filter(s => s.id !== lift.id);
  let idx = 0; others.forEach(s => { if (ST.segStart(s.id) + ST.segLen(s) / 2 < t) idx++; });
  return { idx, others, pad };
}
function liftMove(x) {
  lift.x = x; lift.g.style.left = (x - lift.gw / 2) + 'px';
  const { idx, others, pad } = dropIndex(x);
  const at = idx === 0 ? (others.length ? ST.segStart(others[0].id) : ST.titleLen()) : ST.segStart(others[idx - 1].id) + ST.segLen(others[idx - 1]);
  lift.to = idx; lift.mk.style.left = (pad + at * P - 2) + 'px';
}
function edgeRoll() {
  if (!lift) return;
  const tr = tlsEl.getBoundingClientRect(), x = lift.x;
  const d = x < tr.left + EDGE ? -(tr.left + EDGE - x) : x > tr.right - EDGE ? x - (tr.right - EDGE) : 0;
  if (d) { const mx = Math.max(0, (tlsEl.scrollWidth || 1e9) - (tlsEl.clientWidth || 0)), nx = Math.min(mx, Math.max(0, tlsEl.scrollLeft + Math.sign(d) * Math.min(18, 3 + Math.abs(d) / 3))); lastProg = Math.round(nx); tlsEl.scrollLeft = nx; liftMove(x); }
  lift.raf = requestAnimationFrame(edgeRoll);
}
function liftDrop(cancel) {
  if (!lift) return;
  const { id, g, el, mk, idx, to } = lift; cancelAnimationFrame(lift.raf); lift = null;
  g.remove(); mk.remove(); el.classList.remove('lifted');
  eatClick = true; setTimeout(() => { eatClick = false; }, 400);
  sel = id; selItem = selCap = null;
  if (!cancel && to !== undefined && to !== idx) {
    const old = new Map(S.segs.map(s => [s.id, { st: ST.segStart(s.id), L: ST.segLen(s) }]));
    const home = o => { for (const [k, v] of old) if (o.s >= v.st - 0.001 && o.e <= v.st + v.L + 0.001) return k; return null; };
    const stick = [...S.caps, ...S.items].map(o => [o, home(o)]).filter(p => p[1]);
    ST.change(S => {
      const [m] = S.segs.splice(idx, 1); S.segs.splice(to, 0, m);
      let st = ST.titleLen(); const now = new Map(); S.segs.forEach(s => { now.set(s.id, st); st += ST.segLen(s); });
      stick.forEach(([o, k]) => { const dt = now.get(k) - old.get(k).st; o.s += dt; o.e += dt; });
    });
  } else { tl(); tools(); }
  E.seek(ST.segStart(id) + 0.01); tl(); tools();
}
const lfilmEl = $('lfilm');
lfilmEl.addEventListener('touchstart', e => { const s = e.target.closest('[data-seg]'); if (s && e.touches.length === 1) holdBegin(s, e.touches[0].clientX, e.touches[0].clientY, false); else holdCancel(); }, { passive: true });
addEventListener('touchmove', e => {
  const p = e.touches[0]; if (!p) return;
  if (lift) { e.preventDefault(); liftMove(p.clientX); return; }
  if (hold && !hold.mouse && Math.hypot(p.clientX - hold.x, p.clientY - hold.y) > SLOP) holdCancel();
}, { passive: false });
addEventListener('touchend', () => { holdCancel(); liftDrop(); });
addEventListener('touchcancel', () => { holdCancel(); liftDrop(true); });
lfilmEl.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; const s = e.target.closest('[data-seg]'); if (s) holdBegin(s, e.clientX, e.clientY, true); });
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  if (lift) { e.preventDefault(); liftMove(e.clientX); return; }
  if (hold && hold.mouse && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 5) { hold.x = e.clientX; pickUp(e.clientX); }
});
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') return; holdCancel(); liftDrop(); });
lfilmEl.addEventListener('contextmenu', e => { if (e.target.closest('[data-seg]')) e.preventDefault(); });
$('ltape').addEventListener('click', e => {
  const c = e.target.closest('[data-cap]'), i = e.target.closest('[data-ti]');
  if (c) { selCap = c.dataset.cap; selItem = null; E.seek(S.caps.find(x => x.id === selCap).s + 0.05); sheet('cap'); }
  if (i) { selItem = i.dataset.ti; selCap = null; E.sel = selItem; const it = S.items.find(x => x.id === selItem); E.seek(it.s + 0.05); sheet(it.kind === 'text' ? 'text' : 'emoji'); }
});
$('segbar').addEventListener('click', e => { const b = e.target.closest('[data-seg]'); if (b) segAction(b.dataset.seg); });
function segAction(a) {
  if (!sel) return;
  const i = S.segs.findIndex(s => s.id === sel); if (i < 0) return;
  if (a === 'dup') { const c = { ...S.segs[i], id: ST.id() }; ST.change(S => { S.segs.splice(i + 1, 0, c); }); sel = c.id; E.seek(ST.segStart(c.id) + 0.01); return; }
  if (a === 'toss') {
    const el = document.querySelector(`#lfilm [data-seg="${sel}"]`); el && el.classList.add('toss'); snipSound();
    setTimeout(() => { const id = sel; sel = null; ST.change(S => { S.segs = S.segs.filter(s => s.id !== id); }); E.seek(Math.min(E.t, ST.total())); }, 320);
    return;
  }
  ST.change(S => {
    if (a === 'left' && i > 0) [S.segs[i - 1], S.segs[i]] = [S.segs[i], S.segs[i - 1]];
    if (a === 'right' && i < S.segs.length - 1) [S.segs[i + 1], S.segs[i]] = [S.segs[i], S.segs[i + 1]];
    if (a === 'hands' || a === 'face') S.segs[i].zoom = a;
    if (a === 'nozoom') { S.segs[i].zoom = ''; delete S.segs[i].scale; delete S.segs[i].ox; delete S.segs[i].oy; }
  });
  E.seek(ST.segStart(sel) + 0.01);
}

/* add clips + music */
$('addfirst').onclick = () => $('fClip').click();
$('fClip').onchange = async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
  toast(files.length > 1 ? `Adding ${files.length} clips…` : 'Adding clip…');
  let added = 0;
  for (const f of files) {
    try { const c = await M.addClip(f, f.name); ST.change(S => { S.segs.push({ id: ST.id(), clip: c.id, a: 0, b: c.dur, zoom: '' }); }); added++; }
    catch (err) { toast(`Couldn't open ${f.name}`); }
  }
  if (added) { closeSheet(); E.seek(E.t); }
};
$('fMusic').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { await M.setMusic(f, f.name.replace(/\.[^.]+$/, '')); ST.change(S => { S.audio.musicOn = true; }); } catch (err) { toast("Couldn't open that song"); }
};

/* drag text and stickers on the video; tap empty video to play/pause */
let drag = null;
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * cv.width, py = (e.clientY - r.top) / r.height * cv.height;
  const h = E.hit(px, py);
  if (h && h.kind === 'item') { const it = S.items.find(x => x.id === h.id); drag = { it, r, sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, moved: false }; cv.setPointerCapture(e.pointerId); if (E.playing) E.pause(); }
  else if (h && h.kind === 'cap') { selCap = h.id; selItem = null; E.sel = null; sheet('cap'); }
  else { drag = { tap: true, sx: e.clientX, t0: E.t, r }; try { cv.setPointerCapture(e.pointerId); } catch (err) {} }
});
cv.addEventListener('pointermove', e => {
  if (drag && drag.tap && S.segs.length) { // drag sideways on the video to scrub
    const dx = e.clientX - drag.sx;
    if (!drag.scrub && Math.abs(dx) > 8) { drag.scrub = true; drag.wasPlaying = E.playing; if (E.playing) E.pause(); drag.t0 = E.t; drag.sx = e.clientX; }
    if (drag.scrub) { const span = Math.min(ST.total(), 12); E.seek(Math.max(0, Math.min(ST.total() - 0.01, drag.t0 + dx / drag.r.width * span))); scrollTo_(); }
    return;
  }
  if (!drag || !drag.it) return;
  const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
  if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 5) { drag.moved = true; ST.commit(); }
  if (drag.moved) { drag.it.x = Math.max(0.03, Math.min(0.97, drag.ox + dx / drag.r.width)); drag.it.y = Math.max(0.03, Math.min(0.97, drag.oy + dy / drag.r.height)); }
});
cv.addEventListener('pointerup', () => {
  if (!drag) return;
  if (drag.tap && drag.scrub) { if (drag.wasPlaying) E.play(); /* carries on from the new spot; stays paused if it was paused */ }
  else if (drag.tap) { if (sheetName) closeSheet(); else if (S.segs.length) E.toggle(); }
  else if (!drag.moved) { selItem = drag.it.id; selCap = null; E.sel = selItem; sheet(drag.it.kind === 'text' ? 'text' : 'emoji'); }
  else ST.emit();
  drag = null;
});

/* pinch the video to resize the piece under the playhead: spread = bigger, pinch = smaller.
   Two fingers also move it. On a laptop: trackpad pinch, or the scroll wheel over the video. */
const Z_MIN = 0.5, Z_MAX = 4;
function pieceHere() { const l = ST.locate(Math.min(E.t, ST.total() - 1e-3)); return l && l.kind === 'clip' ? l.seg : null; }
function zoomAt(seg, k, fx, fy) { // new size k, keeping the spot under (fx, fy) (0..1 of the frame) where it is
  k = Math.max(Z_MIN, Math.min(Z_MAX, k)); if (Math.abs(k - 1) < 0.04) k = 1;
  const k0 = seg.scale || 1, ox = seg.ox || 0, oy = seg.oy || 0, r = k / k0;
  seg.ox = (fx - 0.5) - ((fx - 0.5) - ox) * r; seg.oy = (fy - 0.5) - ((fy - 0.5) - oy) * r; seg.scale = k;
  if (k === 1 && Math.abs(seg.ox) < 0.02 && Math.abs(seg.oy) < 0.02) { delete seg.scale; delete seg.ox; delete seg.oy; }
}
function zoomTip(seg) { const k = (seg && seg.scale) || 1; toast(k === 1 ? 'Full size' : Math.round(k * 100) + '%'); }
let pinch = null;
const tFrac = (t, r) => [(t.clientX - r.left) / r.width, (t.clientY - r.top) / r.height];
cv.addEventListener('touchstart', e => {
  if (e.touches.length !== 2) return;
  const seg = pieceHere(); if (!seg) return;
  e.preventDefault(); drag = null; if (E.playing) E.pause();
  const r = cv.getBoundingClientRect(), [a, b] = [tFrac(e.touches[0], r), tFrac(e.touches[1], r)];
  pinch = { seg, r, d0: Math.hypot((a[0] - b[0]) * r.width, (a[1] - b[1]) * r.height), k0: seg.scale || 1, ox0: seg.ox || 0, oy0: seg.oy || 0, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, started: false };
}, { passive: false });
cv.addEventListener('touchmove', e => {
  if (!pinch || e.touches.length < 2) return; e.preventDefault();
  const p = pinch, r = p.r, [a, b] = [tFrac(e.touches[0], r), tFrac(e.touches[1], r)];
  const d = Math.hypot((a[0] - b[0]) * r.width, (a[1] - b[1]) * r.height), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
  if (!p.started) { if (Math.abs(d - p.d0) < 6 && Math.hypot((cx - p.cx) * r.width, (cy - p.cy) * r.height) < 6) return; p.started = true; ST.commit(); }
  const seg = p.seg; seg.scale = p.k0; seg.ox = p.ox0; seg.oy = p.oy0;
  zoomAt(seg, p.k0 * d / Math.max(1, p.d0), p.cx, p.cy); // size around where the fingers started
  seg.ox = (seg.ox || 0) + (cx - p.cx); seg.oy = (seg.oy || 0) + (cy - p.cy); // and follow the fingers
  if (!seg.scale && (seg.ox || seg.oy)) seg.scale = 1;
  E.draw();
}, { passive: false });
const pinchEnd = e => { if (!pinch) return; if (e.touches.length < 2) { const p = pinch; pinch = null; if (p.started) { ST.emit(); zoomTip(p.seg); } } };
cv.addEventListener('touchend', pinchEnd); cv.addEventListener('touchcancel', pinchEnd);
// Safari on a Mac sends its own pinch events from the trackpad
let gz = null;
cv.addEventListener('gesturestart', e => { const seg = pieceHere(); if (!seg) return; e.preventDefault(); ST.commit(); const r = cv.getBoundingClientRect(); gz = { seg, k0: seg.scale || 1, ox0: seg.ox || 0, oy0: seg.oy || 0, f: [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] }; });
cv.addEventListener('gesturechange', e => { if (!gz || pinch) return; e.preventDefault(); const g = gz; g.seg.scale = g.k0; g.seg.ox = g.ox0; g.seg.oy = g.oy0; zoomAt(g.seg, g.k0 * e.scale, g.f[0], g.f[1]); E.draw(); });
cv.addEventListener('gestureend', e => { if (!gz) return; e.preventDefault(); const s = gz.seg; gz = null; ST.emit(); zoomTip(s); });
// Chrome/Edge trackpad pinch (arrives as a wheel with Ctrl) and the mouse wheel over the video
let wz = 0;
cv.addEventListener('wheel', e => {
  const seg = pieceHere(); if (!seg) return; e.preventDefault();
  if (!wz) ST.commit(); clearTimeout(wz); wz = setTimeout(() => { wz = 0; ST.emit(); zoomTip(seg); }, 350);
  if (E.playing) E.pause();
  const r = cv.getBoundingClientRect(), dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
  zoomAt(seg, (seg.scale || 1) * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0015)), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  E.draw();
}, { passive: false });

/* items and captions */
function vRange() { const a = ST.titleLen(); return [a, a + ST.videoLen()]; }
function addItem(kind, txt, style) {
  if (!S.segs.length) return toast('Add clips first');
  // starts at the playhead, or where the video starts when the playhead is on the title or end card; never a sliver at the very end
  const [a, b] = vRange(), s = Math.min(Math.max(E.t, a), Math.max(a, b - 3)), e = Math.min(b, s + 4);
  let y = kind === 'text' ? 0.3 : 0.2; // above the paused play button; a new one goes under any already showing there
  while (y < 0.8 && S.items.some(o => o.s < e && o.e > s && Math.abs(o.x - 0.5) < 0.25 && Math.abs(o.y - y) < 0.07)) y += 0.09;
  const it = { id: ST.id(), kind, txt, style, x: 0.5, y, size: 1, s, e };
  ST.change(S => { S.items.push(it); }); selItem = it.id; E.sel = it.id; showAt(it.s, it.e); return it;
}
function showAt(s, e) { if (E.t < s || E.t >= e) { if (E.playing) E.pause(); E.seek(s + 0.05); scrollTo_(); } } // move the playhead so what was just added is on screen
function addCap() {
  if (!S.segs.length) return toast('Add clips first');
  const [a, b] = vRange(), s = Math.min(Math.max(E.t, a), Math.max(a, b - 2.5)), c = { id: ST.id(), s, e: Math.min(b, s + 2.5), text: '' };
  ST.change(S => { S.caps.push(c); S.caps.sort((x, y) => x.s - y.s); S.parts.cap = 1; }); selCap = c.id;
  showAt(c.s, c.e); sheet('cap'); setTimeout(() => { const el = document.querySelector(`[data-capt="${c.id}"]`); el && el.focus(); }, 60);
}

/* ---------- tools + sheets ---------- */
const TOOLS = [['add', 'Add', 'i-plus'], ['cut', 'Cut', 'i-cut'], ['text', 'Text', 'i-text'], ['emoji', 'Emoji', 'i-emo'], ['cap', 'Captions', 'i-cc'], ['music', 'Music', 'i-music'], ['speed', 'Speed', 'i-speed'], ['brand', 'Brand', 'i-brand'], ['shape', 'Shape', 'i-shape']];
const CLIP_TOOLS = [['toss', 'Delete', 'i-trash'], ['back', 'Back', 'i-back'], ['splice', 'Splicer', 'i-cut'], ['split', 'Split', 'i-cut'], ['hands', 'Hands', ':🖐'], ['face', 'Face', ':🙂'], ['nozoom', '1x', ':⤢'], ['left', 'Earlier', 'i-left'], ['right', 'Later', 'i-right'], ['dup', 'Copy', 'i-plus']];
const icon = i => i[0] === ':' ? `<span class="em">${i.slice(1)}</span>` : `<svg class="i"><use href="#${i}"/></svg>`;
function tools() {
  const clipMode = !!sel && S.segs.some(s => s.id === sel);
  const tb = $('tools'), was = tb.dataset.mode, mode = clipMode ? 'clip' : 'main';
  const html = (clipMode ? CLIP_TOOLS : TOOLS).map(([k, l, i]) => `<button class="tool${sheetName === k ? ' on' : ''}${k === 'back' ? ' back' : ''}${k === 'toss' ? ' del' : ''}" data-tool="${k}">${icon(i)}${l}</button>`).join(''); if (tb._h !== html) { tb.innerHTML = html; tb._h = html; } // same buttons: keep them, so a tap that blurs the typing box still lands
  tb.dataset.mode = mode; if (was !== mode) tb.scrollLeft = 0; // Delete sits first: open the row at its left end
}
$('tools').addEventListener('click', e => {
  const b = e.target.closest('[data-tool]'); if (!b) return; const k = b.dataset.tool;
  if (k === 'back') { sel = null; closeSheet(); return tl(), tools(); }
  if (k === 'splice') { E.pause(); sheetName = 'splice'; tools(); if (!QC.splicer.open(sel, s => { sheetName = ''; tools(); tl(); if (s) E.seek(ST.segStart(s.id) + 0.01); })) toast('Pick a clip first'); return; }
  if (k === 'split') { E.seek(Math.max(E.t, ST.segStart(sel) + 0.01)); return $('snip').click(); }
  if (['hands', 'face', 'nozoom', 'left', 'right', 'dup', 'toss'].includes(k)) return segAction(k);
  if (k === 'add') return $('fClip').click();
  if (k === 'cut') { closeSheet(); return $('snip').click(); }
  if (k === 'text' || k === 'emoji') { selItem = null; E.sel = null; }
  if (k === 'cap') selCap = null;
  sheet(sheetName === k ? '' : k);
});
const sw = (k, on, l) => `<div class="tgl">${l}<button class="sw${on ? ' on' : ''}" data-sw="${k}" aria-label="${l}"></button></div>`;
const lenRow = id => `<div class="wrap"><button class="chip" data-len="-1">− 1 sec</button><button class="chip" data-len="1">+ 1 sec</button><button class="chip" data-len="all">Whole video</button><button class="chip" data-del="${id}"><svg class="i"><use href="#i-trash"/></svg>Delete</button></div>`;
function logoChip() { const b = pb(), l = B.logoImg(b); return l ? `<img src="${esc(l.src)}" alt="Logo" style="width:28px;max-height:28px;object-fit:contain">` : `<span class="mono">${esc(B.initials(b))}</span>`; }
// one sideways row of styles, each drawn in its own look (the same drawing the video uses)
const styleRow = (key, cur) => `<div class="strow">${CAPSTYLES.map(([s, l]) => `<button class="stc${cur === s ? ' on' : ''}" data-${key}="${s}" aria-label="${esc(l)}"><canvas data-stc="${s}" data-lab="${esc(l)}" width="280" height="96"></canvas></button>`).join('')}</div>`;
const dot = c => `<i class="dot" style="background:${esc(c)}"></i>`;
function sheet(k, keep) {
  const sh = $('sheet'); capsFor();
  if (keep && sh.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return; // don't redraw under typing
  if (sh.dataset.owner === 'splicer' && QC.splicer.isOpen()) QC.splicer.close();
  if (k && k !== 'export') lastSheet = k;
  sheetName = k; tools(); setTimeout(handle, 0); if (!k) { if (sh.dataset.owner !== 'cards') { sh.classList.remove('on'); sh.style.bottom = ''; } E.sel = null; return; }
  sh.dataset.owner = 'edit';
  const it = S.items.find(x => x.id === selItem); let h = '<div class="grab"></div>';
  if (k === 'text') {
    h += `<h3>Text<span class="sp"></span></h3>`;
    if (it && it.kind === 'text') h += `<div class="r2"><input id="txin" maxlength="80" value="${esc(it.txt)}"></div>`;
    else h += `<div class="r2"><input id="txin" maxlength="80" placeholder="Type here"><button class="gbtn" id="txadd">Add</button></div>`;
    h += styleRow('txs', it && it.kind === 'text' ? it.style : textStyle);
    if (it && it.kind === 'text') h += `<div class="sl">Size<input type="range" id="itsz" min="0.4" max="2.5" step="0.05" value="${it.size}"></div>` + lenRow(it.id);
  }
  if (k === 'emoji') {
    h += `<h3>Emoji + stickers</h3>`;
    if (it && it.kind !== 'text') h += `<div class="sl">Size<input type="range" id="itsz" min="0.3" max="3" step="0.05" value="${it.size}"></div>` + lenRow(it.id);
    h += `<div class="emo">${EMOJI.map(x => `<button data-emo="${x}">${x}</button>`).join('')}</div>
      <div class="wrap">${STICKERS.map(([s, txt], i) => `<button class="chip" data-stk="${i}">${s === 'logo' ? logoChip() : esc(txt)}</button>`).join('')}</div>`;
  }
  if (k === 'cap') {
    h += `<h3>Captions<span class="sp"></span><button class="gbtn" id="capadd" aria-label="Add a caption"><svg class="i"><use href="#i-plus"/></svg></button><button class="q" data-tip="cap">?</button></h3>
      ${sw('cap', S.parts.cap, 'Show')}<div style="margin-top:10px">${styleRow('caps', S.capStyle)}</div>
      ${S.caps.map(c => `<div class="r2"><button class="chip${selCap === c.id ? ' on' : ''}" data-capgo="${c.id}" style="min-width:64px">${fmt(c.s).replace(/\.\d$/, '')}</button><input data-capt="${c.id}" value="${esc(c.text)}" placeholder="Type the words"><button class="chip" data-capdel="${c.id}" aria-label="Delete"><svg class="i"><use href="#i-trash"/></svg></button></div>`).join('')}`;
  }
  if (k === 'music') {
    const m = M.music;
    h += `<h3>Music<span class="sp"></span><button class="q" data-tip="music">?</button></h3>
      <div class="wrap"><button class="chip on" id="mpick"><svg class="i"><use href="#i-music"/></svg>${m ? esc(m.name) : 'Pick a song'}</button></div>
      ${sw('musicOn', S.audio.musicOn, 'Music')}${sw('dip', S.audio.dip, 'Dip under talking')}${sw('fade', S.audio.fade, 'Fade at the end')}
      <div class="sl">Music<input type="range" id="mvol" min="0" max="1" step="0.05" value="${S.audio.music}"></div>
      <div class="sl"><span id="vlab">${S.audio.voice > 0 ? 'Voice' : 'Voice off'}</span><input type="range" id="vvol" min="0" max="1.5" step="0.05" value="${S.audio.voice}"></div>
      <div class="sl">Sync<input type="range" id="syncms" min="0" max="400" step="10" value="${E.syncMs ? E.syncMs() : 0}"><button class="q" data-tip="sync">?</button></div>`;
  }
  if (k === 'speed') h += `<h3>Speed<span class="sp"></span><button class="q" data-tip="speed">?</button></h3><div class="wrap">${[0.5, 0.75, 1, 1.05, 1.06, 1.08, 1.25, 1.5].map(v => `<button class="chip${S.speed === v ? ' on' : ''}" data-spd="${v}">${v}x</button>`).join('')}</div>`;
  if (k === 'brand') {
    h += `<h3>Brand · ${esc(S.tpl === 'blank' ? 'none' : TM[S.tpl].name)}<span class="sp"></span><button class="q" data-tip="brand">?</button></h3>
      ${S.pal === 'trip' ? `<div class="wrap">${[['title', 'Trip card'], ['port', 'Port card'], ['nye', "New Year's"]].map(([k, l]) => `<button class="chip${S.titleKind === k ? ' on' : ''}" data-tk="${k}">${l}</button>`).join('')}</div>
      <div class="r2"><input id="b-title" placeholder="Trip title" value="${esc(S.title)}"></div><div class="r2"><input id="b-tag" placeholder="Top line" value="${esc(S.tag)}"></div><div class="r2"><input id="b-line2" placeholder="${esc(lab('line2', 'Second line'))}" value="${esc(S.line2)}"></div>
      <div class="wrap">${(TM[S.tpl].stops || []).map((s, i) => `<button class="chip${S.day === s[0] && S.port === s[1] ? ' on' : ''}" data-stop="${i}">${esc(s[0] === 'Dec 26' ? '✈ Dec 26' : s[0].replace('Day ', 'D'))} ${esc(s[1])}</button>`).join('')}</div>
      <div class="r2"><input id="b-day" placeholder="Day" value="${esc(S.day)}"><input id="b-port" placeholder="Port" value="${esc(S.port)}"></div><div class="r2"><input id="b-portLine" placeholder="Port line" value="${esc(S.portLine)}"></div><div class="r2"><input id="b-nyePlace" placeholder="New Year's place" value="${esc(S.nyePlace)}"></div><div class="r2"><input id="b-endText" placeholder="End card" value="${esc(S.endText)}"><input id="b-endLine" placeholder="End line" value="${esc(S.endLine)}"></div>`
      : `<div class="wrap">${B.list().map(b => `<button class="chip${b.id === pb().id ? ' on' : ''}" data-pbrand="${b.id}">${dot(b.main)}${esc(b.name || 'Untitled')}</button>`).join('')}<button class="chip" data-go="brands"><svg class="i"><use href="#i-brand"/></svg>Branding</button></div>
      <div class="wrap"><button class="chip${S.pal !== 'purple' ? ' on' : ''}" data-pal="gold">${pb().id === 'bm' ? 'Gold + white' : dot(pb().main) + 'Light'}</button><button class="chip${S.pal === 'purple' ? ' on' : ''}" data-pal="purple">${pb().id === 'bm' ? 'Black + purple' : dot(pb().second) + 'Dark'}</button></div>
      <div class="r2"><input id="b-tag" placeholder="${esc(lab('tag', 'Series tag'))}" value="${esc(S.tag)}"></div><div class="r2"><input id="b-title" placeholder="${esc(lab('title', 'Title'))}" value="${esc(S.title)}"></div><div class="r2"><input id="b-line2" placeholder="${esc(lab('line2', 'Second line'))}" value="${esc(S.line2)}"></div>${tplOf().endKind === 'book' || tplOf().endKind === 'social' ? `<div class="r2"><input id="b-endText" placeholder="End card" value="${esc(S.endText)}"><input id="b-endLine" placeholder="End line" value="${esc(S.endLine)}"></div>` : ''}`}
      ${sw('title', S.parts.title, 'Title card')}${sw('end', S.parts.end, 'End card')}${sw('tag', S.parts.tag, 'Series tag')}${sw('strip', S.parts.strip, 'Name strip')}${sw('mark', S.parts.mark, 'Logo')}${sw('look', S.look, 'Warm look')}${sw('fit', S.fit === 'fit', 'Show whole frame')}${S.tpl === 'play' ? sw('letter', S.parts.letter, 'Letterhead') + sw('count', S.parts.count, 'Count-in') : ''}${(tplOf().pieces || []).includes('bloop') ? sw('bloop', S.parts.bloop, 'Bloopers at the end') : ''}${(tplOf().pieces || []).includes('head') ? sw('head', S.parts.head, 'Headline') : ''}`;
  }
  if (k === 'shape') h += `<h3>Shape</h3><div class="wrap">${[['916', '9:16'], ['169', '16:9'], ['45', '4:5'], ['11', '1:1']].map(([s, l]) => `<button class="chip${S.shape === s ? ' on' : ''}" data-shape="${s}">${l}</button>`).join('')}</div>`;
  if (k === 'tpl') h += `<h3>Template</h3><div class="wrap" style="margin-bottom:8px"><button class="chip${S.tpl === 'blank' ? ' on' : ''}" data-tplset="blank">None</button></div>${tplButtons('set')}`;
  sh.innerHTML = h; sh.classList.add('on'); dress(sh);
  sh.querySelectorAll('[data-tplbtn]').forEach(c => C.badge(c, { ...TM[c.dataset.tplbtn], brand: S.brand }));
  sh.querySelectorAll('[data-stc]').forEach(c => C.styleChip(c, c.dataset.stc, c.dataset.lab, { brand: S.brand }));
  sh.querySelectorAll('.stc.on').forEach(b => { const r = b.parentNode; r.scrollLeft = b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2; }); // the style in use sits in view
}
function closeSheet() { sheet(''); }
/* every menu that slides up can go back down: its own close button, a swipe down, a tap on the video or around it,
   or its tool again (the menu sits above the tool row, so the tools stay in reach) */
function dress(sh) {
  if (!sh.querySelector('.shx') && !E.exporting) sh.insertAdjacentHTML('afterbegin', '<button class="shx" data-shut="1" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>');
  sh.style.bottom = screen === 'edit' ? ($('tools').offsetHeight || 0) + 'px' : '';
}
const isUp = () => { const sh = $('sheet'); return sh.classList.contains('on') && sh.dataset.owner === 'edit'; };
function shut() { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (sheetName === 'splice' && QC.splicer.isOpen()) QC.splicer.close(); closeSheet(); $('sheet').style.bottom = ''; }
document.addEventListener('click', e => { if (e.target.closest('[data-shut]')) { e.stopPropagation(); shut(); } }, true);
$('stage').addEventListener('pointerdown', e => { if (isUp() && e.target !== cv && !e.target.closest('button')) shut(); });
{ // swipe a menu down to put it away (it follows the finger); swipe up on the tools or the little handle to bring the last one back
  const sh = $('sheet'), hd = $('shandle'); let y0 = null, x0 = 0, dy = 0;
  const canPull = t => sh.scrollTop <= 0 && !t.closest('input,textarea,.spl-film,.spl-lever,[type=range],.emo');
  sh.addEventListener('touchstart', e => { y0 = (e.touches.length === 1 && canPull(e.target)) ? e.touches[0].clientY : null; x0 = y0 == null ? 0 : e.touches[0].clientX; dy = 0; }, { passive: true });
  sh.addEventListener('touchmove', e => {
    if (y0 == null) return; dy = e.touches[0].clientY - y0;
    if (dy > 6 && dy > Math.abs(e.touches[0].clientX - x0)) { sh.style.transition = 'none'; sh.style.transform = `translateY(${dy}px)`; }
    else if (dy < 0) { y0 = null; sh.style.transition = ''; sh.style.transform = ''; } // scrolling the menu, not pulling it
  }, { passive: true });
  sh.addEventListener('touchend', () => {
    if (y0 == null) return; y0 = null; sh.style.transition = ''; sh.style.transform = '';
    if (dy > 70 && (isUp() || sh.dataset.owner === 'splicer')) shut();
  });
  let u0 = null;
  const upStart = e => { u0 = !isUp() && screen === 'edit' && lastSheet && e.touches.length === 1 ? e.touches[0].clientY : null; };
  const upMove = e => { if (u0 != null && e.touches[0].clientY - u0 < -35) { u0 = null; openLast(); } };
  [$('tools'), hd].forEach(el => { el.addEventListener('touchstart', upStart, { passive: true }); el.addEventListener('touchmove', upMove, { passive: true }); });
  hd.addEventListener('click', () => { if (!isUp() && lastSheet) openLast(); });
}
function openLast() { if (lastSheet === 'text' || lastSheet === 'emoji') { selItem = null; E.sel = null; } if (lastSheet === 'cap') selCap = null; sheet(lastSheet); }
function handle() { const h = $('shandle'); if (!h) return; h.style.bottom = (($('tools').offsetHeight || 64) + parseFloat(getComputedStyle($('edit')).paddingBottom || 0) - 11) + 'px'; /* sits on the tool row's top edge, clear of the film */ h.classList.toggle('on', screen === 'edit' && !!lastSheet && !isUp()); }
addEventListener('resize', () => { if (isUp()) dress($('sheet')); });
let textStyle = 'pop';
// tapping a style while typing keeps the keyboard up and the box focused, so the tap lands and the words take the look at once
['pointerdown', 'mousedown'].forEach(t => $('sheet').addEventListener(t, e => { const a = document.activeElement; if (e.target.closest('.stc') && a && a.tagName === 'INPUT') e.preventDefault(); }));
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  const it = S.items.find(x => x.id === selItem);
  if (b.id === 'txadd') { // the text is already on the video while typing; this just finishes it
    const v = $('txin').value.trim(); if (!v) return toast('Type something first');
    if (!(it && it.kind === 'text')) addItem('text', v, textStyle); else { it.txt = v; ST.commit(); ST.emit(); }
    $('txin').blur(); return sheet('text');
  }
  if (d.txs) { textStyle = d.txs; if (it && it.kind === 'text') { ST.change(() => { it.style = d.txs; }); $('sheet').querySelectorAll('[data-txs]').forEach(x => x.classList.toggle('on', x.dataset.txs === d.txs)); } else sheet('text'); return; }
  if (d.emo) { addItem('emoji', d.emo); return sheet('emoji'); }
  if (d.stk) { const [s, txt] = STICKERS[+d.stk]; addItem('sticker', txt, s); return sheet('emoji'); }
  if (d.len && it) { const [a, bb] = vRange(); ST.change(() => { if (d.len === 'all') { it.s = a; it.e = bb; } else it.e = Math.min(bb, Math.max(it.s + 0.5, it.e + +d.len)); }); return; }
  if (d.del) { ST.change(S => { S.items = S.items.filter(x => x.id !== d.del); }); selItem = null; return closeSheet(); }
  if (b.id === 'capadd') return addCap();
  if (d.capgo) { selCap = d.capgo; E.seek(S.caps.find(c => c.id === d.capgo).s + 0.05); return sheet('cap', true); }
  if (d.capdel) { ST.change(S => { S.caps = S.caps.filter(c => c.id !== d.capdel); }); return; }
  if (d.caps) { ST.change(S => { S.capStyle = d.caps; }); return sheet('cap'); }
  if (b.id === 'mpick') return $('fMusic').click();
  if (d.sw) {
    const k = d.sw;
    ST.change(S => {
      if (k in S.audio) S.audio[k] = !S.audio[k];
      else if (k === 'look') S.look = !S.look;
      else if (k === 'fit') S.fit = S.fit === 'fit' ? 'fill' : 'fit';
      else S.parts[k] = S.parts[k] ? 0 : 1;
    });
    E.seek(Math.min(E.t, ST.total())); return sheet(sheetName);
  }
  if (d.spd) { const r = E.t / Math.max(0.01, ST.total()); ST.change(S => { S.speed = +d.spd; }); E.seek(r * ST.total()); return sheet('speed'); }
  if (d.stop) { const s = TM[S.tpl].stops[+d.stop]; ST.change(S => { S.day = s[0]; S.port = s[1]; S.portLine = s[2]; }); return sheet('brand'); }
  if (d.tk) { ST.change(S => { S.titleKind = d.tk; S.parts.title = 1; }); E.seek(0.3); return sheet('brand'); }
  if (d.pal) { ST.change(S => { S.pal = d.pal; }); return sheet('brand'); }
  if (d.pbrand) { // switch this project's brand; words that were the old brand's own lines follow it
    const o = pb(), n = B.get(d.pbrand), map = v => (v && (v === o.name ? n.name : v === (o.owner || o.tagline) ? (n.owner || n.tagline || '') : v));
    ST.change(S => { S.brand = n.id; S.tag = map(S.tag); S.line2 = map(S.line2); }); return sheet('brand');
  }
  if (d.shape) { ST.change(S => { S.shape = d.shape; }); fit(); return sheet('shape'); }
  if (d.tplset) { ST.commit(); ST.useTemplate(d.tplset, true); ST.emit(); fit(); return sheet('tpl'); }
});
$('sheet').addEventListener('input', e => {
  const el = e.target, it = S.items.find(x => x.id === selItem);
  if (el.id === 'itsz' && it) { it.size = +el.value; }
  if (el.id === 'txin' && it && it.kind === 'text') { it.txt = el.value; tl(); }
  else if (el.id === 'txin' && el.value.trim()) addItem('text', el.value, textStyle); // shows on the video from the first letter, no Add needed (the sheet keeps the box and keyboard)
  if (el.dataset.capt) { const c = S.caps.find(x => x.id === el.dataset.capt); if (c) { c.text = el.value; tl(); } }
  if (el.id && el.id.startsWith('b-') && el.id.slice(2) in S && typeof S[el.id.slice(2)] === 'string') S[el.id.slice(2)] = el.value;
  if (el.id === 'b-tag') S.tag = el.value; if (el.id === 'b-title') S.title = el.value; if (el.id === 'b-line2') S.line2 = el.value;
  if (el.id === 'mvol') S.audio.music = +el.value; if (el.id === 'vvol') { S.audio.voice = +el.value; const vl = $('vlab'); if (vl) vl.textContent = S.audio.voice > 0 ? 'Voice' : 'Voice off'; } if (el.id === 'syncms' && E.setSyncMs) E.setSyncMs(+el.value);
});
$('sheet').addEventListener('change', e => {
  if (e.target.id === 'txin') { const it = S.items.find(x => x.id === selItem); if (it && it.kind === 'text' && !it.txt.trim()) { ST.change(S => { S.items = S.items.filter(x => x !== it); }); selItem = null; E.sel = null; } } if ((e.target.id || '').startsWith('b-') || ['txin', 'itsz'].includes(e.target.id) || e.target.dataset.capt) { ST.commit(); ST.emit(); } });
$('sheet').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'txin') { e.preventDefault(); if ($('txadd')) $('txadd').click(); else e.target.blur(); } });

/* ---------- export (whole video, or the Factory: one file per piece) ---------- */
let expMode = 'whole', expQ = 1, ctl = {}, outFiles = [];
$('expbtn').onclick = () => {
  if (!S.segs.length) return toast('Add clips first');
  if (!X.supported()) return toast("This browser can't record video. Try Safari or Chrome.");
  E.pause(); expSheet();
};
function expSheet() {
  sheetName = 'export'; tools(); $('sheet').dataset.owner = 'edit';
  const n = S.segs.length, sh = $('sheet');
  sh.innerHTML = `<div class="grab"></div><h3>Export<span class="sp"></span><button class="q" data-tip="export">?</button></h3>
    <div class="wrap"><button class="chip${expMode === 'whole' ? ' on' : ''}" data-em="whole">Whole video</button><button class="chip${expMode === 'chops' ? ' on' : ''}" data-em="chops">Each piece (${n})</button></div>
    <div class="wrap"><button class="chip${expQ === 1 ? ' on' : ''}" data-eq="1">1080</button><button class="chip${expQ < 1 ? ' on' : ''}" data-eq="0.667">720</button></div>
    <button class="gbtn" id="xgo" style="width:100%">Make ${expMode === 'whole' ? 'video' : n + ' clips'} · ${fmt(expMode === 'whole' ? ST.total() : ST.total() - ST.titleLen() + (n - 1) * (S.parts.end ? ST.END : 0)).replace(/\.\d$/, '')}</button>`;
  sh.classList.add('on'); dress(sh);
  sh.querySelectorAll('[data-em]').forEach(b => b.onclick = () => { expMode = b.dataset.em; expSheet(); });
  sh.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => { expQ = +b.dataset.eq; expSheet(); });
  $('xgo').onclick = runExport;
}
const base = () => (S.tpl === 'blank' ? 'clipER' : TM[S.tpl].name).replace(/[^A-Za-z0-9]+/g, '') + '_' + ({ '916': '9x16', '169': '16x9', '45': '4x5', '11': '1x1' })[S.shape];
async function runExport() {
  const sh = $('sheet'); outFiles = [];
  sh.innerHTML = `<div class="grab"></div><h3>Recording<span class="sp"></span><button class="chip" id="xstop">Stop</button></h3><div class="prog"><i id="xpg"></i></div><div class="time">Keep this screen on.</div>`;
  $('xstop').onclick = () => ctl.cancel && ctl.cancel();
  const prog = p => { const g = $('xpg'); if (g) g.style.width = Math.round(p * 100) + '%'; };
  try {
    if (expMode === 'whole') { const out = await X.run(cv, expQ, prog, ctl); if (out) outFiles.push({ name: `${base()}.${out.ext}`, blob: out.blob }); }
    else await X.chops(cv, expQ, prog, ctl, (out, i, n) => { outFiles.push({ name: `${base()}_piece${i}of${n}.${out.ext}`, blob: out.blob }); });
  } catch (err) {
    closeSheet(); fit();
    return toast(err && err.message === 'locked' ? "One clip can't be recorded here. Add it again from your device." : "Recording stopped. Try again, or try 720.");
  }
  fit();
  if (!outFiles.length) return closeSheet();
  sh.innerHTML = `<div class="grab"></div><h3>Ready</h3><div class="files">${outFiles.map((f, i) => `<button class="gbtn" data-sv="${i}">Save ${esc(f.name)} · ${(f.blob.size / 1048576).toFixed(1)} MB</button>`).join('')}
    ${outFiles.length > 1 ? '<button class="chip" id="svzip" style="justify-content:center">Save all as one ZIP</button>' : ''}</div>`;
  sh.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => saveOut(outFiles[+b.dataset.sv].name, outFiles[+b.dataset.sv].blob));
  if ($('svzip')) $('svzip').onclick = async () => saveOut(`${base()}_pieces.zip`, await QC.save.zip(outFiles));
}
async function saveOut(name, blob) {
  try { const r = await QC.save.save(name, blob); if (r && r.status === 'saved') toast('Saved'); }
  catch (e) {
    const c = e && e.code;
    if (c === 'declined') return; if (c === 'rate_limited') return toast('One moment, then try again');
    if (c === 'host_unavailable') return toast('Open this in a browser or on your laptop to save');
    toast("Saving isn't available in this view");
  }
}

home();
QC.cards.ready().then(() => { if (screen === 'home') home(); });
}
