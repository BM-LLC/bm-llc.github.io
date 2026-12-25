// Clips brick: recorded audio for a phrase, played through Web Audio so it
// sounds on iPhone even with the silent switch on. File name = hash of lang + text.
export function clipId(text, lang) {
  let h = 0x811c9dc5;
  for (const ch of `${lang}|${text}`) { const c = ch.codePointAt(0); h ^= c & 0xff; h = Math.imul(h, 0x01000193) >>> 0; h ^= c >>> 8; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}
