// Facts brick: makes a short country quiz out of data/world.json. Nothing here is written by hand, so it works for any country.
// Questions with more than one fair answer (several capitals, disputed ones) are left out.
const SKIPCAP = new Set(["IL", "PS", "TW", "EH", "XK", "BO", "LK", "SZ", "BI", "ZA", "NR", "TK", "AQ", "MS", "YE"]);
const rng = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); return ((h ^= h >>> 13) >>> 0) / 4294967296; }; };
export function countryQuiz(cc, W) {
  const c = W[cc]; if (!c) return null;
  const r = rng(cc), qs = [], pick = (arr, n) => { const a = [...new Set(arr)]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  const ask = (q, right, wrong) => { if (wrong.length < 2) return; const ch = pick([right, ...wrong.slice(0, 2)], 3); qs.push([q, ch, ch.indexOf(right)]); };
  const near = Object.entries(W).filter(([k, v]) => k !== cc && v.r === c.r && v.i), name = /^(United|Netherlands|Bahamas|Maldives|Philippines|Czech R|Dominican R|Central|Marshall|Solomon|Seychelles|Comoros|Gambia)/.test(c.n) ? `the ${c.n}` : c.n;
  if (c.i && c.cap.length === 1 && !SKIPCAP.has(cc)) ask(`What's the capital of ${name}?`, c.cap[0], pick(near.filter(([k, v]) => v.cap.length === 1 && !SKIPCAP.has(k) && v.cap[0] !== c.cap[0]).map(([, v]) => v.cap[0]), 2));
  if (c.$.length === 1) ask(`What money do you use in ${name}?`, c.$[0][1], pick(Object.values(W).filter(v => v.i && v.$.length === 1 && v.$[0][0] !== c.$[0][0]).map(v => v.$[0][1]).filter(n => n !== c.$[0][1] && /^[A-Z]/.test(n)), 2));
  if (c.b.length) { const right = pick(c.b.filter(b => W[b]?.i), 1)[0]; if (right) ask(`Which country is next door to ${name}?`, W[right].n, pick(near.filter(([k]) => !c.b.includes(k)).map(([, v]) => v.n), 2)); }
  if (c.l.length === 1) ask(`What's the main language in ${name}?`, c.l[0], pick(near.flatMap(([, v]) => v.l).filter(l => l !== c.l[0]), 2));
  return qs.length >= 2 ? { title: c.n, qs } : null;
}
