/* Branding: the brand list (use, edit, copy, delete, ready-made styles) and the setup walkthrough
   (first open, new brand, edit). Saves into the brand brick, so every template, title card and export uses it. */
{
const QC = window.QC, B = QC.brand, C = QC.cards, ST = QC.store, TM = Object.fromEntries(QC.templates.map(t => [t.id, t]));
const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = m => QC.toast && QC.toast(m);

/* sample data a brand is shown on */
function sample(b, piece, pal) {
  const t = TM.wise || QC.templates[0];
  return { ...t, brandObj: b, brand: b.id, pal: pal || 'gold', shape: '169', tag: b.name || 'Your brand', title: 'Your title here',
    line2: b.owner || b.tagline || 'Second line', caption: 'Your captions look like this', capStyle: 'pop', capWord: 1, parts: piece === 'all' ? ['tag', 'strip', 'cap'] : t.parts, mark: true };
}
function paint(cv, b, piece, pal, t, bg) { C.render(cv, sample(b, piece, pal), piece, { t: t == null ? 9 : t, bg: bg || 'black', video: t != null }); }

/* ---------- brand list ---------- */
let picked = null, delArm = false;
function list() {
  const use = B.useId();
  $('br-list').innerHTML = B.list().map(b => `<button class="bc${picked === b.id ? ' sel' : ''}" data-bpick="${b.id}"><canvas data-bthumb="${b.id}"></canvas>
    <span class="bn"><b>${esc(b.name || 'Untitled')}</b>${b.id === use ? '<i class="inuse">In use</i>' : ''}</span></button>`).join('') +
    `<button class="bc add" data-bnew="1"><span class="plus">+</span><span class="bn"><b>New brand</b></span></button>`;
  $('br-styles').innerHTML = B.STYLES.map(s => `<button class="bc st" data-bstyle="${s.id}"><canvas data-sthumb="${s.id}"></canvas><span class="bn"><b>${esc(s.name)}</b></span></button>`).join('');
  document.querySelectorAll('[data-bthumb]').forEach(cv => paint(cv, B.get(cv.dataset.bthumb), 'title', 'gold'));
  document.querySelectorAll('[data-sthumb]').forEach(cv => { const s = B.fromStyle(cv.dataset.sthumb); s.name = B.STYLES.find(x => x.id === cv.dataset.sthumb).name; paint(cv, s, 'title', 'purple'); });
  const p = picked && B.get(picked), bar = $('br-bar');
  bar.classList.toggle('on', !!(p && p.id === picked));
  if (p && p.id === picked) {
    $('br-use').disabled = p.id === use; $('br-del').disabled = p.id === 'bm';
    $('br-del').querySelector('span').textContent = delArm ? 'Sure?' : 'Delete'; $('br-del').classList.toggle('arm', delArm);
  }
}
function showList() { picked = picked && B.list().some(b => b.id === picked) ? picked : null; delArm = false; list(); }
$('brands').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.bpick) { picked = picked === d.bpick ? null : d.bpick; delArm = false; return list(); }
  if (d.bnew) return wizard('new', null);
  if (d.bstyle) return wizard('new', d.bstyle);
  if (!picked) return;
  if (b.id === 'br-use') { B.use(picked); toast('In use for new projects'); return list(); }
  if (b.id === 'br-edit') return wizard('edit', picked);
  if (b.id === 'br-dup') { const id = B.dup(picked); if (!id) return toast('No room on this device'); picked = id; return list(); }
  if (b.id === 'br-del') { if (!delArm) { delArm = true; return list(); } B.remove(picked); picked = null; delArm = false; toast('Deleted'); return list(); }
});

/* ---------- setup walkthrough ---------- */
const STEPS_FIRST = ['hello', 'style', 'name', 'logo', 'color', 'font', 'contact', 'done'];
const STEPS = ['name', 'logo', 'color', 'font', 'contact', 'done'];
let mode = 'first', steps = STEPS, si = 0, draft = null, anim = 0, pv = 0;
function wizard(m, arg) {
  mode = m; pv = 0;
  if (m === 'first') { steps = STEPS_FIRST; draft = B.fromStyle('gold'); si = 0; }
  else if (m === 'new') { steps = arg ? STEPS : ['style', ...STEPS]; draft = B.fromStyle(arg || 'gold'); si = 0; }
  else { steps = STEPS; draft = JSON.parse(JSON.stringify(B.get(arg))); si = 0; if (draft.id !== B.useId()) draft._use = false; }
  QC.go('setup'); step();
}
const PREV = { hello: ['title', 'gold'], style: ['title', 'purple'], name: ['title', 'gold'], logo: ['end'], color: ['all', 'purple'], font: ['title', 'purple'], contact: ['end'], done: ['title', 'gold'] };
const ROT = [['title', 'gold'], ['all', 'purple'], ['title', 'purple'], ['end']];
function preview(play) {
  cancelAnimationFrame(anim);
  const k = steps[si], [piece, pal] = k === 'done' ? ROT[pv % ROT.length] : PREV[k], cv = $('su-cv');
  const show = t => { paint(cv, k === 'hello' ? B.get('bm') : draft, piece, pal, t); fitPv(); };
  if (!play) return show();
  const t0 = performance.now(); (function f() { const t = (performance.now() - t0) / 1000; show(Math.min(t, 3)); if (t < 3.1) anim = requestAnimationFrame(f); else if (k === 'done' && steps[si] === 'done' && QC.screen() === 'setup') { pv++; anim = requestAnimationFrame(() => preview(true)); } })();
}
function fitPv() { const s = $('su-stage'), cv = $('su-cv'), W = s.clientWidth - 16, H = s.clientHeight - 12, r = cv.width / cv.height; if (W <= 0 || H <= 0) return; let w = W, h = w / r; if (h > H) { h = H; w = h * r; } cv.style.width = (w | 0) + 'px'; cv.style.height = (h | 0) + 'px'; }
const sw = (list, cur, key) => list.map(c => `<button class="swc${String(cur).toLowerCase() === c ? ' on' : ''}" data-${key}="${c}" style="background:${c}" aria-label="${c}"></button>`).join('') +
  `<label class="swc pick${list.includes(String(cur).toLowerCase()) ? '' : ' on'}" aria-label="Pick a color"><input type="color" data-cpick="${key}" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#c9a84c'}"></label>`;
function step() {
  const k = steps[si], b = draft, body = $('su-body');
  $('su-dots').innerHTML = steps.map((s, i) => `<i class="${i === si ? 'on' : i < si ? 'done' : ''}"></i>`).join('');
  $('su-skip').style.visibility = mode === 'first' ? 'visible' : 'hidden';
  $('su-next').textContent = k === 'done' ? (mode === 'first' ? 'Start' : 'Save') : 'Next';
  $('su-next').parentNode.style.display = k === 'hello' || k === 'style' ? 'none' : '';
  const st = $('su-title'); st.classList.toggle('appmark', mode === 'first');
  if (mode !== 'first') st.removeAttribute('aria-label');
  if (mode === 'first') { st.innerHTML = `<span class="wm" aria-hidden="true">clip<span class="er">ER</span></span><span class="by" aria-hidden="true">by</span><img src="logo.png" alt="Barrington Music">`; st.setAttribute('aria-label', 'clipER by Barrington Music'); } else st.textContent = mode === 'edit' ? (b.name || 'Brand') : 'Your brand';
  let h = '';
  if (k === 'hello') h = `<h2 class="su-h">Set up your brand</h2>
    <button class="bigopt" data-pickbm="1"><span class="plus" style="background:#ff4f9a;border-radius:50%;color:#fff;width:46px;height:46px;display:grid;place-items:center;font-size:24px">★</span><span><b>Quick start</b><small>Ready-made look</small></span></button>
    <button class="bigopt" data-own="1"><span class="plus">+</span><span><b>Make my own</b><small>Name, logo, colors, font</small></span></button>`;
  if (k === 'style') h = `<h2 class="su-h">Pick a starting style</h2><div class="stg">${B.STYLES.map(s => `<button class="bc st" data-sstyle="${s.id}"><canvas data-sthumb2="${s.id}"></canvas><span class="bn"><b>${esc(s.name)}</b></span></button>`).join('')}</div>`;
  if (k === 'name') h = `<div class="r2"><input id="su-name" maxlength="40" placeholder="Brand name" value="${esc(b.name)}"></div>
    <div class="r2"><input id="su-tag" maxlength="60" placeholder="Tagline" value="${esc(b.tagline)}"></div>
    <div class="r2"><input id="su-owner" maxlength="60" placeholder="Your name" value="${esc(b.owner)}"></div>`;
  if (k === 'logo') h = `<div class="wrap">
    <label class="chip gold-c"><input type="file" id="su-file" accept="image/*" hidden><svg class="i"><use href="#i-pic"/></svg>Upload logo</label>
    <button class="chip${b.logo === 'initials' ? ' on' : ''}" data-logo="initials"><span class="mono">${esc(B.initials(b))}</span>Initials</button>
    ${false ? `<button class="chip${b.logo === 'default' ? ' on' : ''}" data-logo="default"><img src="logo.png" alt="" style="width:24px;height:24px">Studio coin</button>` : ''}
    ${b.logo && b.logo.startsWith('data:') ? `<button class="chip on" data-logo="keep"><img src="${b.logo}" alt="" style="width:24px;height:24px;object-fit:contain">Yours</button>` : ''}</div>
    <p class="hint">PNG with a see-through background looks best.</p>`;
  if (k === 'color') h = `<h3 class="su-l">Main</h3><div class="wrap">${sw(B.SWATCH, b.main, 'cmain')}</div>
    <h3 class="su-l">Second</h3><div class="wrap">${sw(B.SWATCH, b.second, 'csecond')}</div>
    <h3 class="su-l">Background</h3><div class="wrap">${sw(B.DARKS, b.dark, 'cdark')}</div>`;
  if (k === 'font') h = `<div class="ftg">${Object.entries(B.FONTS).map(([id, f]) => `<button class="ft${b.font === id ? ' on' : ''}" data-font="${id}"><span style="${esc(`font:${f[2]} 24px/1.1 ${f[1]}`)}">${esc(b.name || 'Aa Bb')}</span><small>${f[0]}</small></button>`).join('')}</div>`;
  if (k === 'contact') h = `<div class="r2"><input id="su-handle" maxlength="40" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="@handle" value="${esc(b.handle || '')}"></div>
    <div class="r2"><input id="su-site" maxlength="80" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Link" value="${esc(b.site)}"></div><p class="hint">For the end card. Both optional.</p>`;
  if (k === 'done') h = `<h2 class="su-h">${esc(b.name || 'Your brand')}</h2>${mode === 'edit' && b.id === B.useId() ? '' : `<button class="srow" data-usetoggle="1"><span class="sw${draft._use !== false ? ' on' : ''}"></span>Use for new projects</button>`}<p class="hint">Change it any time in Branding.</p>`;
  body.innerHTML = h;
  if (k === 'style') document.querySelectorAll('[data-sthumb2]').forEach(cv => { const s = B.fromStyle(cv.dataset.sthumb2); s.name = B.STYLES.find(x => x.id === cv.dataset.sthumb2).name; paint(cv, s, 'title', 'purple'); });
  $('su-stage').style.display = k === 'style' ? 'none' : '';
  requestAnimationFrame(() => preview(true));
}
function readInputs() {
  const v = id => { const el = $(id); return el ? el.value.trim() : null; };
  [['su-name', 'name'], ['su-tag', 'tagline'], ['su-owner', 'owner'], ['su-handle', 'handle'], ['su-site', 'site']].forEach(([id, k]) => { const x = v(id); if (x !== null) draft[k] = x; });
}
function next() {
  readInputs();
  const k = steps[si];
  if (k === 'name' && !draft.name) { toast('Type a name'); const el = $('su-name'); if (el) el.focus(); return; }
  if (k === 'done') return finish();
  si = Math.min(steps.length - 1, si + 1); step();
}
function back() { readInputs(); if (si > 0 && !(steps[si - 1] === 'hello' && mode !== 'first')) { si--; step(); } else leave(); }
function leave() { cancelAnimationFrame(anim); if (mode === 'first') { B.markSeen(); QC.go('home'); } else QC.go('brands'); }
function finish() {
  const use = draft._use !== false; delete draft._use;
  const id = B.put(draft);
  if (!id) return toast('No room on this device. Try a smaller logo.');
  if (use && (mode !== 'edit' || id !== B.useId())) B.use(id);
  if (mode === 'first') B.markSeen();
  picked = id; cancelAnimationFrame(anim);
  toast(mode === 'edit' ? 'Saved' : 'Brand ready');
  QC.go(mode === 'first' ? 'home' : 'brands');
}
$('su-next').onclick = next;
$('su-back').onclick = back;
$('su-skip').onclick = () => { cancelAnimationFrame(anim); B.markSeen(); QC.go('home'); };
$('su-stage').onclick = () => { if (steps[si] === 'done') pv++; preview(true); };
$('setup').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.cpick) { draft[{ cmain: 'main', csecond: 'second', cdark: 'dark' }[t.dataset.cpick]] = t.value; preview(); return; }
  if (t.id === 'su-name' || t.id === 'su-tag' || t.id === 'su-owner' || t.id === 'su-handle' || t.id === 'su-site') { readInputs(); preview(); }
});
$('setup').addEventListener('change', e => { if (e.target.id === 'su-file' && e.target.files[0]) loadLogo(e.target.files[0]); e.target.dataset.cpick && step(); });
$('setup').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); next(); } });
$('setup').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.pickbm) { draft = JSON.parse(JSON.stringify(B.get('bm'))); B.use('bm'); B.markSeen(); toast('Ready'); cancelAnimationFrame(anim); return QC.go('home'); }
  if (d.own) { si++; return step(); }
  if (d.sstyle) { const keep = { name: draft.name, tagline: draft.tagline, owner: draft.owner, phone: draft.phone, handle: draft.handle, site: draft.site, logo: draft.logo }; draft = { ...B.fromStyle(d.sstyle), ...keep, id: draft.id }; if (!draft.id) delete draft.id; si++; return step(); }
  if (d.logo) { if (d.logo !== 'keep') draft.logo = d.logo; return step(); }
  if (d.cmain) { draft.main = d.cmain; return step(); }
  if (d.csecond) { draft.second = d.csecond; return step(); }
  if (d.cdark) { draft.dark = d.cdark; return step(); }
  if (d.font) { draft.font = d.font; return step(); }
  if (d.usetoggle) { draft._use = draft._use === false; return step(); }
});
function loadLogo(file) { // shrink to 512px so it fits on the device with room for more brands
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const m = 512, r = Math.min(1, m / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * r)); c.height = Math.max(1, Math.round(img.naturalHeight * r));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    let data = c.toDataURL('image/png'); if (data.length > 600000) data = c.toDataURL('image/webp', 0.9);
    draft.logo = data; const i = B.logoImg(draft); if (i && !i.complete) i.addEventListener('load', () => preview(), { once: true });
    step();
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast("Couldn't open that picture"); };
  img.src = url;
}
B.onLogo(() => { if (QC.screen() === 'brands') list(); if (QC.screen() === 'setup') preview(); });
addEventListener('resize', () => { if (QC.screen() === 'setup') fitPv(); });
QC.brandScreen = { show: showList, wizard, firstRun: () => { if (!B.seen()) wizard('first'); } };
QC.brandScreen.firstRun();
}
