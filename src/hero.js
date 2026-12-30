// ---------- shared setup for the modern Bangkok city ----------
P = { origin: [770, 868], scale: PX / Math.sqrt(1.6), azimuth: 45, elevation: 32 };
items = []; defs = new Map(); seed = 41;
const extra = [], reg = (n, c) => { MAT[n] = c; if (!extra.includes(n)) extra.push(n); return n; };
for (const [n, c] of Object.entries({ wht: "#eceae3", robo: "#b9c9d1", ele: "#efece4", via: "#d2cfc7", mallw: "#f3f1ea", pk: "#a9d6c2", deck: "#c79a6b", ink: "#4a5a66", gold: "#dca94a", tpink: "#e27a9c", tgreen: "#5d9f6a", yel: "#edc247" })) reg(n, c);
const byCol = new Map(), mm = (c) => { if (!byCol.has(c)) byCol.set(c, reg("q" + byCol.size, c)); return byCol.get(c); };
const own = (s, f) => { const keep = seed; seed = s; const r = f(); seed = keep; return r; };
const LEAF = ["#5f8449", "#7da05d", "#8fb06c", "#6f9455"];
const BLD = []; // clickable project buildings: id, outline, box
function place(k, dx, dy, id, f) { // draw f at the sample's own place, then scale by k and move
  const n = items.length; f(); const [ox, oy] = pt(0, 0), [bx, by] = pt(dx, dy), mine = items.slice(n);
  mine.forEach((i) => { i.own = id; i.b = i.b.map((v, q) => v * k + (q < 2 ? dx : q < 4 ? dy : 0)); i.svg = `<g transform="translate(${(bx - k * ox).toFixed(2)} ${(by - k * oy).toFixed(2)}) scale(${k})">${i.svg}</g>`; });
  const b = mine[0].b, [x0, x1, y0, y1, , z] = b; BLD.push([id, hullOf([0, z].flatMap((h) => [pt(x0, y0, h), pt(x1, y0, h), pt(x1, y1, h), pt(x0, y1, h)])), b]);
}
const plate = () => ""; // names are HTML labels on the page, so they stay readable at every zoom
const greens = (x0, x1, y0, y1, z, n, r = 0.5) => { let a = []; for (let i = 0; i < n; i++) a.push([x0 + (x1 - x0) * (n > 1 ? i / (n - 1) : 0), y0 + (y1 - y0) * (n > 1 ? i / (n - 1) : 0), r * (0.75 + rnd() * 0.5)]); return a.sort((p, q) => p[0] + p[1] - q[0] - q[1]).map(([x, y, q]) => ball(x, y, z + q * 0.6, q, pick(LEAF), "#46633c", 0.5)).join(""); };

// ---------- owner's tower: glass cubes with a spiral bitten out; the top storey is the room ----------
const HX = -12, HY = -12, HN = 7, HU = 2.1, HC = 1.9, HM = 24, H0 = HX - 7.35;
const TOPZ = 0.5 + HM * HC + 0.4, TOP = [HX - 7.6, HX + 7.6, HY - 7.6, HY + 7.6], ROOM = { w: 12.6, d: 9.6, at: [TOP[0] + 0.8, TOP[2] + 0.8, TOPZ] };
function tower0() {
  const cut = (i, j, k) => { if (i < 0 || j < 0 || k < 0 || i >= HN || j >= HN || k >= HM) return true; const a = HN - 1 - i, b = HN - 1 - j, d = Math.min(a, b), s = b <= a ? i + 0.5 : 13.5 - j, n = ((i * 7 + j * 13 + k * 5) % 5) / 5, near = Math.abs(s - (14.8 - ((k - 2) / 19) * 16.4)); return k > 1 && k < 22 && near < 2 + n && d < (near < 1.2 ? 2 : 1); };
  let s = poly([pt(HX - 9, HY + 9), pt(HX + 9, HY + 9), pt(HX + 13, HY + 5), pt(HX + 13, HY - 10), pt(HX + 9, HY - 10)], "#33363c", "none", 0, ' opacity=".14"') + box("wht", HX - 8.2, HX + 8.2, HY - 8.2, HY + 8.2, 0, 0.5, { tone: "hi" });
  let firs = "", late = ""; for (let k = 0; k < HM; k++, s += late, late = firs, firs = "") for (let i = 0; i < HN; i++) for (let j = 0; j < HN; j++) { // a fir waits for the next floor, so the wall behind it does not cut it
    if (cut(i, j, k)) continue; const x = H0 + i * HU, y = H0 + j * HU, z = 0.5 + k * HC, q = HN - 1, t = (k / HM) * 0.75;
    if (cut(i, j + 1, k)) { const o = j === q, c = o && XM && (i === 3 || k === 22) ? XR : o ? mix("#7fa6b8", "#b9d3da", t + ((i * 3 + k * 7) % 5) * 0.04) : (i + k) % 3 ? "#f6dc9c" : "#f1ede2"; s += on(o && c !== XR ? glim(i * 37 + 5, k * 91, 26) : "", L(y + HU, x, x + HU, z, z + HC, c, o ? lt(c, 0.28) : "#b4a88e", 0.7)) + (o ? "" : L(y + HU, x, x + HU, z + HC - 0.22, z + HC, "#fbf8ef")); }
    if (cut(i + 1, j, k)) { const o = i === q, c = o && XM && (j === 3 || k === 22) ? XR2 : o ? mix("#56798a", "#86a7b3", t + ((j * 3 + k * 7) % 5) * 0.04) : (j + k) % 3 ? "#dcb96f" : "#c9c3b6"; s += on(o && c !== XR2 ? glim(j * 53 + 500, k * 77, 26, 0.35) : "", R(x + HU, y, y + HU, z, z + HC, c, o ? lt(c, 0.16) : "#8f856f", 0.7)) + (o ? "" : R(x + HU, y, y + HU, z + HC - 0.22, z + HC, "#d9d4c8")); }
    if (cut(i, j, k + 1)) { const e = z + HC; s += T(e, x, x + HU, y, y + HU, "#f6f3ea", "#b9b3a5", 0.6); if (XM && k < HM - 1) { s += str([pt(x, y + HU, e), pt(x + HU, y + HU, e), pt(x + HU, y, e)], 8, 1.8); if ((i * 5 + j * 3 + k) % 3 !== 1) firs += fir(x + 1.05, y + 1.05, e, 0.8, 2, 0.8); } else if (k < HM - 1 && (i * 5 + j * 3 + k) % 3 !== 1) s += ball(x + 1.35, y + 1.45, e + 0.35, 0.52, "#5f8449", "#3f5c36", 0.5) + ball(x + 0.8, y + 1.55, e + 0.4, 0.42, "#84a765") + ball(x + 1.55, y + 0.9, e + 0.45, 0.4, "#6f9455"); }
  }
  const f = HY + 7.35; s += L(f, HX - 2, HX + 2, 0.5, 3.7, "#f6dc9c", "#fbf8ef", 1.8) + line([pt(HX, f, 0.5), pt(HX, f, 3.7)], "#fbf8ef", 1.6) + box("wht", HX - 2.8, HX + 2.8, f, f + 1.9, 3.7, 4.05, { tone: "hi" });
  // floor and cut walls of the top storey, seen when the lid is off
  s += box("wht", ...TOP, TOPZ - 0.4, TOPZ, { tone: "hi" }) + T(TOPZ, TOP[0] + 0.4, TOP[1] - 0.4, TOP[2] + 0.4, TOP[3] - 0.4, "#d9c4a0", "#a89d89", 0.5);
  const X = TOP[0] + 0.75, Y = TOP[2] + 0.75, a = TOP[1] - 0.75, b = TOP[3] - 0.75; s += L(Y, X, a, TOPZ, TOPZ + 3.4, "#a9c5cf", "#4a5a66", 0.6) + R(X, Y, b, TOPZ, TOPZ + 3.4, "#7f9dab", "#4a5a66", 0.6);
  for (let k = 0; k <= 8; k++) { const u = (k * (a - X)) / 8; s += line([pt(X + u, Y, TOPZ), pt(X + u, Y, TOPZ + 3.4)], "#f1f5f5", 1.4) + line([pt(X, Y + u, TOPZ), pt(X, Y + u, TOPZ + 3.4)], "#cfdadd", 1.4); }
  s += box("wht", X, a, b, b + 0.12, TOPZ, TOPZ + 0.6, { tone: "lo" }) + box("wht", a, a + 0.12, Y, b, TOPZ, TOPZ + 0.6, { tone: "lo" });
  if (XM) { const a = HX - 7.35, b = HX + 7.35, y = HY + 7.35, z = 0.5 + 22.5 * HC; s += str([pt(a, y, 0.5), pt(a, y, 32.8)], 9) + str([pt(a, y, 42), pt(a, y, TOPZ - 0.5)], 9) + str([pt(b, HY - 7.35, 12), pt(b, HY - 7.35, TOPZ - 0.5)], 9) + xbow(pt(HX, y + 0.2, z), 4.4) + xbow(pt(b + 0.2, HY, z), 4.2, XR2, "#cf2d28") + gar([pt(HX - 2.2, f, 0.5), pt(HX - 2.2, f, 3.9), pt(HX + 2.2, f, 3.9), pt(HX + 2.2, f, 0.5)], 6) + fir(HX - 4.4, f + 1.1, 0.5, 1.1, 4) + fir(HX + 4.4, f + 1.1, 0.5, 1.1, 4); }
  add("hero", HX - 8.2, HX + 8.2, HY - 8.2, HY + 9.3, 0, TOPZ + 0.6, s);
}
const LIDH = 6.6;
function lid() {
  const [x0, x1, y0, y1] = TOP, z = TOPZ, g = 0.7; let s = box("ink", x0 + g, x1 - g, y0 + g, y1 - g, z, z + 4, { tone: "hi" });
  for (let i = 0; i < 6; i++) { const w = (x1 - x0 - 2 * g) / 6, u = i * w; s += L(y1 - g, x0 + g + u + 0.15, x0 + g + u + w - 0.15, z + 0.3, z + 3.8, i % 4 === 1 ? "#ffeebd" : "#ffe3a0") + R(x1 - g, y0 + g + u + 0.15, y0 + g + u + w - 0.15, z + 0.3, z + 3.8, i % 3 === 1 ? "#ebcb84" : "#e2bd70"); }
  s += box("wht", x0 - 0.2, x1 + 0.2, y0 - 0.2, y1 + 0.2, z + 4, z + LIDH, { tone: "hi" }) + signL(HX, y1 + 0.2, z + 4.55, "PASAWEEZ", 1.8, "#d2604f", { weight: 800, ls: 0.05 });
  const r = z + LIDH; s += T(r, x0 + 0.6, x1 - 0.6, y0 + 0.6, y1 - 0.6, "#9dbb7a", "#7f9f64", 0.7) + greens(x0 + 1.4, x1 - 1.4, y0 + 1.4, y0 + 1.4, r, 8, 0.95) + greens(x0 + 1.4, x0 + 1.4, y0 + 3, y1 - 1.4, r, 7, 0.9) + box("deck", HX - 4, HX + 6, HY - 4, HY + 6, r, r + 0.18, { tone: "hi" });
  for (let i = 1; i < 10; i++) s += line([pt(HX - 4, HY - 4 + i, r + 0.18), pt(HX + 6, HY - 4 + i, r + 0.18)], "#a97f55", 0.6);
  s += box("wht", HX - 2, HX + 0.4, HY - 1, HY, r + 0.18, r + 0.7) + box("wht", HX + 2, HX + 3, HY - 2, HY + 0.6, r + 0.18, r + 0.7) + cyl("gold", HX + 0.6, HY + 2, 0.7, r + 0.18, r + 0.6) + ball(HX + 5, HY - 3, r + 0.9, 0.75, "#6f9455", "#46633c", 0.6);
  if (XM) s += swag("y", y1 + 0.2, x0, x1, z + 4.1, 6, 0.9, 6) + swag("x", x1 + 0.2, y0, y1, z + 4.1, 6, 0.9, 6) + str([pt(x0 - 0.2, y1 + 0.2, r), pt(x1 + 0.2, y1 + 0.2, r), pt(x1 + 0.2, y0 - 0.2, r)], 9, 2.4, XC) + fir(HX + 3.6, HY + 3.6, r + 0.18, 2, 6.4, 1.2) + fir(HX - 5.6, HY + 5.6, r, 1.1, 3.2) + fir(HX + 5.8, HY - 5.4, r, 1.1, 3.2);
  return s;
}

// ---------- layout ----------
own(11, tower0);
place(1.35, -3.550, -4.050, "skills", () => {
  let s = ""; const tier = (g, z0, z1, k, n) => { const a = 13 + g, b = 21 - g, c = -5 + g, d = 3 - g; s += box("robo", a, b, c, d, z0, z1, { tone: "hi" }); const w = (b - a - 0.8) / n, h = (z1 - z0 - 0.5) / k; for (let r = 0; r < k; r++) for (let i = 0; i < n; i++) { const z = z0 + 0.3 + r * h; s += on(glim(z * 90, i * 31, 40), L(d, a + 0.4 + i * w, a + 0.4 + (i + 1) * w - 0.2, z, z + h - 0.25, chance(0.12) ? "#f3d793" : "#5f8fa8", "#45697d", 0.4)) + on(glim(z * 90 + 700, i * 31, 40, 0.3), R(b, c + 0.4 + i * w, c + 0.4 + (i + 1) * w - 0.2, z, z + h - 0.25, chance(0.12) ? "#d8b76f" : "#426b80", "#35566a", 0.4)); } };
  tier(0, 0, 7.6, 4, 5); for (const [x, y, z] of [[21, -1, 5.8], [21, -1, 2.2]]) s += discR(x, y, z, 1.25, "#7f95a0", "#4f6470", 1) + discR(x, y, z, 0.6, "#dfe7ea", "#4f6470", 0.8);
  tier(0.8, 7.6, 14, 4, 4); s += discR(20.2, -1, 10.8, 1.2, "#7f95a0", "#4f6470", 1) + discR(20.2, -1, 10.8, 0.55, "#dfe7ea", "#4f6470", 0.8);
  tier(1.6, 14, 17.4, 2, 4); s += box("robo", 14.8, 19.2, -3.2, 1.2, 17.4, 18, { tone: "lo" }) + box("robo", 14.2, 19.8, -3.8, 1.8, 18, 22.6, { tone: "hi", r: 0.3 });
  for (const x of [15.65, 18.35]) s += discL(x, 1.8, 20.7, 0.95, "#3f5663", "#2f414c", 1) + discL(x, 1.8, 20.7, 0.68, "#ffe3a0") + discL(x + 0.12, 1.8, 20.62, 0.3, "#3f5663"); s += L(1.8, 15.4, 18.6, 18.6, 19.1, "#5f8fa8", "#45697d", 0.5); for (let i = 1; i < 6; i++) s += line([pt(15.4 + i * 0.53, 1.8, 18.6), pt(15.4 + i * 0.53, 1.8, 19.1)], "#d9e4e8", 1); s += R(19.8, -2.8, 0.8, 19.6, 21.4, "#426b80", "#35566a", 0.6);
  for (const [x, y] of [[15.4, -2.6], [18.6, 0.4]]) s += cyl("robo", x, y, 0.35, 22.6, 23.2) + line([pt(x, y, 23.2), pt(x, y, 26)], "#5b707c", 2.4) + ball(x, y, 26.1, 0.3, "#d2604f", "#7a332a", 0.7);
  s += L(3, 16, 18, 0, 2.2, "#f3d793", "#45697d", 1) + plate(17, 3, 8, "SKILLS", 17, "#fff", "#3f6478"); if (XM) s += xsc(1.35, () => [[0, 7.6, 3], [0.8, 14, 3], [1.6, 17.4, 2]].map(([g, z, n]) => swag("y", 3 - g, 13 + g, 21 - g, z, n, 0.8, 5) + swag("x", 21 - g, -5 + g, 3 - g, z, n, 0.8, 5) + str([pt(13 + g, 3 - g, z - 6), pt(13 + g, 3 - g, z)], 9) + str([pt(21 - g, -5 + g, z - 6), pt(21 - g, -5 + g, z)], 9)).join("") + L(1.86, 14.2, 19.8, 17.7, 18.5, XR) + R(19.86, -3.8, 1.8, 17.7, 18.5, XR2) + L(1.95, 14.8, 15.7, 15.2, 18.1, XR, "#9c2824", 0.6) + [15.5, 15.9].map((z) => line([pt(14.8, 1.95, z), pt(15.7, 1.95, z)], "#fffaf0", 1.6)).join("") + wreath("y", 3, 17, 3.6, 0.9) + santa(17, -1, 22.7, (pt(19.8, -3.8)[0] - pt(14.2, 1.8)[0]) * 0.86, 58));
  add("s", 13, 21, -5, 3, 0, 26, s);
});
place(1.35, -20.260, -6.690, "react-nestjs-boilerplate", () => {
  let s = ""; const dots = (x0, x1, z0, z1, y = 4.6) => { let q = ""; const n = Math.max(1, Math.round((x1 - x0) / 1.7)), w = (x1 - x0) / n; for (let z = z0 + 0.45; z < z1 - 1; z += 2) for (let i = 0; i < n; i++) q += on(glim(x0 * 40 + i * 23, z * 60, 52), L(y, x0 + i * w + w * 0.2, x0 + i * w + w * 0.8, z, z + 1.15, chance(0.1) ? "#f0cf86" : "#8fa3af")); return q; };
  const side = (x, z0, z1) => { let q = ""; for (let z = z0 + 0.45; z < z1 - 1; z += 2) for (let i = 0; i < 3; i++) q += on(glim(x * 40 + i * 23, z * 60, 50, 0.3), R(x, 0.32 + i * 1.5, 1.24 + i * 1.5, z, z + 1.15, "#7b8d99")); return q; };
  for (const [a, b] of [[-22, -18.8], [-17, -14.4], [-12.6, -10]]) s += box("ele", a, b, 0, 4.6, 0, 13, { tone: "hi" }) + dots(a, b, 1.6, 13) + side(b, 0.6, 13) + L(4.6, a + 0.5, b - 0.5, 0, 1.3, "#f0cf86", "#8a7a55", 0.6);
  s += poly([pt(-22, 0, 13), pt(-10, 0, 13), pt(-10, 4.6, 13), pt(-22, 4.6, 13)], "#a9a69e") + box("ele", -22, -10, 0, 4.6, 13, 21, { tone: "hi" }) + dots(-18, -10, 13, 21) + dots(-22, -18.6, 13, 17) + side(-10, 13, 21);
  s += poly([pt(-18.6, 4.6, 19.8), pt(-16.3, 4.6, 19.4), pt(-15.6, 4.6, 17), pt(-16.4, 4.6, 14.4), pt(-18.3, 4.6, 13.8)], "#c4ccd0", "#7d8a92", 1) + poly([pt(-18.2, 4.6, 19.1), pt(-16.8, 4.6, 18.8), pt(-16.4, 4.6, 17), pt(-16.9, 4.6, 15.2), pt(-18, 4.6, 14.8)], "#9aa9b1");
  s += discL(-20.3, 4.6, 18.9, 0.75, "#3f4d58", "#2f3a43", 1) + discL(-20.12, 4.6, 19.05, 0.26, "#fff") + box("gold", -22.4, -19.4, 4.6, 6, 15.2, 16.2, { tone: "hi" }) + box("ele", -21.6, -19.4, 0.8, 3.8, 21, 22.2, { tone: "hi" });
  for (let x = -18; x < -10.6; x += 1.2) s += ball(x, 3.8, 21.35, 0.55, pick(["#5f8449", "#7da05d", "#8fb06c"]), "#46633c", 0.5);
  s += plate(-15.4, 4.6, 12.4, "BOILERPLATE", 15, "#fff", "#8a6a3a"); if (XM) s += xsc(1.35, () => swag("y", 4.6, -19, -10, 21, 4, 0.9, 5) + swag("x", -10, 0, 4.6, 21, 2, 0.9, 5) + swag("y", 4.6, -22, -10, 13.2, 5, 0.7, 5) + swag("x", -10, 0, 4.6, 13.2, 2, 0.7, 5) + str([pt(-22, 4.6, 0), pt(-22, 4.6, 15)], 9) + str([pt(-10, 4.6, 0), pt(-10, 4.6, 21)], 9) + str([pt(-10, 0, 0), pt(-10, 0, 21)], 9) + [-22, -18.8, -17, -14.4, -12.6, -10].map((x) => cane(pt(x, 4.65, 0), pt(x, 4.65, 12.6))).join("") + wreath("y", 4.6, -12.9, 17.2, 1.7) + wreath("x", -10, 2.3, 17.2, 1.3) + santa(-20.4, 2.4, 22.1, 74, 50));
  add("b", -22.4, -10, 0, 5.4, 0, 22.4, s);
});
place(1.5, 21.4, 53.6, "inlay", () => {
  let s = box("mallw", 12, 18, -21, -14, 0, 11, { tone: "hi" }); const w = 6; for (let r = 0; r < 4; r++) { const z = 6.6 + r; s += L(-14, 12.2, 17.8, z, z + 0.72, r % 5 === 2 ? "#c7dbe0" : "#87aebb") + R(18, -20.8, -14.2, z, z + 0.72, r % 4 === 1 ? "#86a3ae" : "#5f8492"); }
  const cv = (t) => [12 + 6 * Math.pow(t, 0.9), 11 - 4.6 * Math.pow(t, 2.1)]; const up = [...Array(15)].map((_, i) => cv(i / 14)), dn = up.map(([x, z], i) => [x, z - 1.3 - i * 0.08]); s += poly([...up.map(([x, z]) => pt(x, -14, z)), ...dn.reverse().map(([x, z]) => pt(x, -14, z))], "#fdfbf5", "#a9a498", 0.9);
  s += box("mallw", 12, 23, -21, -10, 0, 6, { r: 1.4, tone: "hi" });
  const c = ["#e08e6d", "#7fb3a8", "#edc56b", "#6d92ad", "#cf8296", "#8db163"]; let q = 0;
  for (const [a, b, z0, z1] of [[13.6, 16.2, 1, 3], [13.6, 16.2, 3.2, 5.2], [16.4, 19.2, 1, 4], [16.4, 17.7, 4.2, 5.2], [17.9, 19.2, 4.2, 5.2], [19.4, 21.4, 1, 2.6], [19.4, 21.4, 2.8, 5.2]]) { const f = c[q++ % 6], m = (a + b) / 2; s += on(lt(f, 0.4), L(-10, a, b, z0, z1, lt(f, 0.35), "#fffdf6", 2)) + poly([pt(a + 0.1, -10, z0 + 0.1), pt(m - 0.2, -10, z0 + (z1 - z0) * 0.6), pt(m + 0.3, -10, z0 + (z1 - z0) * 0.35), pt(b - 0.4, -10, z0 + (z1 - z0) * 0.7), pt(b - 0.1, -10, z0 + 0.1)], f) + discL(b - 0.5, -10, z1 - 0.4, 0.2, "#fff6d8"); }
  for (const [a, b, z0, z1] of [[-19.4, -17.2, 0.9, 2.9], [-19.4, -17.2, 3.1, 5.2], [-17, -14.2, 0.9, 3.9], [-17, -15.7, 4.1, 5.2], [-15.5, -14.2, 4.1, 5.2], [-14, -11.7, 0.9, 2.5], [-14, -11.7, 2.7, 5.2]]) { const f = c[(q++ + 1) % 6], m = (a + b) / 2, h = z1 - z0; s += on(dk(lt(f, 0.4), 0.12), R(23, a, b, z0, z1, dk(lt(f, 0.35), 0.1), "#f3efe4", 2)) + poly([pt(23, b - 0.1, z0 + 0.1), pt(23, m + 0.2, z0 + h * 0.6), pt(23, m - 0.3, z0 + h * 0.35), pt(23, a + 0.4, z0 + h * 0.7), pt(23, a + 0.1, z0 + 0.1)], dk(f, 0.14)) + discR(23, a + 0.5, z1 - 0.4, 0.2, "#efe3bd"); }
  s += T(6, 18.4, 22, -20, -11.6, "#9dbb7a", "#7f9f64", 0.7); for (let i = 0; i < 9; i++) s += ball(18.9 + (i % 3) * 1.3, -19 + Math.floor(i / 3) * 2.8, 6.6, 0.7, pick(["#5f8449", "#7da05d", "#8fb06c"]), "#46633c", 0.5);
  s += plate(23, -13.6, 6.7, "INLAY", 17, "#fff", "#c2604f"); if (XM) s += xsc(1.5, () => L(-9.95, 16.85, 18.15, 0, 6, XR) + poly([pt(16.85, -10, 6.02), pt(18.15, -10, 6.02), pt(18.15, -14, 6.02), pt(16.85, -14, 6.02)], XR) + poly([pt(13, -12.8, 6.02), pt(23, -12.8, 6.02), pt(23, -11.5, 6.02), pt(12.4, -11.5, 6.02)], XR) + R(23.05, -12.8, -11.5, 0, 6, XR2) + swag("y", -10, 13.4, 21.6, 5.9, 4, 0.55, 4.6, false) + swag("x", 23, -19.6, -11.4, 5.9, 4, 0.55, 4.6, false) + swag("y", -14, 12, 18, 11, 2, 0.8, 4.6) + swag("x", 18, -21, -14, 11, 2, 0.8, 4.6) + str([pt(18, -14, 6), pt(18, -14, 11)], 9) + xbow(pt(17.5, -12.1, 6.7), 4.4) + fir(20.6, -17.6, 6, 1.2, 4));
  add("i", 12, 23, -21, -10, 0, 11, s);
});
place(2.1, -8.8, -4.5, "loam", () => {
  const c = [-9.6, 18.8], path = [...Array(41)].map((_, i) => { const t = (i / 40) * 6.2832; return [c[0] + 9.4 * Math.cos(t) + 1.1 * Math.cos(2 * t), c[1] + 4.2 * Math.sin(t)]; });
  let s = lathe(-10, 18.6, [[3.5, 0], [3.4, 1.2], [2.9, 2.6], [1.9, 3.7], [0.6, 4.3]], "#588a50") + curveQ(-10, 18.6, 3.55, 0, 3.24, 1.9, 28, 62, "#f3d793", "#6b4f35", 1.4) + plate(-8.2, 20.2, 2.5, "LOAM", 14, "#fff", "#7a5638"); for (const [a, z, r] of [[82, 2.2, 3.05], [5, 2.1, 3.05], [100, 3.2, 2.35]]) { const p = arc(-10, 18.6, r, z, a, a, 1)[0]; s += `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#44703f" stroke="#46633c" stroke-width=".6"/>`; } if (XM) s += xsc(2.1, () => [[3.42, 1.3, 100, 135], [3.42, 1.3, -45, -4], [2.95, 2.55, -45, 135], [1.95, 3.7, -45, 135]].map(([r, z, a, b]) => gar(arc(-10, 18.6, r, z, a, b), 5.4, 10, 2.2)).join("") + [-20, 8, 82, 110].map((a) => str([[3.5, 0.1], [3.42, 1.2], [2.93, 2.6], [1.93, 3.7], [0.6, 4.3]].map(([r, z]) => arc(-10, 18.6, r, z, a, a, 1)[0]), 9)).join("") + gar(arc(-10, 18.6, 3.3, 1.95, 26, 64), 7, 9, 2.2) + xbow(arc(-10, 18.6, 3.32, 2.05, 45, 45, 1)[0], 1.5) + xbow(pt(-10, 18.6, 4.45), 2.6));
  add("l", -12.8, -7.2, 15.9, 21.3, 0, 4.4, s);
  for (let i = 0; i < 40; i++) { const [a, b] = [path[i], path[i + 1]], n = (p) => { const u = p[0] - c[0], v = (p[1] - c[1]) * 2.4, q = Math.hypot(u, v); return [u / q, v / q]; }, na = n(a), nb = n(b), w = 0.42, z = 0.7, f = (p, m, k, h) => pt(p[0] + m[0] * k, p[1] + m[1] * k, h); let q = ""; if (i % 3 === 0) q += line([pt(...a, 0), pt(...a, z)], "#7b858b", 3); const front = b[0] + b[1] > c[0] + c[1]; const deck = poly([f(a, na, -w, z), f(b, nb, -w, z), f(b, nb, w, z), f(a, na, w, z)], "#d9b083", "#a57a4e", 0.6), rail = (k) => line([f(a, na, k, z + 0.75), f(b, nb, k, z + 0.75)], XM ? XG : "#e8f0f0", XM ? 2.4 : 1.8) + (XM ? xsc(2.1, () => bulb(f(a, na, k, z + 0.75), 2.2, XC[i % 2])) : "") + line([f(a, na, k, z), f(a, na, k, z + 0.75)], "#aebcc0", 0.9); q += (front ? rail(-w) : rail(w)) + poly([f(a, na, w, z), f(b, nb, w, z), f(b, nb, w, z - 0.3), f(a, na, w, z - 0.3)], "#a57a4e") + deck + (front ? rail(w) : rail(-w)); const e = 0.05; add("w", Math.min(a[0], b[0]) + e, Math.max(a[0], b[0]) - e + 0.02, Math.min(a[1], b[1]) + e, Math.max(a[1], b[1]) - e + 0.02, 0, 2.4, q); }
});
place(1.8, -2.380, -2.520, "pukpui", () => {
  let s = box("pk", 9.4, 15.4, 15.2, 21, 0, 4.4, { tone: "hi" }) + on("#ffe9b6", L(21, 9.8, 13.2, 0.4, 3.5, "#fdf6dc", "#4f7f6b", 1.2)) + shelves(21, 9.9, 13.1, 0.5, 3.3, 3, "#fff4cf") + L(21, 13.5, 15, 0, 3.4, "#d5ebe6", "#4f7f6b", 1.2) + line([pt(14.25, 21, 0), pt(14.25, 21, 3.4)], "#4f7f6b", 1.4) + R(15.4, 15.8, 20.4, 0.8, 3.4, "#fbe6a8", "#3f6b59", 1.2); for (let i = 1; i < 4; i++) s += line([pt(15.4, 15.8 + i * 1.15, 0.8), pt(15.4, 15.8 + i * 1.15, 3.4)], "#3f6b59", 1);
  s += box("wht", 9.1, 15.7, 14.9, 21.4, 4.4, 6, { tone: "hi", r: 0.3 }); ["#d2604f", "#edc56b", "#4f9f7c"].forEach((c, i) => { s += L(21.4, 9.4, 15.4, 4.48 + i * 0.16, 4.62 + i * 0.16, c) + R(15.7, 15.2, 21.1, 4.48 + i * 0.16, 4.62 + i * 0.16, dk(c, 0.2)); }); s += on("#7dffc4", signL(12.4, 21.4, 5.05, "PUKPUI", 0.92, "#2f7a5c", { weight: 800 })) + DAY(11.5, 21, 1.9, "TODAY", "#cc3d3a") + mascot(12.4, 18, 6, 96); if (XM) s += xsc(1.8, () => cane(pt(9.5, 21.1, 0), pt(9.5, 21.1, 4.3)) + cane(pt(15.4, 21.1, 0), pt(15.4, 21.1, 4.3)) + cane(pt(15.5, 15.3, 0), pt(15.5, 15.3, 4.3)) + swag("y", 21.4, 9.2, 15.6, 4.45, 4, 0.5, 5) + swag("x", 15.7, 15, 21.3, 4.45, 4, 0.5, 5) + str([pt(9.1, 21.4, 6), pt(15.7, 21.4, 6), pt(15.7, 14.9, 6)], 9, 2.3, XC) + wreath("y", 21, 14.25, 2.3, 0.42) + fir(16.3, 20.9, 0, 0.5, 1.9) + fir(8.9, 21.6, 0, 0.5, 1.9));
  add("k", 9.1, 15.7, 14.9, 21.4, 0, 11, s);
});
// a padlock: the body is a split-flap board, the shackle stands on the roof
own(77, () => place(1, 0, 0, "secretfill", () => {
  const x0 = 35.6, x1 = 44.6, y0 = -9.6, y1 = 0, z1 = 19, C = "#4a7dd0", N = "#1c2a5a", my = (y0 + y1) / 2, w = (x1 - x0 - 1) / 6;
  let s = box(mm(C), x0, x1, y0, y1, 0, z1, { tone: "hi" });
  // ground floor: a glass front, a door on the side
  s += on("#ffe2a2", L(y1, x0 + 0.5, x1 - 0.5, 0.4, 3.3, "#f6dfa6", "#eef3fb", 1.4)); for (let i = 1; i < 4; i++) s += line([pt(x0 + 0.5 + i * 2, y1, 0.4), pt(x0 + 0.5 + i * 2, y1, 3.3)], "#eef3fb", 1.4);
  s += on("#e8c98c", R(x1, my - 1.3, my + 1.3, 0, 3, "#dcc08a", "#cfdcf2", 1.4)) + line([pt(x1, my, 0), pt(x1, my, 3)], "#cfdcf2", 1.2) + box("wht", x0 - 0.2, x1 + 0.2, y1, y1 + 0.35, 3.8, 4.2, { tone: "hi" });
  // the board: each flap is a dark tile, cut in the middle
  s += L(y1, x0 + 0.25, x1 - 0.25, 4.9, 18.3, "#111a3c", "#dfe8f8", 1.6);
  ["SECRET", "FILL= ", "7K4Q9X", "M2R-85", "3WZ6?B"].forEach((r, j) => [...r].forEach((c, i) => { const a = x0 + 0.5 + i * w, z = 15.6 - j * 2.58, f = /\d/.test(c) ? "#ffd377" : /[A-Z]/.test(c) ? "#fbf7ec" : "#ff9db4"; s += on("#1d2b60", L(y1, a + 0.07, a + w - 0.07, z, z + 2.36, "#2a3a74")) + (c === " " ? "" : on(f, signL(a + w / 2, y1, z + 0.6, c, 1.62, f, { weight: 700, ls: 0 }))) + line([pt(a + 0.07, y1, z + 1.18), pt(a + w - 0.07, y1, z + 1.18)], "#111a3c", 1.1); }));
  // the side: windows, and a keyhole above the roofs next door
  for (let j = 0; j < 5; j++) for (const [k, a] of [[0, y0 + 0.6], [1, y1 - 2]]) { const z = 5.3 + j * 2.6; s += on(glim(j * 31 + k * 400 + 9, 83, 60, 0.3), R(x1, a, a + 1.4, z, z + 1.6, "#a9c3e6", "#2f5596", 0.6)); }
  s += discR(x1, my, 15, 2.6, "#e9eef8", "#2f5596", 1) + on("#ffd377", discR(x1, my, 15.75, 1, N) + poly([pt(x1, my - 0.42, 15.4), pt(x1, my + 0.42, 15.4), pt(x1, my + 0.85, 13.2), pt(x1, my - 0.85, 13.2)], N));
  // roof: a white edge, a small garden, the shackle
  s += box("wht", x0 - 0.25, x1 + 0.25, y0 - 0.25, y1 + 0.25, z1, z1 + 0.6, { tone: "hi" }) + T(z1 + 0.6, x0 + 0.3, x1 - 0.3, y0 + 0.3, y1 - 0.3, "#9dbb7a", "#7f9f64", 0.6) + greens(x0 + 1, x1 - 1, y0 + 1, y0 + 1, z1 + 0.6, 6, 0.75);
  const u = (x0 + x1) / 2, r = 2.8, Z = z1 + 3.6, q = [pt(u - r, my, z1 + 0.7), ...[...Array(17)].map((_, i) => pt(u - r * Math.cos((i * Math.PI) / 16), my, Z + r * Math.sin((i * Math.PI) / 16))), pt(u + r, my, z1 + 0.7)], up = q.map(([a, b]) => [a - 3, b - 2]);
  for (const v of [-r, r]) s += cyl("wht", u + v, my, 0.95, z1 + 0.6, z1 + 1, "hi");
  s += line(q, "#5f6f80", 25) + line(q, "#b9c6d2", 22) + line(up, "#e9f0f5", 7);
  s += greens(x0 + 1, x1 - 1, y1 - 1, y1 - 1, z1 + 0.6, 6, 0.6);
  if (XM) s += edges(x0, x1, y0, y1, 4.3, z1, 9) + swag("y", y1 + 0.25, x0, x1, z1 + 0.5, 4, 0.55, 5) + swag("x", x1 + 0.25, y0, y1, z1 + 0.5, 4, 0.8, 5) + wreath("x", x1, my, 15, 2.6) + swag("y", y1 + 0.35, x0, x1, 4.1, 4, 0.5, 4) + gar(q.slice(2, -2).map(([a, b]) => [a, b - 9]), 6, 10, 2.2) + xbow(pt(u, my, Z + r + 0.5), 3.4) + [x0 + 0.2, x1 - 0.2].map((x) => cane(pt(x, y1 + 0.1, 0), pt(x, y1 + 0.1, 3.7))).join("") + fir(x1 + 0.9, my - 2.6, 0, 0.8, 2.8) + fir(x1 + 0.9, my + 2.6, 0, 0.8, 2.8);
  add("f", x0 - 0.25, x1 + 0.25, y0 - 0.25, y1 + 0.35, 0, Z + r + 0.6, s);
}));
// a rock garden in the park: raked sand, stones on moss, a low wall behind it and a wooden deck in front
own(78, () => place(1.15, 6.5, -2.87, "zen-garden-banner", () => {
  const x0 = -22, x1 = -9, y0 = 17.8, y1 = 25.2, g = 0.35, S = "#efe6d2", SD = "#cdbf9f", W = 1.9, NS = "#4d4334", a = x0 + 0.5, b = x1 - 0.3, c = y0 + 0.5, d = y1 - 1.5;
  let s = box("wht", x0, x1, y0, y1, 0, g, { tone: "hi" }) + on(NS, T(g, a, b, c, d, S, SD, 0.6));
  for (let y = c + 0.32; y < d - 0.1; y += 0.34) s += line([pt(a + 0.1, y, g), pt(b - 0.1, y, g)], SD, 1.1);
  // the wall stands on the two far sides, so it hides nothing
  const cap = "#5d6b70"; s += box("ele", x0, x0 + 0.4, y0, d, g, W, { tone: "hi" }) + box(mm(cap), x0 - 0.15, x0 + 0.55, y0 - 0.15, d + 0.15, W, W + 0.25, { tone: "hi" }) + box("ele", x0, x1, y0, y0 + 0.4, g, W, { tone: "hi" }) + box(mm(cap), x0 - 0.15, x1 + 0.15, y0 - 0.15, y0 + 0.55, W, W + 0.25, { tone: "hi" });
  // rings in the sand, moss, and the stones: x, y, size, height
  const rock = (x, y, r, h, k) => { const f = ["#8a8f92", "#79807f", "#96928a"][k % 3], e = (q, z, u = 0) => [...Array(9)].map((_, i) => { const t = i * 0.698 + k, m = r * q * (0.86 + ((i * 7 + k * 3) % 5) * 0.07); return pt(x + u + m * Math.cos(t), y + u + m * 0.8 * Math.sin(t), g + z); }), lo = e(1, 0), mid = e(0.9, h * 0.55), top = e(0.5, h, -r * 0.12), cx = pt(x, y)[0], H = hullOf([...lo, ...mid, ...top]); return poly(H, dk(f, 0.22), dk(f, 0.5), 0.8) + poly(hullOf([...lo, ...mid, ...top].filter((p) => p[0] < cx + r * 5)), f) + poly(hullOf(top), lt(f, 0.38)); };
  const el = (x, y, p, q) => [...Array(40)].map((_, i) => pt(x + p * Math.cos(i * 0.157), y + q * Math.sin(i * 0.157), g));
  const G = [[-18.9, 20.3, 1.15, 0.85, [[-19.3, 20, 0.62, 1.7], [-18.4, 20.6, 0.42, 0.7]]], [-14.6, 19.8, 0.95, 0.7, [[-14.7, 19.7, 0.6, 1]]], [-17.2, 22.5, 0.7, 0.5, [[-17.2, 22.5, 0.42, 0.6]]], [-12, 21.7, 1.2, 0.9, [[-12.5, 21.3, 0.66, 1.4], [-11.6, 22, 0.45, 0.65]]]];
  for (const [x, y, p, q] of G) { for (const m of [0.85, 0.57, 0.28]) s += on(NS, poly([...el(x, y, p + m, q + m)], S, SD, 1.2)); s += poly(el(x, y, p, q), "#86a862", "#64864a", 0.7); }
  for (const [k, r] of G.flatMap((v) => v[4]).entries()) s += rock(...r, k);
  // a maple in the far corner, a stone lantern, and the deck
  const t = pt(-10.6, 19.2, g), m = (x, y, z, r, f) => ball(x, y, z, r, f, "none"); s += line([t, pt(-10.6, 19.2, 3)], "#7a5a48", 4.5) + m(-10.1, 19.5, 3.5, 1.15, "#c4573f") + m(-11.3, 19, 3.7, 1.15, "#cf6748") + m(-10.6, 19.1, 4.5, 1.1, "#d97b52") + m(-10.9, 19.2, 4.8, 0.6, "#e59a6c");
  for (const [x, y] of [[-13.4, 20.8], [-15.8, 21.5], [-10.4, 21.6], [-16, 20.1], [-13.9, 22.9]]) { const [u, v] = pt(x, y, g); s += `<ellipse cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" rx="3" ry="1.7" fill="#d2694a"/>`; }
  const q = [-20.9, 22.7]; s += cyl("steel", ...q, 0.38, g, g + 0.2, "hi") + cyl("steel", ...q, 0.16, g + 0.2, g + 0.95, "hi") + box("steel", q[0] - 0.32, q[0] + 0.32, q[1] - 0.32, q[1] + 0.32, g + 0.95, g + 1.5, { tone: "hi" }) + on("#ffdf98", L(q[1] + 0.32, q[0] - 0.2, q[0] + 0.2, g + 1.03, g + 1.42, "#ffe3a0") + R(q[0] + 0.32, q[1] - 0.2, q[1] + 0.2, g + 1.03, g + 1.42, "#eec878")) + box("steel", q[0] - 0.5, q[0] + 0.5, q[1] - 0.5, q[1] + 0.5, g + 1.5, g + 1.7, { tone: "hi" });
  s += box("deck", x0, x1, d, y1, g, g + 0.3, { tone: "hi" }); for (let i = 1; i < 5; i++) s += line([pt(x0, d + i * 0.3, g + 0.3), pt(x1, d + i * 0.3, g + 0.3)], "#a97f55", 0.7);
  s += box("wht", -17.4, -14.4, d + 0.5, d + 1, g + 0.3, g + 0.75, { tone: "hi" }) + on("#e8b96a", L(y1 + 0.02, x0 + 0.2, x1 - 0.2, 0.08, 0.2, "#e7dcc4"));
  if (XM) s += xsc(1.15, () => str([pt(x0 + 0.2, d, W + 0.25), pt(x0 + 0.2, y0 + 0.2, W + 0.25), pt(x1, y0 + 0.2, W + 0.25)], 8) + swag("y", y1, x0, x1, g + 0.25, 5, 0.3, 4) + santa(-19.35, 19.95, g + 1.6, 26, 21) + santa(-12.55, 21.25, g + 1.3, 27, 21) + str([pt(-11.7, 19.6, 3.4), pt(-10.6, 19.8, 3.1), pt(-9.4, 19.6, 3.6)], 7, 2.2, XC) + str([pt(-11.6, 19.6, 4.3), pt(-10.6, 19.8, 4), pt(-9.7, 19.6, 4.5)], 7, 2.2, XC));
  add("z", x0 - 0.15, x1 + 0.15, y0 - 0.15, y1, 0, 2.2, s);
}));
// a sheet of paper on the front, with a square of pastel dust, a distance and a route written by hand. A running track on the roof
own(79, () => place(1, 0, 0, "papermile", () => {
  const x0 = -31.2, x1 = -21.8, y0 = -9.8, y1 = -1, z1 = 17.6, C = "#e2ab8c", my = (y0 + y1) / 2, w = (x1 - x0 - 1) / 4, F = y1 + 0.25, PAPER = "#fdfcf8", PEN = "#2d3338";
  let s = box(mm(C), x0, x1, y0, y1, 0, z1, { tone: "hi" });
  // ground floor: a glass front, a door on the side
  s += on("#ffe2a2", L(y1, x0 + 0.5, x1 - 0.5, 0.4, 3.5, "#f6dfa6", "#f3f7f9", 1.4)); for (let i = 1; i < 4; i++) s += line([pt(x0 + 0.5 + i * w, y1, 0.4), pt(x0 + 0.5 + i * w, y1, 3.5)], "#f3f7f9", 1.4);
  s += on("#e8c98c", R(x1, y1 - 3, y1 - 0.8, 0, 3, "#dcc08a", "#dbe8ee", 1.4)) + box("wht", x0 - 0.2, x1 + 0.2, y1, y1 + 0.35, 4, 4.4, { tone: "hi" });
  for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const a = y0 + 0.7 + i * 2, z = 5 + j * 2.5; s += on(glim(j * 41 + 7, i * 57 + 300, 55, 0.3), R(x1, a, a + 1.4, z, z + 1.6, "#f4e6d8", "#a8674f", 0.6)); }
  // the sheet. The dust is dense at the bottom and thin at the top: soft bands first, then the grains
  const a = x0 + 0.25, b = x1 - 0.25, u0 = a + 0.65, u1 = b - 0.65, v0 = 8.7, v1 = 16.6, NP = "#8f8c84", day = (t) => mix(PAPER, "#4f94b8", 0.05 + 0.8 * (1 - t) ** 1.6), dim = (t) => mix(NP, "#1f5f94", 0.05 + 0.9 * (1 - t) ** 1.6);
  s += box("wht", a, b, y1, F, 4.9, 17.3, { tone: "hi" }) + on(NP, L(F, a, b, 4.9, 17.3, PAPER, "#b9c3c7", 0.6));
  for (let i = 0; i < 14; i++) s += on(dim((i + 0.5) / 14), L(F, u0, u1, v0 + ((v1 - v0) * i) / 14, v0 + ((v1 - v0) * (i + 1)) / 14 + 0.02, day((i + 0.5) / 14)));
  for (let i = 0; i < 620; i++) { const t = rnd() ** 1.8, q = 0.09 + rnd() * 0.15, x = u0 - 0.12 + rnd() * (u1 - u0 + 0.24 - q), z = v0 - 0.08 + t * (v1 - v0), c = t < 0.4 && chance(0.25) ? "#b9dbe6" : pick(["#2f7da8", "#1f5f8e", "#3f93b8", "#2a6f9f", "#6db3cb"]); s += on(mix(c, "#12284a", 0.25), L(F, x, x + q, z, z + q, c)); }
  // written by hand: the strokes are lines, so no font is needed
  const pen = (x, l) => line(l.map(([p, q]) => pt(u0 + (x + p * 1.5 + q * 0.2) * 0.86, F, 6.2 + q * 1.4)), PEN, 3);
  s += [[0, [[0, 1], [0.55, 0.98], [0.15, 0]]], [0.85, [[0, 0.02], [0.04, 0.02]]], [1.25, [[0.6, 1], [0.12, 0.96], [0.05, 0.55], [0.42, 0.6], [0.52, 0.28], [0.28, 0], [0, 0.1]]], [2.75, [[0, 1], [0, 0]]], [2.75, [[0.4, 0.6], [0.02, 0.28], [0.42, 0]]], [3.6, [[0, 0], [0, 0.56], [0.3, 0.52], [0.3, 0], [0.3, 0.52], [0.62, 0.5], [0.62, 0]]]].map(([x, l]) => pen(x, l)).join("");
  const way = [...Array(49)].map((_, i) => { const t = (i * 6.2832) / 48, r = 1 + 0.17 * Math.sin(4 * t + 0.6); return pt(u1 - 1.25 + 1.05 * r * Math.cos(t), F, 6.8 + 0.95 * r * Math.sin(t)); });
  s += line(way, PEN, 3) + on("#4aa3d8", discL(u1 - 0.12, F, 6.95, 0.28, "#2f7da8"));
  // two clips hold the sheet at the roof
  s += box("wht", x0 - 0.2, x1 + 0.2, y0 - 0.2, y1 + 0.3, z1, z1 + 0.5, { tone: "hi" });
  const Z = z1 + 0.5, cx = (x0 + x1) / 2, oval = (k) => [...Array(48)].map((_, i) => { const t = (i * 6.2832) / 48, f = (v) => Math.sign(v) * Math.abs(v) ** 0.72; return pt(cx + (4.3 - k) * f(Math.cos(t)), my + (4 - k) * f(Math.sin(t)), Z); });
  s += T(Z, x0 + 0.1, x1 - 0.1, y0 + 0.1, y1, "#9dbb7a", "#7f9f64", 0.6) + poly(oval(0), "#cf7a5f", "#fbf3ea", 1.6) + [0.5, 1].map((k) => poly(oval(k), "none", "#f3d9cc", 1.1)).join("") + poly(oval(1.5), "#a9c78a", "#fbf3ea", 1.6) + (XM ? "" : greens(cx - 1.2, cx + 1.2, my - 0.8, my + 0.8, Z, 3, 0.8));
  for (const u of [x0 + 2.1, x1 - 2.1]) s += line([pt(u - 0.4, F, 17.7), pt(u - 0.3, F, 18.9), pt(u + 0.3, F, 18.9), pt(u + 0.4, F, 17.7)], "#8d979d", 2.6) + poly([pt(u - 0.85, F + 0.1, 16.95), pt(u + 0.85, F + 0.1, 16.95), pt(u + 0.6, F + 0.1, 17.95), pt(u - 0.6, F + 0.1, 17.95)], "#3a444b", "#222a30", 0.8);
  if (XM) s += edges(x0, x1, y0, y1, 4.5, z1, 9) + swag("x", x1 + 0.2, y0, y1, Z, 3, 0.8, 5) + swag("y", y1 + 0.35, x0, x1, 4.2, 4, 0.5, 4) + xbow(pt(cx, F + 0.1, 17.6), 3) + [x0 + 0.2, x1 - 0.2].map((x) => cane(pt(x, y1 + 0.1, 0), pt(x, y1 + 0.1, 3.9))).join("") + fir(cx, my, Z, 1.3, 3.2);
  add("m", x0 - 0.2, x1 + 0.2, y0 - 0.2, y1 + 0.35, 0, 19, s);
}));
// ---------- OnBit: the desk device stands on a glass ground floor. The robot and its hats are the ones of the firmware (scene.h in the OnBit repo) ----------
const OB = { x0: -59.7, x1: -51.3, y0: -4.6, y1: 0.2, z0: 3.2, z1: 11.6 }; // the case. It is square, as the real one
// each colour of the screen: by day, and at night
const OBC = { sky: ["#cfe9f3", "#1f2a66"], P: ["#d6edb9", "#c4dda6"], land: ["#5fa777", "#1f4d47"], soil: ["#4a8c61", "#173a39"], hill: ["#a9d3bf", "#3a4688"], c: ["#7ee8ff", "#7ee8ff"], d: ["#2f7f97", "#4c9db5"], a: ["#ffb347", "#ffb347"], k: ["#0b1220", "#05070f"], r: ["#e5484d", "#ff6166"], p: ["#f26b8f", "#ff8fab"], w: ["#ffffff", "#f2f0e6"], q: ["#98a3ad", "#8a93a8"], g: ["#1f9d61", "#4cc98a"], b: ["#2f7fd0", "#6db6ff"], sun: ["#ffb347", "#f2f0e6"] };
const OBOT = ["................", "................", ".......aa.......", ".......dd.......", "..PPPPPPPPPPPPd.", "..PkkkkkkkkkkPd.", "..PkkckkkkckkP..", "..PkkckkkkckkP..", ".dPkkkkkkkkkkP..", ".dPkkkaaaakkkP..", "..PkkkkkkkkkkP..", "..PPPPPPPPPPPP..", "....dd....dd....", "....dd....dd...."];
// a letter is a third of a square. The number: how many rows hang over the head
const OBHAT = {
  xmas: [2, "rrrrrr", "rrrrrrrrrr", "rrrrrrrrrrrrrr", "......rrrrrrrrrrrrrrrrrr....", "......rrrrrrrrrrrrrrrrrrwwww", "......rrrrrrrrrrrrrrrr..wwww", "rrrrrrrrrrrrrrrrrr", "wwwwwwwwwwwwwwwwwwwwwwww", "wwwwwwwwwwwwwwwwwwwwwwww", "wwwwwwwwwwwwwwwwwwwwwwww"],
  ny: [1, "aaaa", "aaaa", "aa", "pppp", "pppp", "aaaaaa", "bbbbbbbb", "bbbbbbbb", "aaaaaaaaaa", "pppppppppppp", "pppppppppppp"],
  cny: [1, "aa", "aaaa", "rrrrrrrrrr", "rrrrrraarrrrrr", "rrrrrraaaarrrrrr", "rrrrrrrraarrrrrrrr", "rrrrrrrrrrrrrrrrrr", "aaaaaaaaaaaaaaaaaaaa", "aaaaaaaaaaaaaaaaaaaa"],
  sk: [2, ".ww.....pp.....ww.....pp.....ww.", "wwww...pppp...wwww...pppp...wwww", "waaw...paap...waaw...paap...waaw", "waawgggpaapgggwaawgggpaapgggwaaw", "wwwwgggppppgggwwwwgggppppgggwwww", ".ww.....pp.....ww.....pp.....ww."],
  hw: [1, "gg", "gggg", "aaaaaaaaaa", "aaaaaaaaaaaaaa", "aaakkaaaaaakkaaa", "aaakkkaaaakkkaaa", "aaaaaaaaaaaaaaaaaa", "aaakakkkkkkkkakaaa", "aaaakkkakkkkaaaa", "aaaaaaaaaaaaaa"],
  loy: [1, "aa", "aa", "ww", "ww", "pp......ww......pp", "pppp..pp..pp..pppp", "ppppppppppppppppppppp.", "pwppppwppppwppppwppp", "gggggggggggggggggggggg", "gggggggggggggggggggg"],
};
// the picture on the screen: 160 x 120 dots. now: 0 day, 1 night, undefined: the day, and lights.js reads the night
function onbitScreen(hat, now) {
  const X = OB.x0 + 0.8, Z = OB.z1 - 0.75, U = 6.8 / 160, F = OB.y1 + 0.02; let s = "";
  const q = (a, b, w, h, c) => { const v = L(F, X + a * U, X + (a + w) * U + 0.02, Z - (b + h) * U - 0.03, Z - b * U, OBC[c][now ?? 0]); s += now === undefined ? on(OBC[c][1], v) : v; };
  const disc = (x, y, r, c) => { for (let j = -r; j < r; j += 2) { const w = Math.round(Math.sqrt(r * r - (j + 1) ** 2) / 2) * 2; q(x - w, y + j, 2 * w, 2, c); } };
  q(0, 0, 160, 120, "sky"); disc(24, 34, 10, "sun");
  for (const [x, y] of [[2, 40], [122, 24]]) { q(x + 6, y, 18, 4, "w"); q(x, y + 4, 32, 4, "w"); }
  for (let x = 0; x < 160; x += 4) { const h = 2 * Math.round(5 + 4 * Math.sin(x / 19 + 0.6)); q(x, 92 - h, 4, h, "hill"); } q(0, 90, 160, 30, "land"); q(0, 113, 160, 4, "soil");
  [6, 15, 143, 153].forEach((x, i) => { q(x, 82 - (i % 2) * 5, 2, 14 + (i % 2) * 5, "g"); q(x - 2, 78 - (i % 2) * 5, 6, 4, i % 2 ? "p" : "r"); });
  for (const [x, c] of [[5, "r"], [18, "q"]]) { q(x, 5, 10, 8, c); q(x + 2, 13, 3, 3, c); q(x + 4, 7, 2, 4, "w"); } // threads that wait
  for (const [x, w, c] of [[0, 52, "P"], [52, 40, "k"], [92, 34, "P"], [126, 8, "r"], [134, 26, "k"]]) q(x, 117, w, 3, c);
  for (const x of [20, 129]) { q(x - 1, 99, 14, 10, "k"); q(x, 100, 12, 8, "P"); q(x + 2, 102, 8, 4, "k"); q(x + 3, 103, 2, 2, "c"); q(x + 7, 103, 2, 2, "c"); q(x + 5, 97, 2, 2, "a"); q(x + 2, 109, 2, 2, "d"); q(x + 8, 109, 2, 2, "d"); } // helpers
  // the robot: a dark edge under all squares first, then the squares
  const C = 7, D = C / 3, B = 108, at = (x) => 80 + (x - 8 + (x <= 2 ? -2 / 3 : x >= 14 ? 2 / 3 : 0)) * C, up = (y) => B - (14 - y) * C, runs = []; q(38, B - 1, 84, 4, "soil");
  OBOT.forEach((r, y) => { if (hat && y < 4) return; for (let x = 0; x < 16; ) { let e = x + 1; while (e < 16 && r[e] === r[x]) e++; if (r[x] !== ".") runs.push([at(x), up(y), at(e) - at(x), C, r[x]]); x = e; } });
  for (const [x, y, w, h] of runs) q(x - D, y - D, w + 2 * D, h + 2 * D, "k"); for (const r of runs) q(...r);
  q(at(2), up(4), at(14) - at(2), D, "w"); q(at(2), up(4), D, 8 * C, "w"); q(at(2), up(12) - D, at(14) - at(2), D, "q"); q(at(14) - D, up(4), D, 8 * C, "q"); for (const x of [5, 10]) q(at(x), up(6), D, D, "w");
  if (hat) { const [over, ...rows] = OBHAT[hat], n = rows.length; for (const edge of [1, 0]) rows.forEach((r, i) => { const y = up(4) + (i - n + over) * D; for (let k = 0; k < r.length; ) { let e = k + 1; while (e < r.length && r[e] === r[k]) e++; if (r[k] !== ".") { const x = 80 + (k - r.length / 2) * D, w = (e - k) * D; edge ? q(x - D, y - D, w + 2 * D, 3 * D, "k") : q(x, y, w, D, r[k]); } k = e; } }); }
  return s;
}
own(80, () => place(1, 0, 0, "onbit", () => {
  const { x0, x1, y0, y1, z0, z1 } = OB, cx = (x0 + x1) / 2, CASE = "#dfe3e2", BACK = "#a9b1b6", ym = -1.9;
  // a part of the case: a square with round corners, seen from the front, with its top and its right side
  const part = (a, b, i, c) => { const r = 0.75, o = []; for (const [x, z, t] of [[x1 - i - r, z0 + i + r, -90], [x1 - i - r, z1 - i - r, 0], [x0 + i + r, z1 - i - r, 90], [x0 + i + r, z0 + i + r, 180]]) for (let k = 0; k <= 5; k++) { const g = ((t + k * 18) * Math.PI) / 180; o.push([x + r * Math.cos(g), z + r * Math.sin(g)]); }
    const f = o.map(([x, z]) => pt(x, b, z)), e = dk(c, 0.5); let s = poly(hullOf([...f, ...o.map(([x, z]) => pt(x, a, z))]), dk(c, 0.3), e, 1.2);
    o.forEach(([x, z], k) => { const [u, v] = o[(k + 1) % o.length], m = Math.hypot(u - x, v - z), nx = (v - z) / m, nz = (x - u) / m; if (nx + nz * 0.88 < 0.02) return; const h = nz > 0 ? mix(dk(c, 0.26), lt(c, 0.4), nz) : dk(c, 0.26 - nz * 0.2); s += poly([pt(x, a, z), pt(u, a, v), pt(u, b, v), pt(x, b, z)], h, h, 0.5); });
    return s + poly(f, c, e, 0.8); };
  // ground floor: glass behind four columns, a door, plants
  const gx = x0 + 0.7, hx = x1 - 0.7, gy = y1 - 0.8, w = (hx - gx) / 5;
  let s = box("wht", x0, x1, y0, y1 + 0.2, 0, 0.2, { tone: "hi" }) + box(mm("#7f8b92"), gx, hx, y0 + 0.5, gy, 0.2, z0 + 0.3) + on("#ffe2a2", L(gy, gx + 0.15, hx - 0.15, 0.4, 2.8, "#f6dfa6", "#eef3f5", 1.4)) + on("#e8c98c", R(hx, y0 + 1, gy - 0.2, 0.4, 2.8, "#dcc08a", "#cfd8dc", 1.2));
  for (let i = 1; i < 5; i++) s += line([pt(gx + i * w, gy, 0.4), pt(gx + i * w, gy, 2.8)], "#eef3f5", 1.4);
  s += on("#fff0c6", L(gy, cx - w / 2, cx + w / 2, 0.2, 2.5, "#fdf1cd", "#4a5a66", 1.6)) + line([pt(cx, gy, 0.2), pt(cx, gy, 2.5)], "#4a5a66", 1.2) + T(0.21, cx - w * 0.6, cx + w * 0.6, gy + 0.1, y1 + 0.1, "#5d6b70");
  for (const x of [x0 + 0.5, x1 - 0.5]) s += cyl("wht", x, y1 - 0.35, 0.2, 0.2, z0 + 0.4, "hi");
  for (const x of [x0 + 0.95, x1 - 2.35]) s += box("steel", x, x + 1.4, y1 - 0.5, y1 - 0.05, 0.2, 0.55, { tone: "hi" }) + greens(x + 0.25, x + 1.15, y1 - 0.28, y1 - 0.28, 0.5, 3, 0.3);
  // the case: the battery part behind, the screen part in front, a seam between them
  s += part(y0, ym - 0.12, 0.05, BACK) + part(ym - 0.12, ym, 0.16, "#59646b") + part(ym, y1, 0, CASE);
  // each floor has a window on the side
  for (let j = 0; j < 3; j++) { const z = z0 + 1 + j * 2.45; s += on(glim(j * 31 + 5, 71, 70, 0.2), R(x1, -1.5, -0.25, z, z + 1.5, "#7f9dab", "#eef1f0", 1.2)) + line([pt(x1, -0.88, z), pt(x1, -0.88, z + 1.5)], "#eef1f0", 1); }
  // the screen, with a dark frame, and three buttons that are bay windows
  s += L(y1 + 0.01, x0 + 0.45, x1 - 0.45, z0 + 1.95, z1 - 0.4, "#1b2229", "#0f151b", 1) + line([pt(x0 + 0.5, y1 + 0.01, z1 - 0.45), pt(x1 - 0.5, y1 + 0.01, z1 - 0.45)], "#56646e", 1) + onbitScreen(XM ? "xmas" : "");
  for (const u of [-2.3, 0, 2.3]) { const a = cx + u - 0.8, b = cx + u + 0.8, f = y1 + 0.45; s += box(mm("#55616a"), a, b, y1, f, z0 + 0.55, z0 + 1.6, { tone: "hi" }) + on("#ffd88c", L(f, a + 0.18, b - 0.18, z0 + 0.75, z0 + 1.36, "#a9c3cc", "#dfe6e8", 1)) + line([pt(cx + u, f, z0 + 0.75), pt(cx + u, f, z0 + 1.36)], "#dfe6e8", 1); }
  // roof: a deck, stairs, two air conditioners, a tank, plants, a rail, and the lamp of the robot
  const r = z1, a = x0 + 0.85, b = x1 - 0.85, px = x0 + 2, py = -3.2;
  s += T(r, a, b, y0 + 0.2, ym - 0.3, "#9dbb7a", "#7f9f64", 0.6) + T(r, a, b, ym + 0.15, y1 - 0.2, "#c79a6b", "#a97f55", 0.6); for (let y = ym + 0.5; y < y1 - 0.25; y += 0.35) s += line([pt(a, y, r), pt(b, y, r)], "#a97f55", 0.6);
  s += greens(a + 0.3, b - 0.3, y0 + 0.6, y0 + 0.6, r, 7, 0.45) + line([pt(px, py, r), pt(px, py, r + 2.4)], "#2f7f97", 4) + on("#ffcf70", poly([...Array(16)].map((_, i) => { const [m, n] = pt(px, py, r + 2.6); return [m + 6 * Math.cos(i * 0.3927), n + 6 * Math.sin(i * 0.3927)]; }), "#ffb347", "#a8691c", 0.8)) + cyl("wht", px, py, 0.28, r, r + 0.25, "hi");
  s += box("wht", cx - 0.9, cx + 0.8, -4, -2.4, r, r + 1.5, { tone: "hi" }) + L(-2.4, cx - 0.5, cx + 0.2, r, r + 1.15, "#7f8b92", "#59646b", 0.8) + cyl("steel", cx + 1.7, -2.9, 0.5, r, r + 1.1, "hi") + frameAc(x0 + 1, -1.3, r) + frameAc(x0 + 2.3, -1.3, r) + box("deck", cx + 0.2, cx + 1.7, -1.3, -0.9, r, r + 0.35);
  const rail = [[a, y1 - 0.2], [b, y1 - 0.2], [b, ym + 0.2]]; s += line([...rail.map(([x, y]) => pt(x, y, r + 0.7)), pt(b, ym + 0.2, r)], "#f4f7f7", 1.6); for (let i = 0; i <= 6; i++) s += line([pt(a + ((b - a) * i) / 6, y1 - 0.2, r), pt(a + ((b - a) * i) / 6, y1 - 0.2, r + 0.7)], "#f4f7f7", 1);
  if (XM) s += str([pt(x0, y1, z0 + 0.7), pt(x0, y1, z1 - 0.7), pt(x0 + 0.7, y1, z1), pt(x1 - 0.7, y1, z1), pt(x1, y1, z1 - 0.7), pt(x1, y1, z0 + 0.7)], 9) + swag("y", y1 + 0.45, x0 + 0.5, x1 - 0.5, z0 + 0.45, 3, 0.35, 4) + [x0 + 0.5, x1 - 0.5].map((x) => cane(pt(x, y1 - 0.1, 0.2), pt(x, y1 - 0.1, z0))).join("") + xbow(pt(cx, y1 + 0.1, z1 + 0.05), 0.95) + fir(cx + 2.6, -1, r, 0.7, 2.2);
  add("o", x0, x1, y0, y1 + 0.5, 0, z1, s);
}));
// ---------- Year in a Box: an open cardboard box, and the card stands up out of it. A red circle marks each goal that is done ----------
const YBOX = { x0: 47.4, x1: 57, y0: -9.4, y1: 0, z1: 8.6 }; // low, because the station hides the front of a tall one
own(81, () => place(1, 0, 0, "year-in-a-box", () => {
  const { x0, x1, y0, y1, z1 } = YBOX, KRAFT = "#d9b180", IN = "#c39a69", BLUE = "#5578ab", RED = "#cf4a41", E = "#8f6d45", cx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  let s = box(mm(KRAFT), x0, x1, y0, y1, 0, z1, { tone: "hi" });
  // the front: glass and a door below, a row of windows above
  s += on("#ffe2a2", L(y1, x0 + 0.6, x1 - 0.6, 0.3, 2.9, "#f6dfa6", "#fbf3e4", 1.4)); for (let i = 1; i < 5; i++) s += line([pt(x0 + 0.6 + i * 1.68, y1, 0.3), pt(x0 + 0.6 + i * 1.68, y1, 2.9)], "#fbf3e4", 1.4);
  for (let i = 0; i < 4; i++) { const a = x0 + 0.8 + i * 2.1; s += on(glim(i * 41 + 7, 67, 60), L(y1, a, a + 1.6, 4.4, 6.4, "#8fb0c6", "#fbf3e4", 1.2)); }
  // the side: windows, and the tape that closed the box
  s += R(x1 + 0.01, my - 0.7, my + 0.7, z1 - 2.2, z1, "#e6d2ae", "#b79a6c", 0.6);
  for (let j = 0; j < 2; j++) for (const [k, a] of [[0, y0 + 0.9], [1, my - 0.9], [2, y1 - 2.7]]) { const z = 1.2 + j * 2.9; s += on(glim(j * 31 + k * 300 + 21, 59, 60, 0.3), R(x1, a, a + 1.8, z, z + 1.7, "#8fa9bd", "#f1e3c8", 1.1)); }
  // two flaps stand up behind, then the garden
  s += poly([pt(x0, y0, z1), pt(x1, y0, z1), pt(x1 - 0.5, y0 - 0.9, z1 + 2.3), pt(x0 + 0.5, y0 - 0.9, z1 + 2.3)], lt(IN, 0.18), E, 0.9) + poly([pt(x0, y0, z1), pt(x0, y1, z1), pt(x0 - 1.1, y1 - 0.5, z1 + 0.9), pt(x0 - 1.1, y0 + 0.5, z1 + 0.9)], IN, E, 0.9);
  s += T(z1, x0 + 0.3, x1 - 0.3, y0 + 0.3, y1 - 0.3, "#9dbb7a", "#7f9f64", 0.6) + greens(x0 + 1, x1 - 1, y0 + 1, y0 + 1, z1, 7, 0.7);
  // the card
  const a = x0 + 1, b = x1 - 1, w = (b - a - 0.7) / 5, h = 1.36, top = z1 + 5 * h + 2.2, n = my + 0.02;
  s += box(mm(BLUE), a, b, my - 0.5, my, z1, top, { tone: "hi" }) + L(n, a, b, z1, top, BLUE, "#e8e6e0", 1.6) + on("#fff6e4", signL(cx, n, z1 + 5 * h + 0.75, "MY YEAR", 0.95, "#fbf7ec", { weight: 700, ls: 0.04 }));
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const u = a + 0.35 + i * w, z = z1 + 0.4 + j * h, done = [1, 4, 7, 12, 15, 18, 21, 23].includes(j * 5 + i); s += on(done ? "" : "#b9d0f2", L(n, u + 0.1, u + w - 0.1, z + 0.1, z + h - 0.1, "#7f9cc6", "#dfe6f0", 1)) + (done ? on("#ff7a6b", discL(u + w / 2, n, z + h / 2, 0.56, RED)) : ""); }
  s += greens(x0 + 1.2, x0 + 2.8, my + 0.9, my + 0.9, z1, 3, 0.55) + greens(x1 - 2.8, x1 - 1.1, y1 - 1.3, y1 - 1.3, z1, 3, 0.5);
  // two flaps hang open in front
  s += poly([pt(x0, y1, z1), pt(x1, y1, z1), pt(x1 - 0.5, y1 + 1.1, z1 - 0.1), pt(x0 + 0.5, y1 + 1.1, z1 - 0.1)], lt(KRAFT, 0.28), E, 0.9) + poly([pt(x1, y0, z1), pt(x1, y1, z1), pt(x1 + 1.1, y1 - 0.5, z1 - 0.1), pt(x1 + 1.1, y0 + 0.5, z1 - 0.1)], lt(KRAFT, 0.12), E, 0.9);
  if (XM) s += str([pt(x0, y1, 0.3), pt(x0, y1, z1), pt(x1, y1, z1), pt(x1, y0, z1)], 9) + str([pt(x1, y1, 0.3), pt(x1, y1, z1)], 9) + str([pt(a, n, z1), pt(a, n, top), pt(b, n, top), pt(b, n, z1)], 9) + xbow(pt(a + 0.3, n, top), 1.6) + swag("x", x1 + 0.1, y0 + 0.4, y1 - 0.4, z1 - 0.9, 2, 0.7, 4) + fir(x0 + 1.8, y1 - 1.8, z1, 0.7, 2.2) + fir(x1 - 1.6, y1 - 2, z1, 0.7, 2.2);
  add("f", x0 - 1.1, x1 + 1.1, y0 - 0.9, y1 + 1.1, 0, z1 + 7.4, s);
}));
