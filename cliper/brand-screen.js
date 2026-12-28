/* Branding: the brand list and one brand editor (first open, new brand, edit). Upright phone first:
   9:16 previews, one tap opens a brand, every choice is drawn in its own look, and taps change only
   what they touch, so nothing jumps or replays. Saves into the brand brick, so every template uses it. */
{
const QC = window.QC, B = QC.brand, C = QC.cards, TM = Object.fromEntries(QC.templates.map(t => [t.id, t]));
const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = m => QC.toast && QC.toast(m);
const PUB = 'handle' in B.BM; // the public version asks for @handle + link; the studio one for phone + website

/* ---------- drawing a brand ---------- */
function sample(b) {
  const t = TM.hook || QC.templates[0];
  return { ...t, brandObj: b, brand: b.id, shape: '916', title: b.name || 'Your brand', line2: b.tagline || b.owner || '',
    caption: 'Your captions look like this', capStyle: t.capStyle || 'pop', capWord: 2, parts: ['cap'], mark: true, endKind: 'social', endText: 'Follow for more' };
}
const PIECE = { cap: 'all', end: 'end' };
function fitFont(x, txt, w, size, fam) { let s = size; x.font = `${w} ${s}px ${fam}`; const m = x.measureText(txt).width; return m > 0 ? Math.min(s, s * 0.86 * 1080 / m) : s; }
/* the brand's own card: logo, name in its font, tagline, owner and handle, on its colors (what a brand looks like at a glance) */
function brandCard(x, W, H, b, t) {
  const k = t == null ? 1 : Math.min(1, Math.max(0, t / 0.8)), e = 1 - Math.pow(1 - k, 3), f = B.font(b), u = W / 1080;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, b.dark); g.addColorStop(1, B.mix(b.second, b.dark, 0.55)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const r = x.createRadialGradient(W / 2, H * 0.36, 0, W / 2, H * 0.36, W * 0.75); r.addColorStop(0, B.rgba(b.main, 0.28)); r.addColorStop(1, B.rgba(b.main, 0)); x.fillStyle = r; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = e; x.textAlign = 'center'; x.textBaseline = 'middle';
  const cx = W / 2, cy = H * 0.36 + (1 - e) * 40 * u, R = 190 * u * (0.9 + 0.1 * e);
  x.shadowColor = B.rgba(b.main, 0.6); x.shadowBlur = 40 * u; x.fillStyle = b.main; x.beginPath(); x.arc(cx, cy, R + 12 * u, 0, 7); x.fill(); x.shadowBlur = 0;
  const img = B.logoImg(b);
  if (img && img.complete && img.naturalWidth) { x.fillStyle = b.dark; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); const s = Math.min(R * 1.6 / img.naturalWidth, R * 1.6 / img.naturalHeight); x.drawImage(img, cx - img.naturalWidth * s / 2, cy - img.naturalHeight * s / 2, img.naturalWidth * s, img.naturalHeight * s); }
  else { x.fillStyle = B.mix(b.main, '#000000', 0.12); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.fillStyle = B.onColor(b.main); x.font = `${f[2]} ${150 * u}px ${f[1]}`; x.fillText(B.initials(b), cx, cy + 6 * u); }
  const name = b.name || 'Your brand', ns = fitFont(x, name, f[2], 150, f[1]) * u;
  x.font = `${f[2]} ${ns}px ${f[1]}`; x.shadowColor = B.rgba(b.main, 0.55); x.shadowBlur = 30 * u; x.fillStyle = '#ffffff'; x.fillText(name, cx, H * 0.565); x.shadowBlur = 0;
  x.fillStyle = b.main; x.fillRect(cx - 140 * u * e, H * 0.565 + ns * 0.62, 280 * u * e, 8 * u);
  if (b.tagline) { x.font = `700 ${46 * u}px "Nunito Sans",system-ui,sans-serif`; x.fillStyle = B.mix(b.second, '#ffffff', 0.45); x.fillText(b.tagline, cx, H * 0.565 + ns * 0.62 + 80 * u); }
  if (b.owner) { x.font = `600 ${38 * u}px "Nunito Sans",system-ui,sans-serif`; x.fillStyle = 'rgba(255,255,255,.72)'; x.fillText(b.owner, cx, H * 0.565 + ns * 0.62 + (b.tagline ? 145 : 80) * u); }
  const line = (b.handle || '') || b.site || b.phone || '';
  if (line) { x.font = `800 ${44 * u}px "Nunito Sans",system-ui,sans-serif`; const w = x.measureText(line).width + 70 * u, y = H * 0.86; x.fillStyle = b.main; x.beginPath(); x.roundRect ? x.roundRect(cx - w / 2, y - 42 * u, w, 84 * u, 42 * u) : x.rect(cx - w / 2, y - 42 * u, w, 84 * u); x.fill(); x.fillStyle = B.onColor(b.main); x.fillText(line, cx, y + 2 * u); }
  x.restore();
}
const vid = b => `linear-gradient(160deg, #3b3f4a, #15161b 60%), radial-gradient(circle at 50% 40%, #555, #111)`;
function paintBig(cv, b, pv, t) {
  if (pv === 'title') { if (cv.width !== 1080) { cv.width = 1080; cv.height = 1920; } cv.style.background = b.dark; const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); brandCard(x, 1080, 1920, b, t); return; }
  cv.style.background = pv === 'cap' ? vid(b) : b.dark; C.render(cv, sample(b), PIECE[pv], { t: t == null ? 9 : t, bg: 'clear', video: t != null });
}
function paintTile(cv, b) { const w = cv.width = 270, h = cv.height = 480, x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); brandCard(x, w, h, b); }
const styleBrand = id => { const s = B.fromStyle(id); s.name = B.STYLES.find(x => x.id === id).name; return s; };
const tileHtml = (attr, name, badge) => `<button class="bt" ${attr}><canvas></canvas><span class="bn"><b>${esc(name)}</b>${badge || ''}</span></button>`;

/* ---------- brand list: tap a brand to open it ---------- */
function showList() {
  const use = B.useId();
  $('br-list').innerHTML = B.list().map(b => tileHtml(`data-bopen="${b.id}"`, b.name || 'Untitled', b.id === use ? '<i class="inuse">In use</i>' : '')).join('') +
    `<button class="bt add" data-bnew="1"><span class="plus">+</span><span class="bn"><b>New</b></span></button>`;
  $('br-styles').innerHTML = B.STYLES.map(s => tileHtml(`data-bstyle="${s.id}"`, s.name)).join('');
  const go = () => {
    document.querySelectorAll('#br-list [data-bopen] canvas').forEach(cv => paintTile(cv, B.get(cv.parentNode.dataset.bopen)));
    document.querySelectorAll('#br-styles [data-bstyle] canvas').forEach(cv => paintTile(cv, styleBrand(cv.parentNode.dataset.bstyle)));
  };
  C.ready ? C.ready().then(go) : go();
}
$('brands').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.bopen) return open('edit', d.bopen);
  if (d.bnew) return open('new', null);
  if (d.bstyle) return open('new', d.bstyle);
});

/* ---------- the editor ---------- */
const TABS = [['name', 'Name'], ['logo', 'Logo'], ['color', 'Colors'], ['font', 'Font'], ['look', 'Look'], ['links', 'Links'], ['more', '•••']];
const AUTO = { name: 'title', logo: 'title', color: 'title', font: 'title', look: 'title', links: 'end', more: 'title' };
let mode = 'edit', draft = null, start = '', tab = 'name', pv = 'title', anim = 0, backArm = 0, delArm = false, hello = false, fromHome = false;
function open(m, arg) {
  fromHome = QC.screen() === 'home'; mode = m; hello = false; delArm = false; backArm = 0;
  if (m === 'edit') draft = JSON.parse(JSON.stringify(B.get(arg)));
  else { draft = B.fromStyle(arg || 'gold'); if (m === 'new') draft._use = true; }
  if (m !== 'edit') draft.name = draft.name || '';
  start = JSON.stringify(draft); tab = 'name'; pv = 'title';
  QC.go('setup'); render(true);
}
function firstRun() { mode = 'first'; hello = true; draft = null; QC.go('setup'); render(); }
const near = (a, b) => { const A = String(a || '').toLowerCase(), Z = String(b || '').toLowerCase(); if (A === Z) return true;
  const h = s => /^#[0-9a-f]{6}$/.test(s) ? [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)) : null, x = h(A), y = h(Z);
  return !!(x && y) && x.every((v, i) => Math.abs(v - y[i]) <= 6); };
function sw(list, cur, key) {
  const hit = list.some(c => near(c, cur));
  return list.map(c => `<button class="swc${near(c, cur) ? ' on' : ''}" data-${key}="${c}" style="background:${c}" aria-label="${c}"></button>`).join('') +
    `<label class="swc pick${hit ? '' : ' on'}" aria-label="Pick a color"${hit ? '' : ` style="background:${esc(cur)}"`}><input type="color" data-cpick="${key}" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#c9a84c'}"></label>`;
}
function mono(b) { const f = B.font(b); return `<span class="lgm" style="background:${b.main};color:${B.onColor(b.main)};font:${f[2]} 20px/1 ${esc(f[1])}">${esc(B.initials(b))}</span>`; }
function panel() {
  const b = draft;
  if (tab === 'name') return `<input id="su-name" class="fld" maxlength="40" placeholder="Brand name" value="${esc(b.name)}">
    <input id="su-tag" class="fld" maxlength="60" placeholder="Tagline" value="${esc(b.tagline)}">
    <input id="su-owner" class="fld" maxlength="60" placeholder="Your name" value="${esc(b.owner)}">`;
  if (tab === 'logo') return `<div class="lgg">
    <label class="lgt"><input type="file" id="su-file" accept="image/*" hidden><span class="lgm up"><svg class="i"><use href="#i-pic"/></svg></span><small>Upload</small></label>
    <button class="lgt${b.logo === 'initials' ? ' on' : ''}" data-logo="initials">${mono(b)}<small>Initials</small></button>
    ${b.id === 'bm' && !PUB ? `<button class="lgt${b.logo === 'default' ? ' on' : ''}" data-logo="default"><img src="logo.png" alt=""><small>Studio coin</small></button>` : ''}
    ${b.logo && b.logo.startsWith('data:') ? `<button class="lgt on" data-logo="keep"><img src="${b.logo}" alt=""><small>Yours</small></button>` : ''}</div>
    <p class="hint">See-through PNG looks best.</p>`;
  if (tab === 'color') return `<div class="cmbr">${B.STYLES.map(s => `<button class="cmb${near(s.main, b.main) && near(s.second, b.second) && near(s.dark, b.dark) ? ' on' : ''}" data-combo="${s.id}" aria-label="${esc(s.name)} colors" style="background:${s.dark}"><i style="background:${s.main}"></i><i style="background:${s.second}"></i></button>`).join('')}</div>
    <h3 class="su-l">Main</h3><div class="wrap" data-row="cmain">${sw(B.SWATCH, b.main, 'cmain')}</div>
    <h3 class="su-l">Second</h3><div class="wrap" data-row="csecond">${sw(B.SWATCH, b.second, 'csecond')}</div>
    <h3 class="su-l">Background</h3><div class="wrap" data-row="cdark">${sw(B.DARKS, b.dark, 'cdark')}</div>`;
  if (tab === 'font') return `<div class="fng">${Object.entries(B.FONTS).map(([id, f]) => `<button class="fnt${b.font === id ? ' on' : ''}" data-font="${id}" style="background:${b.dark}"><span style="${esc(`font:${f[2]} 26px/1.1 ${f[1]};color:${b.main}`)}">${esc(b.name || 'Aa Bb')}</span><small>${f[0]}</small></button>`).join('')}</div>`;
  if (tab === 'look') return `<div class="lkg">${B.STYLES.map(s => tileHtml(`data-sstyle="${s.id}"${b.style === s.id && near(s.main, b.main) ? ' class="bt on"' : ''}`, s.name)).join('')}</div>`;
  if (tab === 'links') return PUB
    ? `<input id="su-handle" class="fld" maxlength="40" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="@handle" value="${esc(b.handle || '')}">
       <input id="su-site" class="fld" maxlength="80" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Link" value="${esc(b.site)}">`
    : `<input id="su-phone" class="fld" maxlength="30" inputmode="tel" placeholder="Phone" value="${esc(b.phone)}">
       <input id="su-site" class="fld" maxlength="60" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Website" value="${esc(b.site)}">`;
  if (tab === 'more') {
    const inUse = mode === 'edit' && b.id === B.useId();
    return `<button class="srow" data-usetoggle="1"${inUse ? ' disabled' : ''}><span class="sw${inUse || draft._use ? ' on' : ''}"></span>${inUse ? 'In use' : 'Use for new projects'}</button>
      ${mode === 'edit' ? `<div class="wrap"><button class="chip" data-dup="1"><svg class="i"><use href="#i-copy"/></svg>Copy</button>
      ${b.id === 'bm' ? '' : `<button class="chip${delArm ? ' arm' : ''}" data-del="1"><svg class="i"><use href="#i-trash"/></svg>${delArm ? 'Sure?' : 'Delete'}</button>`}</div>` : ''}`;
  }
  return '';
}
function render(play) {
  const s = $('setup'), st = $('su-title');
  s.classList.toggle('hello', hello);
  $('su-skip').style.display = mode === 'first' ? '' : 'none';
  if (mode === 'first' && hello) {
    st.innerHTML = `<span class="wm" aria-hidden="true">clip<span class="er">ER</span></span><span class="by" aria-hidden="true">by</span><img src="logo.png" alt="Barrington Music">`;
    st.classList.add('appmark'); st.setAttribute('aria-label', 'clipER by Barrington Music');
    const bm = B.get('bm');
    $('su-body').innerHTML = `<h2 class="pitch">Make your posts look like you</h2><h2>Pick a look</h2><div class="lkg hl">${tileHtml('data-pickbm="1"', PUB ? 'Ready to go' : bm.name)}${B.STYLES.map(x => tileHtml(`data-hstyle="${x.id}"`, x.name)).join('')}</div>`;
    const go = () => document.querySelectorAll('#su-body .bt canvas').forEach(cv => { const d = cv.parentNode.dataset; paintTile(cv, d.pickbm ? bm : styleBrand(d.hstyle)); });
    C.ready ? C.ready().then(go) : go();
    return;
  }
  st.classList.remove('appmark'); st.removeAttribute('aria-label'); st.textContent = draft.name || (mode === 'edit' ? 'Brand' : 'New brand');
  $('su-tabs').innerHTML = TABS.filter(([k]) => k !== 'more' || mode === 'edit' || true).map(([k, n]) => `<button class="stab${k === tab ? ' on' : ''}" data-tab="${k}">${n}</button>`).join('');
  $('su-pvs').innerHTML = [['title', 'Title'], ['cap', 'Captions'], ['end', 'End']].map(([k, n]) => `<button class="pvc${k === pv ? ' on' : ''}" data-pv="${k}">${n}</button>`).join('');
  fillPanel(); foot();
  requestAnimationFrame(() => { fitPv(); paint(play); });
}
function fillPanel() {
  $('su-body').innerHTML = panel();
  if (tab === 'look') document.querySelectorAll('#su-body [data-sstyle] canvas').forEach(cv => { const s = styleBrand(cv.parentNode.dataset.sstyle); s.name = draft.name || s.name; s.logo = draft.logo; paintTile(cv, s); });
}
function foot() {
  const i = TABS.findIndex(t => t[0] === tab);
  $('su-next').textContent = mode === 'edit' || i >= TABS.length - 2 ? 'Save' : 'Next';
}
function paint(play) {
  cancelAnimationFrame(anim); const cv = $('su-cv'); if (!cv || hello) return;
  if (!play) return paintBig(cv, draft, pv);
  const t0 = performance.now(); (function f() { const t = (performance.now() - t0) / 1000; paintBig(cv, draft, pv, Math.min(t, 3)); if (t < 3.1 && QC.screen() === 'setup') anim = requestAnimationFrame(f); })();
}
function fitPv() { const s = $('su-stage'), cv = $('su-cv'); if (!s || !cv) return; const W = s.clientWidth - 8, H = s.clientHeight - 8, r = 9 / 16; if (W <= 0 || H <= 0) return; let h = H, w = h * r; if (w > W) { w = W; h = w / r; } cv.style.width = (w | 0) + 'px'; cv.style.height = (h | 0) + 'px'; }
function setTab(k) {
  readInputs(); tab = k; delArm = false;
  document.querySelectorAll('#su-tabs .stab').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
  const p = AUTO[k]; if (p !== pv) { pv = p; document.querySelectorAll('#su-pvs .pvc').forEach(b => b.classList.toggle('on', b.dataset.pv === pv)); }
  fillPanel(); foot(); paint(); const t = document.querySelector('#su-tabs .stab.on'); t && t.scrollIntoView && t.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function readInputs() {
  const v = id => { const el = $(id); return el ? el.value.trim() : null; };
  [['su-name', 'name'], ['su-tag', 'tagline'], ['su-owner', 'owner'], ['su-handle', 'handle'], ['su-phone', 'phone'], ['su-site', 'site']].forEach(([id, k]) => { const x = v(id); if (x !== null) draft[k] = x; });
}
const onIn = (row, val) => document.querySelectorAll(`#su-body [data-row="${row}"] .swc`).forEach(el => el.classList.toggle('on', el.dataset[row] ? near(el.dataset[row], val) : false));
function next() {
  readInputs();
  const i = TABS.findIndex(t => t[0] === tab);
  if (mode !== 'edit' && i < TABS.length - 2) return setTab(TABS[i + 1][0]);
  save();
}
function save() {
  readInputs();
  if (!draft.name) { if (tab !== 'name') setTab('name'); toast('Type a name'); const el = $('su-name'); el && el.focus(); return; }
  const use = draft._use; delete draft._use;
  const id = B.put(draft);
  if (!id) { draft._use = use; return toast('No room on this device. Try a smaller logo.'); }
  if (use) B.use(id);
  if (mode === 'first') B.markSeen();
  cancelAnimationFrame(anim); toast(mode === 'edit' ? 'Saved' : 'Brand ready');
  QC.go(mode === 'first' || fromHome ? 'home' : 'brands');
}
function leave() { cancelAnimationFrame(anim); if (mode === 'first') { if (!hello) { hello = true; return render(); } B.markSeen(); return QC.go('home'); } QC.go(fromHome ? 'home' : 'brands'); }
function goBack() {
  readInputs();
  const dirty = draft && JSON.stringify(draft) !== start && !(mode === 'first');
  if (dirty && Date.now() - backArm > 3000) { backArm = Date.now(); return toast('Back again to drop changes'); }
  leave();
}
$('su-next').onclick = next;
$('su-back').onclick = goBack;
$('su-skip').onclick = () => { cancelAnimationFrame(anim); B.markSeen(); QC.go('home'); };
$('su-stage').onclick = () => paint(true);
const S = $('setup');
S.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.cpick) { const k = { cmain: 'main', csecond: 'second', cdark: 'dark' }[t.dataset.cpick]; draft[k] = t.value; const l = t.parentNode; l.style.background = t.value; onIn(t.dataset.cpick, '-'); l.classList.add('on'); paint(); return; }
  if (t.classList.contains('fld')) { readInputs(); if (t.id === 'su-name') $('su-title').textContent = draft.name || 'New brand'; paint(); }
});
S.addEventListener('change', e => { if (e.target.id === 'su-file' && e.target.files[0]) loadLogo(e.target.files[0]); });
S.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); const f = [...document.querySelectorAll('#su-body .fld')], i = f.indexOf(e.target); if (i >= 0 && i < f.length - 1) f[i + 1].focus(); else e.target.blur(); } });
S.addEventListener('focusin', e => { if (e.target.classList.contains('fld') && !S.classList.contains('kb')) { S.classList.add('kb'); fitPv(); setTimeout(fitPv, 230); } });
document.querySelector('#setup .su-view').addEventListener('transitionend', fitPv);
S.addEventListener('focusout', () => setTimeout(() => { if (!S.contains(document.activeElement) || !document.activeElement.classList.contains('fld')) { S.classList.remove('kb'); fitPv(); } }, 60));
S.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.pickbm) { B.use('bm'); B.markSeen(); toast('Ready'); return QC.go('home'); }
  if (d.hstyle) { open('new', d.hstyle); mode = 'first'; draft._use = true; start = JSON.stringify(draft); return render(true); }
  if (d.tab) return setTab(d.tab);
  if (d.pv) { pv = d.pv; document.querySelectorAll('#su-pvs .pvc').forEach(x => x.classList.toggle('on', x === b)); return paint(true); }
  if (d.logo) { if (d.logo !== 'keep') draft.logo = d.logo; document.querySelectorAll('#su-body .lgt').forEach(x => x.classList.toggle('on', x === b)); return paint(); }
  for (const k of ['cmain', 'csecond', 'cdark']) if (d[k]) { draft[{ cmain: 'main', csecond: 'second', cdark: 'dark' }[k]] = d[k]; onIn(k, d[k]); const l = b.parentNode.querySelector('.pick'); l.classList.remove('on'); l.style.background = ''; markCombo(); return paint(); }
  if (d.combo) { const s = B.STYLES.find(x => x.id === d.combo); Object.assign(draft, { main: s.main, second: s.second, dark: s.dark }); fillPanel(); return paint(); }
  if (d.font) { draft.font = d.font; document.querySelectorAll('#su-body .fnt').forEach(x => x.classList.toggle('on', x === b)); return paint(); }
  if (d.sstyle) { const s = B.STYLES.find(x => x.id === d.sstyle); Object.assign(draft, { main: s.main, second: s.second, dark: s.dark, font: s.font, style: s.id }); document.querySelectorAll('#su-body .lkg .bt').forEach(x => x.classList.toggle('on', x === b)); return paint(); }
  if (d.usetoggle) { draft._use = !draft._use; b.querySelector('.sw').classList.toggle('on', !!draft._use); return; }
  if (d.dup) { const id = B.dup(draft.id); if (!id) return toast('No room on this device'); toast('Copied'); return open('edit', id); }
  if (d.del) { if (!delArm) { delArm = true; b.classList.add('arm'); b.lastChild.textContent = 'Sure?'; return; } B.remove(draft.id); toast('Deleted'); cancelAnimationFrame(anim); return QC.go('brands'); }
});
function markCombo() { document.querySelectorAll('#su-body .cmb').forEach(x => { const s = B.STYLES.find(y => y.id === x.dataset.combo); x.classList.toggle('on', near(s.main, draft.main) && near(s.second, draft.second) && near(s.dark, draft.dark)); }); }
function loadLogo(file) { // shrink to 512px so it fits on the device with room for more brands
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const m = 512, r = Math.min(1, m / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * r)); c.height = Math.max(1, Math.round(img.naturalHeight * r));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    let data = c.toDataURL('image/png'); if (data.length > 600000) data = c.toDataURL('image/webp', 0.9);
    draft.logo = data; const i = B.logoImg(draft); if (i && !i.complete) i.addEventListener('load', () => paint(), { once: true });
    fillPanel(); paint();
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast("Couldn't open that picture"); };
  img.src = url;
}
B.onLogo(() => { if (QC.screen() === 'brands') showList(); if (QC.screen() === 'setup' && !hello) paint(); });
addEventListener('resize', () => { if (QC.screen() === 'setup') { fitPv(); paint(); } });
QC.brandScreen = { card: brandCard, show: showList, wizard: (m, arg) => (m === 'first' ? firstRun() : open(m, arg)), firstRun: () => { if (!B.seen()) firstRun(); } };
QC.brandScreen.firstRun();
if (QC.screen() === 'home') B.emit(); // the home screen's posts need this file
}
