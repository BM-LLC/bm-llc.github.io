// Flag brick: every country's real flag, from one picture (data/flags.webp, made by tools/build-flags.mjs; art from flag-icons, MIT).
import { world, country } from "./places.js";
const COLS = 16; let order = null;
export function flag(cc) { // a small flag, sized by CSS; nothing when there's no country
  if (!country(cc)) return "";
  order ||= Object.keys(world()).sort(); const i = order.indexOf(cc), rows = Math.ceil(order.length / COLS);
  return `<i class="flg" role="img" aria-label="${country(cc).n.replace(/"/g, "")} flag" style="background-position:${i % COLS / (COLS - 1) * 100}% ${(i / COLS | 0) / (rows - 1) * 100}%"></i>`;
}
