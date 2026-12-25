// Paint brick: puts a country's colors on the whole app and fades between them.
// paint(theme, fromTheme?) sets CSS variables on the page; every screen and drawing reads those.
// theme = { m main, a accent, ao text on accent, p pop, sky, sun, tl main as text on light, td main as text on dark }
const NEUTRAL = { m: "#0f5c63", a: "#ff6a3d", ao: "#16181d", p: "#ffd166", sky: "#ffe8b0", sun: "#ff6a3d", tl: "#0f5c63", td: "#6fb7bd" };
const VARS = ["m", "a", "ao", "p", "sky", "sun", "tl", "td"];
export function paint(theme, from) {
  const t = theme || NEUTRAL, f = from || t, st = document.documentElement.style;
  for (const k of VARS) st.setProperty(`--${k}`, t[k]);
  st.setProperty("--fm", f.m); st.setProperty("--fsky", f.sky); st.setProperty("--fa", f.a);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", f.m);
}
export const vars = t => VARS.map(k => `--${k}:${(t || NEUTRAL)[k]}`).join(";") + `;--fm:${(t || NEUTRAL).m};--fsky:${(t || NEUTRAL).sky};--fa:${(t || NEUTRAL).a}`;
export { NEUTRAL };
