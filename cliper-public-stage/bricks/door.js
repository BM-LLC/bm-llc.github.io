/* Brick: door. A login that people only meet when they save. Any ER app can use it:
     1. add the app to ERD_APPS in the ER Login plugin on the studio site
     2. load this after bricks/save.js:  <script src="bricks/door.js" data-app="cliper"></script>
   Everything that goes through QC.save.save then asks for a login first, once per device.
   Every ER app at the same web address shares the login.
   The work stays put underneath, and closing the door just goes back to it.
   If codes can't be sent or checked (no signal, site down), people can still save, so nobody loses their work.
   Kept in the browser: a random pass. Kept on the studio site: the email address, which apps, first and last login. */
(() => {
  const QC = window.QC = window.QC || {}, KEY = 'er.door.v1', here = document.currentScript;
  const APP = (here && here.dataset.app) || 'cliper', AT = (here && here.dataset.at) || 'https://www.barringtonmusicri.com/wp-json/er/v1/';
  async function call(what, body) { // plain text on purpose: the browser then sends it straight away, with no cookies
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000);
    try { const r = await fetch(AT + what, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body), signal: stop.signal }); if (!r.ok) throw 0; const j = await r.json(); if (!j || typeof j.ok !== 'boolean') throw 0; return j; }
    catch (e) { return { ok: false, why: 'down' }; } finally { clearTimeout(t); }
  }
  const SAY = { email: 'Check your email address', code: "That code didn't work", old: 'That code ran out. Get a new one.', slow: 'Too many tries. Wait a few minutes.', down: "Couldn't connect", busy: 'Too busy right now' };
  let me = null; try { me = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!me || typeof me.p !== 'string') me = null;
  const keep = v => { me = v; try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) {} paint(); };
  const tell = k => document.dispatchEvent(new CustomEvent('er-step', { detail: k })); // for the counter: a word, never who

  const css = document.createElement('style');
  css.textContent = `#door{position:fixed;inset:0;z-index:80;display:none;align-items:flex-end;justify-content:center;background:#000a}
#door.on{display:flex}
#door form{width:100%;max-width:460px;max-height:100%;overflow-y:auto;background:var(--panel,#17151f);color:var(--ink,#f6f2e8);border:1px solid var(--gold,#c9a84c);border-bottom:0;border-radius:18px 18px 0 0;padding:16px 18px calc(20px + env(safe-area-inset-bottom));display:grid;gap:12px;text-align:left}
#door header{display:flex;align-items:center;gap:10px}
#door h3{flex:1;margin:0;font:700 22px/1.15 Cinzel,Georgia,serif;color:var(--gold2,#e6c875)}
#door input{width:100%;height:54px;font:600 18px/1 system-ui,-apple-system,sans-serif}
#door input.code{text-align:center;font-size:26px;letter-spacing:.3em;font-variant-numeric:tabular-nums}
#door .go{width:100%;height:52px;font-size:17px}
#door p{margin:0;font-size:15px;overflow-wrap:anywhere}#door p.bad{color:#ff8a78;font-weight:700}#door p.bad:empty,#door p.more[hidden]{display:none}
#door .lite{min-height:44px;color:var(--gold2,#e6c875);font-weight:700;justify-self:center;padding:0 14px}
#door .two{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}#door .lite[hidden]{display:none}#door .lite:disabled{opacity:.45}
#door .x{width:44px;height:44px;margin:-6px -8px -6px 0;font-size:26px;line-height:1;color:var(--mute,#a7a2b8)}
[data-door][hidden]{display:none!important}
@media(min-width:700px),(max-height:480px){#door{align-items:center;padding:12px}#door form{border-bottom:1px solid var(--gold,#c9a84c);border-radius:18px}}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'door'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Log in to save');
  document.body.appendChild(el);

  const text = (q, t) => { const n = el.querySelector(q); if (n) n.textContent = t; };
  let done = null, email = '', back = null;
  const shut = ok => { el.classList.remove('on'); el.innerHTML = ''; const d = done; done = null; if (back && back.focus) back.focus(); if (d) d(ok); };
  function draw(step) {
    const head = t => `<header><h3>${t}</h3>${step === 'mail' ? '<button type="button" class="q" id="doorq" aria-label="What we keep" aria-expanded="false">?</button>' : ''}<button type="button" class="x" id="doorx" aria-label="Close">×</button></header>`;
    const skip = '<button type="button" class="lite" id="doors" hidden>Save without logging in</button>';
    el.innerHTML = '<form novalidate>' + (step === 'mail'
      ? head('Log in to save') + '<p class="more" id="doorm" hidden>We keep your email, only to log you in. Your videos stay on your device. Under 13? Ask a parent first.</p><input id="doore" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="Your email" aria-label="Your email"><p class="bad" role="alert"></p><button class="gbtn go">Email me a code</button>'
      : step === 'code'
        ? head('Enter your code') + '<p>Sent to <b class="to"></b>. Not there? Check spam.</p><input id="doorc" class="code" type="text" name="code" autocomplete="one-time-code" inputmode="numeric" maxlength="6" placeholder="000000" aria-label="6 number code"><p class="bad" role="alert"></p><button class="gbtn go">Log in</button><div class="two"><button type="button" class="lite" id="doorn" disabled>New code</button><button type="button" class="lite" id="doorb">Change email</button></div>'
        : head("You're in") + '<button class="gbtn go">Save now</button>') + (step === 'in' ? '' : skip) + '</form>';
    text('.to', email);
    const f = el.querySelector('form'), box = el.querySelector('input'), go = el.querySelector('.go');
    el.querySelector('#doorx').onclick = () => shut(false);
    const q = el.querySelector('#doorq'); if (q) q.onclick = () => { const m = el.querySelector('#doorm'); m.hidden = !m.hidden; q.setAttribute('aria-expanded', String(!m.hidden)); };
    const b = el.querySelector('#doorb'); if (b) b.onclick = () => draw('mail');
    const bad = why => { text('.bad', SAY[why] || SAY.down); const k = el.querySelector('#doors'); if (k && (!SAY[why] || why === 'down' || why === 'busy')) k.hidden = false; };
    const k = el.querySelector('#doors'); if (k) k.onclick = () => shut(true);
    const n = el.querySelector('#doorn'); if (n) { // the studio site waits 30 seconds between codes
      const rest = () => { n.disabled = true; setTimeout(() => { n.disabled = false; }, 31000); }; rest();
      n.onclick = async () => { rest(); text('.bad', ''); const r = await call('code', { email, app: APP }); if (!el.contains(f)) return; if (r.ok) { box.value = ''; text('.bad', 'New code sent'); } else bad(r.why); };
    }
    if (box) { if (step === 'mail') box.value = email; else box.maxLength = 6; box.oninput = () => { if (step === 'code') box.value = box.value.replace(/\D/g, '').slice(0, 6); text('.bad', ''); }; box.focus({ preventScroll: true }); } else go.focus({ preventScroll: true });
    f.onsubmit = async e => {
      e.preventDefault(); if (go.disabled) return; text('.bad', '');
      if (step === 'in') return shut(true); // a fresh tap, which iPhones need before they open the save sheet
      if (step === 'mail') { email = box.value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return text('.bad', SAY.email); }
      else if (box.value.length !== 6) return text('.bad', 'The code is 6 numbers');
      go.disabled = true;
      const r = step === 'mail' ? await call('code', { email, app: APP }) : await call('enter', { email, app: APP, code: box.value });
      if (!el.contains(f)) { if (step === 'code' && r.ok && r.pass) keep({ p: r.pass }); return; } // closed while it was checking
      if (r.ok && step === 'mail') return draw('code');
      if (r.ok && r.pass) { keep({ p: r.pass }); tell('login'); return draw('in'); }
      go.disabled = false; bad(r.why);
    };
  }
  // keep the sheet above the phone's keyboard
  const vv = window.visualViewport, fit = () => { el.style.top = vv.offsetTop + 'px'; el.style.bottom = 'auto'; el.style.height = vv.height + 'px'; };
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); }
  el.addEventListener('click', e => { if (e.target === el) shut(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('on')) { e.stopPropagation(); shut(false); } }, true);
  function ask() { return new Promise(res => { if (done) done(false); done = res; back = document.activeElement; el.classList.add('on'); draw('mail'); }); }

  /* the one place it steps in: right before a save */
  const real = QC.save.save;
  QC.save.save = async (name, data) => {
    if (!me && !(await ask())) throw { code: 'declined' };
    const r = await real(name, data); if (r && r.status === 'saved' && /\.(mp4|webm)$|_pieces\.zip$/.test(name)) tell('save'); return r;
  };

  /* Help: log out, or delete the login for good. Shown only to someone who is logged in. */
  function paint() { document.querySelectorAll('[data-door]').forEach(b => { b.hidden = !me; b.dataset.sure = ''; if (b.dataset.word) b.textContent = b.dataset.word; }); }
  const toast = t => { if (QC.toast) QC.toast(t); };
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-door]'); if (!b || !me) return;
    const pass = me.p;
    if (b.dataset.door === 'out') { keep(null); toast('Logged out'); call('out', { pass }); return; }
    if (!b.dataset.sure) { b.dataset.word = b.textContent; b.textContent = 'Tap again to delete'; b.dataset.sure = '1'; return; }
    b.disabled = true; const r = await call('forget', { pass }); b.disabled = false;
    if (r.ok || r.why === 'pass') { keep(null); toast('Your login is deleted'); } else { paint(); toast("Couldn't connect. Try again."); }
  });
  paint();
  QC.door = { ask, get in() { return !!me; } };
})();
