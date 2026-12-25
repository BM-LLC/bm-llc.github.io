// Sound brick: short tones that play on iPhone even with the silent switch on.
// Call unlock() from a tap; then ding(), buzz(), fanfare().
// iOS 17+: navigator.audioSession "playback" lets Web Audio ignore the silent switch.
// Older iOS: one short silent clip per tap does the same. Nothing loops or keeps running,
// and every tone's nodes are disconnected when it ends, so nothing piles up.
let ctx, clip;
function silentWav() {
  const n = 400, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
}
export function unlock() {
  const hasSession = !!navigator.audioSession;
  try { if (hasSession && navigator.audioSession.type !== "playback") navigator.audioSession.type = "playback"; } catch {}
  if (!hasSession) {
    try { if (!clip) { clip = new Audio(silentWav()); clip.setAttribute("playsinline", ""); } if (clip.paused) clip.play().catch(() => {}); } catch {}
  }
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== "running") ctx.resume?.(); } catch {}
}
function tone(freq, start, dur, type = "sine", vol = 0.18) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(ctx.destination);
  o.onended = () => { try { o.disconnect(); g.disconnect(); } catch {} };
  o.start(t); o.stop(t + dur + 0.05);
}
export const ding = () => { unlock(); tone(880, 0, 0.25); tone(1320, 0.1, 0.35); };
export const buzz = () => { unlock(); tone(180, 0, 0.3, "square", 0.08); };
export const fanfare = () => { unlock(); [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.4, "triangle")); };
// Play a recorded clip through Web Audio (sounds even on silent). Falls back to the phone's voice.
const bufs = new Map(); let cur;
function decode(ab) {
  return new Promise((ok, no) => { try { const r = ctx.decodeAudioData(ab, ok, no); if (r?.then) r.then(ok, no); } catch (e) { no(e); } });
}
export async function playClip(url, text, lang) {
  unlock();
  try {
    if (!ctx) throw 0;
    let b = bufs.get(url);
    if (!b) { const r = await fetch(url); if (!r.ok) throw 0; b = await decode(await r.arrayBuffer()); bufs.set(url, b); }
    if (ctx.state !== "running") await ctx.resume?.();
    try { cur?.stop(); } catch {}
    const src = ctx.createBufferSource(), g = ctx.createGain();
    g.gain.value = 1; src.buffer = b; src.connect(g); g.connect(ctx.destination);
    src.onended = () => { try { src.disconnect(); g.disconnect(); } catch {} if (cur === src) cur = null; };
    src.start(); cur = src;
    return b.duration;
  } catch { if (text) say(text, lang); return 0; }
}
// Speak a phrase in its language, if the phone has a voice for it.
export function say(text, lang) {
  unlock();
  try { const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}
