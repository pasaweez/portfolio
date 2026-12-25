// ---------- ground: plain on purpose ----------
const pad = (x0, x1, y0, y1, c, k = "none", w = 0) => poly(K.ringOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 1.6 }).map(([x, y]) => pt(x, y, 0)), c, k, w);
let G = `<rect x="${VX}" y="${VY}" width="${W}" height="${H}" fill="${PALE}"/>`;
const strip = (c) => { let s = ""; const n = 56; for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const x = i * 8, y = j * 8, k = fog(c, x + 4, y + 4, 0.8); if (seen(x + 4, y + 4, 30)) s += T(0, x, x + 8, y, y + 8, k, k, 0.7); } return s; };
G += strip(C0.road);
G += PADS.map(([x0, x1, y0, y1]) => pad(x0, x1, y0, y1, fog(C0.pave, (x0 + x1) / 2, (y0 + y1) / 2, 0.8))).join("") + LAWN.map(([x0, x1, y0, y1]) => pad(x0, x1, y0, y1, fog(C0.lawn, (x0 + x1) / 2, (y0 + y1) / 2, 0.45), fog(C0.pave, (x0 + x1) / 2, (y0 + y1) / 2), 9)).join("");
G += VERGE.map(([x0, x1, y0, y1]) => pad(x0, x1, y0, y1, fog(C0.lawnD, (x0 + x1) / 2, (y0 + y1) / 2, 0.5))).join("");
for (let x = -300; x < 300; x += 10) if (x < -10 || x > 10) G += T(0, x + 0.4, x + 9.6, 8.2, 10.8, fog(C0.lawnD, x, 9, 0.5), fog(C0.pave, x, 9), 2); // green strip under the train line
if (!MASS) { G += blob([[-60, 38], [-54, 36], [-49, 45], [-40, 52.6], [-24, 52.4], [-11, 46.6], [2, 44], [2, 47], [-10, 49.8], [-24, 55.4], [-41, 55.8], [-51, 48.4], [-55, 40], [-60, 41]], fog("#eee4cd", -20, 45));
  for (let x = -298; x < 300; x += 9) if (seen(x, 9) && !(x > 0 && x < 14)) G += T(0, x, x + 4, 6.9, 7.1, fog("#d8d6cf", x, 9)) + T(0, x, x + 4, 12.6, 12.8, fog("#d8d6cf", x, 9));
  for (let i = 0; i < 7; i++) G += T(0, 3.2 + i * 1.5, 4 + i * 1.5, 0.4, 2.8, "#f6f3ea") + T(0, 3.2 + i * 1.5, 4 + i * 1.5, 16.4, 18.8, "#f6f3ea") + T(0, 3.2 + i * 1.5, 4 + i * 1.5, 43.6, 46, "#f6f3ea") + T(0, -0.6, 1.8, 4.4 + i * 1.6, 5.2 + i * 1.6, "#f6f3ea"); }
G += FLAT.join("");
const DECKS = [];
{ const N = 4; for (let x = -240; x < 360; x += N) { const u = x + N, m = x + 2; if (!seen(m, 69, 30)) continue; const q = (p, c, w = 0.8) => { const k = fog(c, m, 69, 0.55); return poly(p, k, k, w); }, st = x >= -60 && u <= 2 ? 57.4 : 54;
    G += q([pt(x, st), pt(u, st), pt(u, bankA(u)), pt(x, bankA(x))], C0.lawn) + q([pt(x, bankA(x), WZ), pt(u, bankA(u), WZ), pt(u, bankB(u), WZ), pt(x, bankB(x), WZ)], "#93bfc2") + q([pt(x, bankA(x)), pt(u, bankA(u)), pt(u, bankA(u), WZ), pt(x, bankA(x), WZ)], "#cfc6b4") + q([pt(x, bankA(x), WZ + 0.05), pt(u, bankA(u), WZ + 0.05), pt(u, bankA(u) + 1.6, WZ), pt(x, bankA(x) + 1.6, WZ)], "#7fadb1")
      + q([pt(x, bankB(x)), pt(u, bankB(u)), pt(u, 84), pt(x, 84)], C0.lawn) + q([pt(x, bankB(x)), pt(u, bankB(u)), pt(u, bankB(u) + 1.7), pt(x, bankB(x) + 1.7)], "#e8dfca"); }
  for (let i = 0; i < 92; i++) { const x = -230 + ((i * 61) % 580), y = 62.5 + ((i * 7.3) % 14.5), l = 2.4 + (i % 3) * 1.3; if (!onBridge(x, 5)) G += line([pt(x, y, WZ), pt(x + l, y, WZ)], fog("#b9d9d9", x, y, 0.55), 2); }
  for (const [a, b] of BRIDGES) { const c = fog("#e6ddca", a, 69), r = fog(C0.road, a, 69); let q = ""; G += poly([pt(b, 57.5, WZ), pt(b + 3, 57.5, WZ), pt(b + 3, 80, WZ), pt(b, 81, WZ)], "#3f6466", "none", 0, ' opacity=".3"'); q += poly([pt(b, 56), pt(b, 83), pt(b, 81, -1), pt(b, 58, -1)], dk(c, 0.18)) + [63.5, 69.5, 75.5].map((y) => R(b, y - 0.6, y + 0.6, WZ, -0.9, dk(c, 0.3))).join("") + T(0, a, b, 53.8, 84.2, r, r, 0.7) + T(0, a, a + 1.6, 55, 83.5, c) + T(0, b - 1.6, b, 55, 83.5, c); for (let y = 58; y < 82; y += 5) q += T(0, (a + b) / 2 - 0.1, (a + b) / 2 + 0.1, y, y + 2.4, "#d8d6cf"); DECKS.push(q); G += q; } }
// shadows. The left walls are always the bright ones, so the sun stays on the left: a long shadow up in the morning, a short one by day, a long one down in the evening
const SUN = { am: [0.12, -1.02, 0.2], day: [0.42, -0.34, 0.24], pm: [1.08, -0.12, 0.25] };
function shadows(t) { const [ux, uy, o] = SUN[t]; let s = ""; const cast = (x0, x1, y0, y1, h) => { const w = Math.min(h, 27), c = fog("#4a454e", (x0 + x1) / 2, (y0 + y1) / 2, 0.8), q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; s += poly(hullOf([...q.map(([x, y]) => pt(x, y)), ...q.map(([x, y]) => pt(x + ux * w, y + uy * w))]), c); };
  for (const b of [...SH, ...LOW]) cast(...b); for (const [, , b] of BLD) if (b[5] > 6) cast(b[0], b[1], b[2], b[3], b[5]); cast(HX - 7.4, HX + 7.4, HY - 7.4, HY + 7.4, 48);
  for (const [x, y, r, h] of RAINS) { const l = ell(x, y, 0, r * 0.95, 12), k = h * 0.8; s += poly(hullOf([...ell(x + ux * k * 0.5, y + uy * k * 0.5, 0, r * 0.8, 12), ...ell(x + ux * k, y + uy * k, 0, r * 0.9, 12)]), fog("#4a454e", x, y, 0.8)); }
  s += T(0, -300 + 6.4 * ux, 300 + 6.4 * ux, 8.4 + 6.4 * uy, 10.6 + 6.4 * uy, "#4a454e") + poly(hullOf([[ST[0], 5], [ST[1], 5], [ST[1], 14], [ST[0], 14]].flatMap(([x, y]) => [pt(x + 9 * ux, y + 9 * uy), pt(x + 12 * ux, y + 12 * uy)])), "#4a454e");
  return `<g opacity="${o}">${s}</g>`; }
