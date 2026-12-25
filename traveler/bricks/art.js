// Art brick: travel-poster scenes drawn in the current country's colors. Every fill is a class (f-sky, f-m, ...),
// so when the colors change the picture changes with them. scene(kind, seed) -> SVG text. Same seed, same drawing.
// kinds: city, beach, mountains, port, sea, flight, train, drive, boat
const rng = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const W = 1200, H = 640;
const P = (c, d, x = "") => `<path class="f-${c}" d="${d}"${x}/>`, R = (c, x, y, w, h, r = 0) => `<rect class="f-${c}" x="${x | 0}" y="${y | 0}" width="${w | 0}" height="${h | 0}"${r ? ` rx="${r}"` : ""}/>`, C = (c, x, y, r) => `<circle class="f-${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const sky = () => `<rect class="f-fsky" width="1200" height="640"/><path class="f-sky" d="M700 0H1200V640H500Z"/>`;
const rays = (x, y) => `<g class="f-w" opacity=".28">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, b = a + .13, L = 1100; return `<path d="M${x} ${y}L${x + Math.cos(a) * L | 0} ${y + Math.sin(a) * L | 0}L${x + Math.cos(b) * L | 0} ${y + Math.sin(b) * L | 0}Z"/>`; }).join("")}</g>`;
const sun = (x, y, r) => rays(x, y) + C("sun", x, y, r);
const cloud = (x, y, s) => `<g class="f-w" opacity=".9" transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="0" r="26"/><circle cx="34" cy="-14" r="34"/><circle cx="74" cy="0" r="28"/><rect x="-26" y="0" width="128" height="28" rx="14"/></g>`;
const hills = (c, y, amp, r) => { let d = `M0 ${H}V${y}`; for (let x = 0; x < W; x += 300) d += `Q${x + 75} ${y - amp * (.5 + r())} ${x + 150} ${y}T${x + 300} ${y}`; return P(c, d + `V${H}Z`); };
const waves = (c, y, a = 10, s = 60) => { let d = `M0 ${H}V${y}`; for (let x = 0; x < W; x += s * 2) d += `q${s / 2} ${-a} ${s} 0t${s} 0`; return P(c, d + `V${H}Z`); };
const glints = (r, y0, y1, n) => `<g class="f-w" opacity=".55">${Array.from({ length: n }, () => { const y = y0 + r() * (y1 - y0), w = 30 + r() * 70; return `<rect x="${r() * W | 0}" y="${y | 0}" width="${w | 0}" height="4" rx="2"/>`; }).join("")}</g>`;
function house(x, base, w, h, r, wall) {
  const roof = r(), top = base - h; let s = R(wall, x, top, w, h);
  if (roof < .5) s += P("a", `M${x - 6} ${top}L${x + w / 2} ${top - w * .38}L${x + w + 6} ${top}Z`);
  else if (roof < .7) s += R("dk", x - 4, top - 8, w + 8, 10);
  else if (roof < .82) s += P("a", `M${x + 4} ${top}a${w / 2 - 4} ${w / 2 - 4} 0 0 1 ${w - 8} 0Z`) + R("a", x + w / 2 - 2, top - w / 2 - 14, 4, 20);
  else s += R("p", x - 4, top - 8, w + 8, 10);
  const nx = Math.max(1, Math.floor(w / 26)), ny = Math.max(1, Math.floor((h - 14) / 36)), gx = w / nx, win = wall === "w" ? "m2" : "p";
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (r() > .16) s += R(win, x + gx * i + gx / 2 - 5, top + 16 + j * 36, 10, 17, 2);
  return s;
}
function town(r, base, minH, maxH, wallSet, x0 = -10, x1 = W) { let s = "", x = x0; while (x < x1) { const w = 58 + r() * 52, h = minH + r() * (maxH - minH); s += house(x, base, w, h, r, wallSet[r() * wallSet.length | 0]); x += w + (r() < .2 ? 14 : 0); } return s; }
const tower = (x, base, r) => r() < .5
  ? R("w", x, base - 330, 64, 330) + R("m2", x + 24, base - 280, 16, 42, 8) + R("m2", x + 24, base - 210, 16, 42, 8) + R("dk", x - 6, base - 336, 76, 10) + P("a", `M${x - 4} ${base - 336}L${x + 32} ${base - 430}L${x + 68} ${base - 336}Z`)
  : R("w", x - 46, base - 230, 156, 230) + P("a", `M${x - 40} ${base - 228}a72 84 0 0 1 144 0Z`) + R("a", x + 28, base - 344, 8, 40) + C("p", x + 32, base - 350, 9) + [0, 1, 2, 3].map(i => R("m2", x - 30 + i * 36, base - 190, 14, 60, 7)).join("");
const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${P("dk", "M-7 0C-2 -80 10 -160 40 -230L54 -226C28 -156 16 -80 13 0Z")}<g class="f-m" transform="translate(46 -230)">${[-165, -130, -95, -55, -18, 14].map(a => `<path transform="rotate(${a})" d="M0 0C40 -26 92 -24 128 14C88 2 44 6 0 10Z"/>`).join("")}</g></g>`;
const umbrella = (x, y, s) => `<g transform="translate(${x} ${y}) rotate(-12) scale(${s})">${R("dk", -3, -120, 6, 130, 3)}${P("a", "M-92 -118A92 80 0 0 1 92 -118Z")}${P("w", "M-54 -118C-50 -160 -30 -190 0 -198C-14 -176 -20 -150 -20 -118Z")}${P("w", "M54 -118C50 -160 30 -190 0 -198C14 -176 20 -150 20 -118Z")}</g>`;
const ship = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${R("a", 150, -148, 30, 40, 3)}${R("dk", 150, -148, 30, 10)}${R("w", 60, -108, 170, 26, 5)}${R("w", 20, -84, 260, 28, 5)}${R("w", -14, -58, 330, 30, 5)}${[0, 1, 2].map(j => Array.from({ length: 11 - j * 3 }, (_, i) => R("m2", 4 + j * 34 + i * 26, -48 - j * 25, 12, 9, 2)).join("")).join("")}${P("dk", "M-46 -30H350C338 14 322 34 306 40H6C-20 34 -36 6 -46 -30Z")}${P("a", "M-37 -12H343L339 0H-31Z")}</g>`;
const plane = (x, y, s) => `<g transform="translate(${x} ${y}) rotate(-9) scale(${s})"><path class="f-w" opacity=".7" d="M-560 6H-170V14H-560Z"/>${P("a", "M-168 -6L-206 -86H-172L-112 -8Z")}${P("w", "M-180 -10C-120 -30 120 -34 176 -14C206 -2 206 14 176 20C120 32 -120 28 -168 18C-190 12 -190 -4 -180 -10Z")}${P("dk", "M150 -20C166 -17 180 -12 188 -4H150Z")}${P("a", "M30 6L-52 104H-14L92 10Z")}${P("m2", "M20 -26L-26 -76H0L66 -28Z")}${Array.from({ length: 9 }, (_, i) => R("m2", -120 + i * 27, -10, 12, 10, 4)).join("")}</g>`;
const pine = (x, y, s, c = "dk") => `<g transform="translate(${x} ${y}) scale(${s})">${P(c, "M0 -110L26 -62H14L38 -24H-38L-14 -62H-26Z")}${R(c, -5, -26, 10, 28)}</g>`;
const peak = (x, y, w, h, c) => P(c, `M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z`) + P("w", `M${x} ${y - h}L${x + w * .3} ${y - h * .7}L${x + w * .12} ${y - h * .76}L${x} ${y - h * .64}L${x - w * .13} ${y - h * .75}L${x - w * .3} ${y - h * .7}Z`);
const train = (x, y) => `<g transform="translate(${x} ${y})">${[0, 1, 2].map(i => R("w", i * 206, -76, 198, 62, 10) + R("a", i * 206, -40, 198, 14) + [0, 1, 2, 3].map(j => R("m2", i * 206 + 20 + j * 44, -66, 30, 20, 4)).join("")).join("")}${P("w", "M612 -76H700C748 -70 772 -42 780 -14H612Z")}${P("a", "M612 -40H756L768 -26H612Z")}${P("dk", "M704 -66C728 -62 744 -54 752 -44H704Z")}</g>`;
const car = (x, y) => `<g transform="translate(${x} ${y})">${R("p", 58, -112, 86, 18, 5)}${R("sun", 70, -126, 60, 16, 4)}${P("w", "M36 -44L62 -92H168L204 -44Z")}${P("m2", "M56 -48L72 -82H108V-48Z")}${P("m2", "M118 -48V-82H160L186 -48Z")}${R("a", 0, -50, 250, 40, 14)}${C("dk", 58, -8, 22)}${C("w", 58, -8, 9)}${C("dk", 194, -8, 22)}${C("w", 194, -8, 9)}</g>`;
const S = {
  city(r) { const x = 480 + r() * 200; return sun(x > 580 ? 330 + r() * 90 : 800 + r() * 90, 180, 84) + cloud(130, 120, 1) + cloud(930, 90, .8) + hills("m3", 430, 90, r) + town(r, 520, 90, 190, ["m2", "m3"]) + tower(x, 560, r) + town(r, 600, 80, 170, ["w", "w", "m"], -20, x - 60) + town(r, 600, 80, 170, ["w", "w", "m"], x + 126, W) + hills("dk", 610, 26, r); },
  beach(r) { return sun(470 + r() * 240, 210, 92) + cloud(900, 110, .9) + hills("m3", 372, 60, r) + R("m2", 0, 370, W, 300) + glints(r, 385, 480, 14) + waves("w", 500, 8, 70) + waves("p", 512, 10, 80) + umbrella(740 + r() * 60, 590, 1.05) + palm(330, 640, 1.35) + palm(420, 660, 1); },
  mountains(r) { return sun(360 + r() * 420, 190, 80) + cloud(120, 130, .9) + cloud(950, 170, 1) + peak(300, 560, 330, 330, "m3") + peak(880, 560, 360, 380, "m3") + peak(600, 580, 340, 420, "m2") + hills("m", 520, 60, r) + Array.from({ length: 13 }, (_, i) => pine(60 + i * 92 + r() * 40, 585 + r() * 40, .8 + r() * .5)).join("") + hills("dk", 616, 14, r); },
  port(r) { return sun(760 + r() * 160, 190, 80) + cloud(180, 110, .9) + P("m3", `M0 470V300Q180 190 420 300T760 430L900 470Z`) + `<g transform="translate(0 -150)">${town(r, 610, 50, 120, ["w", "w", "p", "m"], 20, 520)}</g>` + `<g transform="translate(0 -86)">${town(r, 610, 40, 90, ["w", "m2", "w"], -10, 600)}</g>` + R("m2", 0, 510, W, 200) + ship(560, 545, 1.15) + glints(r, 530, 620, 10) + waves("m", 582, 10, 60); },
  sea(r) { return sun(430 + r() * 340, 300, 110) + cloud(200, 120, 1.1) + cloud(860, 160, .9) + R("m3", 0, 390, W, 300) + glints(r, 400, 470, 16) + ship(450, 470, 1.2) + waves("m2", 505, 14, 80) + waves("m", 560, 14, 60); },
  flight(r) { return sun(860, 170, 74) + cloud(210, 170, 1.2) + cloud(960, 330, 1.3) + cloud(430, 430, 1) + plane(610, 290, 1.55) + `<path class="f-fm" opacity=".8" d="M0 640V520Q140 440 300 520T700 560V640Z"/>` + P("m", "M330 640Q480 552 640 540Q760 460 920 540T1200 500V640Z"); },
  boat(r) { return S.sea(r); },
  train(r) { return sun(420, 180, 78) + cloud(860, 120, 1) + peak(860, 520, 330, 300, "m3") + hills("m3", 450, 80, r) + hills("m2", 500, 40, r) + train(230, 520) + R("dk", 0, 508, W, 12) + `<g class="f-dk">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 150 - 20} 520H${i * 150 + 130}V640H${i * 150 + 108}V590A53 53 0 0 0 ${i * 150 + 2} 590V640H${i * 150 - 20}Z"/>`).join("")}</g>`; },
  drive(r) { return sun(760, 200, 86) + cloud(200, 130, 1) + peak(330, 520, 320, 270, "m3") + hills("m3", 450, 90, r) + hills("m2", 510, 50, r) + Array.from({ length: 7 }, (_, i) => pine(70 + i * 180 + r() * 50, 540, .8 + r() * .4, "m")).join("") + R("dk", 0, 540, W, 110) + `<g class="f-w">${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 130}" y="588" width="70" height="8" rx="4"/>`).join("")}</g>` + car(470, 566); }
};
export function scene(kind, seed = "") {
  const r = rng(kind + seed);
  return `<svg class="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sky()}${(S[kind] || S.city)(r)}</svg>`;
}
