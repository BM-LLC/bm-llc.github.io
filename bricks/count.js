/* Brick: count. One small file for every Barrington Music app. Add ONE line to a page:
     <script src="/bricks/count.js" data-app="cliper" async></script>
   It counts; it never identifies. No ID, no cookie, no typed text, no file names, no sound or video.
   The browser itself remembers which days it opened the app, and only ever sends "first day", "second day" or "third or more".
   Each step is sent once per browser, ever. Nothing is sent when counting is switched off on this device (?bm=off).
   To add an app: one block in RECIPES here, one line in BMN_APPS in the plugin. */
(() => {
  'use strict';
  const me = document.currentScript, APP = me && me.dataset.app;
  const TO = (me && me.dataset.to) || 'https://www.barringtonmusicri.com/wp-json/bm/v1/count';
  const HOME = ['bm-llc.github.io', 'www.barringtonmusicri.com', 'barringtonmusicri.com'];
  const TEST = !!(me && me.dataset.test), TRY = /[?&]bm=test(&|$)/.test(location.search); // ?bm=test: a test visit. It is kept apart from the real numbers and leaves nothing behind in the browser
  if (!APP || (!TEST && !HOME.includes(location.hostname)) || (!TEST && !TRY && navigator.webdriver)) return; // previews, downloaded copies and robots don't count

  /* ---------- what each app counts. on: event, sel or named: what was touched, ok: (optional) did it really happen ---------- */
  const cuts = () => { try { return JSON.stringify(window.QC.store.S.segs.map(s => [s.a, s.b])); } catch (e) { return null; } };
  const RECIPES = {
    home: [{ k: 'go', on: 'click', sel: 'a.app' }],
    er: [{ k: 'go', on: 'click', sel: 'a.fix', pick: el => el.dataset.id }],
    toybox: [{ k: 'go', on: 'click', sel: 'a[href*="/writersbox"],a[href*="/playpen"]' }],
    cliper: [
      { k: 'add', on: 'change', sel: '#fClip', now: el => el.files && el.files.length > 0 },
      { k: 'cut', on: 'click', sel: '#snip,#splLever', before: cuts, ok: was => was === null || cuts() !== was },
      { k: 'save', on: 'click', sel: '[data-sv],#svzip' }],
    rhodes: [
      { k: 'fly', on: 'click', sel: '#fly', pick: () => { const t = document.querySelector('#pickV .on'); return t && t.dataset.id; } },
      { k: 'minute', secs: 60 }, { k: 'five', secs: 300 }],
    writersbox: [{ k: 'play', on: 'click', named: /^play( or stop.*)?$/i }, { k: 'minute', secs: 60 },
      { k: 'save', on: 'click', named: /^(save song file|mixdown)$/i }],
    playpen: [{ k: 'play', on: 'click', named: /^play$/i }, { k: 'minute', secs: 60 }, { k: 'five', secs: 300 }]
  };

  // the public version, counted on its own. Its login (bricks/door.js) says when someone logged in and when a video really saved
  RECIPES.cliperpub = [RECIPES.cliper[0], RECIPES.cliper[1], { k: 'login', on: 'er' }, { k: 'save', on: 'er' }];

  /* ---------- this browser's own memory (dates only; never sent) ---------- */
  const KEY = 'bm.count', OFF = 'bm.count.off';
  const q = new URLSearchParams(location.search);
  let all;
  try {
    if (q.get('bm') === 'off') { localStorage.setItem(OFF, '1'); say("This device isn't counted"); }
    if (q.get('bm') === 'on') { localStorage.removeItem(OFF); say('This device is counted'); }
    if (localStorage.getItem(OFF) && !TRY) return;
    if (TRY) all = {}; else { all = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; localStorage.setItem(KEY, JSON.stringify(all)); }
  } catch (e) { return; } // no memory in this browser: don't guess, don't count
  const mine = all[APP] || (all[APP] = { n: 0, day: '', did: {} });
  const keep = () => { if (TRY) return; try { const now = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; now[APP] = mine; localStorage.setItem(KEY, JSON.stringify(now)); } catch (e) {} };
  function say(t) {
    const show = () => { const d = document.createElement('div'); d.textContent = t; d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483647;background:#0b0a0f;color:#e6c875;border:1px solid #c9a84c;border-radius:12px;padding:12px 18px;font:600 16px system-ui,sans-serif';
      document.body.appendChild(d); setTimeout(() => d.remove(), 4000); };
    document.body ? show() : addEventListener('DOMContentLoaded', show);
  }

  function send(b) { // fire and forget: no cookies go along, and a failure never touches the app
    b.a = APP; if (TRY) b.t = 1;
    try { fetch(TO, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(b) }).catch(() => {}); } catch (e) {}
  }

  /* ---------- opened: once a day at most ---------- */
  const device = () => { const u = navigator.userAgent;
    if (/iPad|Tablet/i.test(u) || (/Android/i.test(u) && !/Mobile/i.test(u)) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'tablet';
    return /iPhone|iPod|Android|Mobile/i.test(u) ? 'phone' : 'computer'; };
  const LINKS = { ig: 'ig', instagram: 'ig', fb: 'fb', facebook: 'fb', tiktok: 'tiktok', yt: 'yt', youtube: 'yt', text: 'text', email: 'email', qr: 'qr', friend: 'friend' };
  function found() { // only ever one word from a short list, never the address itself
    const tag = LINKS[(q.get('from') || q.get('utm_source') || '').toLowerCase()]; if (tag) return tag;
    const u = navigator.userAgent; if (/Instagram/.test(u)) return 'ig'; if (/FBAN|FBAV/.test(u)) return 'fb';
    let h = ''; try { h = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    if (!h) return 'direct';
    if (/(^|\.)instagram\.com$/.test(h)) return 'ig'; if (/(^|\.)facebook\.com$/.test(h)) return 'fb'; if (/(^|\.)tiktok\.com$/.test(h)) return 'tiktok';
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h)) return 'yt'; if (/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com)$/.test(h)) return 'search';
    if (h === 'bm-llc.github.io') return 'apps'; if (/(^|\.)barringtonmusicri\.com$/.test(h)) return 'studio';
    return 'other';
  }
  function opened() {
    const d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (mine.day === day) return;
    mine.day = day; mine.n = Math.min(3, mine.n + 1); keep();
    const b = { e: 'open', v: mine.n }; if (mine.n === 1) { b.d = device(); b.s = found(); }
    send(b);
  }
  opened();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) opened(); }); // left open overnight

  /* ---------- how far they get: each step once per browser ---------- */
  function step(k) { if (mine.did[k]) return; mine.did[k] = 1; keep(); send({ e: 'step', k }); }
  const recipe = RECIPES[APP] || [];
  let touched = 0, secs = 0, picked = '';
  function watch(doc) {
    for (const t of ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'touchmove']) doc.addEventListener(t, () => { touched = Date.now(); }, { capture: true, passive: true });
    for (const t of ['click', 'change']) doc.addEventListener(t, e => {
      const el = e.target && e.target.closest ? e.target : null; if (!el) return;
      for (const r of recipe) {
        if (r.on !== t) continue; let hit = el.closest(r.sel || 'button,[role="button"],a'); if (!hit) continue;
        if (r.named && !r.named.test((hit.getAttribute('aria-label') || hit.title || hit.textContent).trim())) continue; // checked right here, never sent
        if (r.now && !r.now(hit)) continue;
        if (r.pick) { const p = r.pick(hit); if (p && p !== picked) { picked = p; send({ e: 'pick', k: String(p).slice(0, 16) }); } }
        if (mine.did[r.k]) continue;
        if (r.ok) { const was = r.before(); setTimeout(() => { if (r.ok(was)) step(r.k); }, 400); } else step(r.k);
      }
    }, true);
  }
  watch(document);
  document.addEventListener('er-step', e => { if (recipe.some(r => r.on === 'er' && r.k === e.detail)) step(e.detail); });
  const seen = new WeakSet(); let looks = 0; // the Toy Box apps sit in a frame on our own site
  const frames = () => document.querySelectorAll('iframe').forEach(f => { try { const d = f.contentDocument; if (d && d.URL !== 'about:blank' && !seen.has(d)) { seen.add(d); watch(d); } } catch (e) {} });
  setInterval(() => {
    if (looks++ < 120) frames();
    if (!document.hidden && Date.now() - touched < 45000) secs++; // only time they're really using it
    for (const r of recipe) if (r.secs && secs >= r.secs) step(r.k);
  }, 1000);

  /* ---------- "coming soon" button: seen once, tapped once. Mark any button with data-bm-soon ---------- */
  function soon() {
    document.querySelectorAll('[data-bm-soon]').forEach(b => {
      new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); if (!mine.did.see) { mine.did.see = 1; keep(); send({ e: 'soon', k: 'see' }); } } }, { threshold: 0.6 }).observe(b);
      b.addEventListener('click', () => { b.textContent = b.dataset.bmSoon || 'Coming soon. Thanks!'; if (!mine.did.tap) { mine.did.tap = 1; keep(); send({ e: 'soon', k: 'tap' }); } });
    });
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', soon) : soon();
})();
