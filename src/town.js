// ---------- the calm town. One family of joined houses; the projects carry the colour ----------
const LAY = process.env.LAY ?? "B", PAL = process.env.PAL ?? "clay", MASS = process.env.MASS === "1";
const C0 = { clay: { mist: "#e6e8da", road: "#939498", pave: "#e0d7c7", wall: ["#efe6d8", "#ead9c5", "#e6d0bd"], roof: "#d6cec0", win: "#8d8f95", lawn: "#bfd5a0", lawnD: "#93b075" },
  sand: { mist: "#e7e5dd", road: "#a3a7a8", pave: "#e4e0d5", wall: ["#f1ece1", "#e9e1d2", "#e2d8c8"], roof: "#c9bda9", win: "#9aa3a4", lawn: "#a9c48b", lawnD: "#93b277" },
  teal: { mist: "#dfe6e4", road: "#a9adae", pave: "#e6e2d7", wall: ["#f3ecdd", "#eee3cf", "#e8dac3"], roof: "#8fadb0", win: "#a39a8c", lawn: "#a9c48b", lawnD: "#93b277" } }[PAL];
const PALE = C0.mist, far = (x, y) => Math.max(0, Math.min(1, (Math.hypot(x - y, (x + y - 10) / 1.25) - 55) / 120)), haze = (x, y) => Math.max(0, Math.min(1, (Math.hypot(x - y, (x + y - 10) / 1.25) - 60) / 215)), fog = (c, x, y, m = 0.62) => mix(c, PALE, haze(x, y) * m);
let WIDE = false; // the first plan was made for a smaller picture. It is drawn again exactly like that, then the ring part adds the rest
const seen0 = (x, y, m = 0) => { const a = x - y, b = x + y; return a > -200 - m && a < 215 + m && b > -300 - m && b < 190 + m; }, seenW = (x, y, m = 0) => { const a = x - y, b = x + y; return a > -286 - m && a < 286 + m && b > -560 - m && b < 392 + m; }, seen = (x, y, m = 0) => (WIDE ? seenW : seen0)(x, y, m);
const BAY = 4, G1 = 3.4, FL = 2.9, SH = []; let runAt = 0; const ROOF = ["#d6cec0", "#a9c08c", "#d6cec0", "#cda58e", "#a9c08c", "#d6cec0", "#b3c697"], UW = ["#f0e8d9", "#e5e6dc", "#ecdacb", "#e1e3e1"], ROWS = [2, 3, 2, 2, 3, 3, 2], AW = XM ? ["#cf4138", "#2f7a4c", "#cf4138"] : ["#c9705c", "#5f9684", "#d6a552"];
const face = (f, at, a, b, z0, z1, c, s, w) => f === "y" ? L(at, a, b, z0, z1, c, s, w) : R(at, a, b, z0, z1, dk(c, 0.17), s === undefined ? s : dk(s, 0.17), w);
// a row of joined shophouses. f: the side the fronts look to. at: the front line. from: where the row starts. n: bays
function terr(f, at, from, n, fl, o = {}) {
  if (n < 1) return; const d = o.d ?? 10, BAY = o.bay ?? 4, len = n * BAY, [x0, x1, y0, y1] = f === "y" ? [from, from + len, at - d, at] : [at - d, at, from, from + len], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; if (!seen(cx, cy, 30)) return; if (o.lod > 1 && !MASS) return units(f, at, from, n, o); if (!MASS) return plain(f, at, from, n, fl, o);
  const F = far(cx, cy), lod = MASS ? 0 : o.lod ?? 1, q1 = Math.min(0.72, 0.12 + F * 0.9), g = (c) => fog(c, cx, cy), top = G1 + fl * FL, k = runAt++, wall = g(o.wall ?? C0.wall[k % 3]), roof = g(o.roof ?? ROOF[k % 7]), win = g(C0.win);
  let s = L(y1, x0, x1, 0, top, wall, wall, 0.4) + R(x1, y0, y1, 0, top, dk(wall, 0.17), dk(wall, 0.17), 0.4) + T(top, x0, x1, y0, y1, lt(wall, 0.35), dk(wall, 0.2), 0.5) + T(top, x0 + 0.45, x1 - 0.45, y0 + 0.45, y1 - 0.45, roof);
  for (let i = 5; i < n - 1; i += 5) s += f === "y" ? T(top, from + i * BAY - 0.2, from + i * BAY + 0.2, y0, y1, lt(wall, 0.35)) : T(top, x0, x1, from + i * BAY - 0.2, from + i * BAY + 0.2, lt(wall, 0.35)); // fire wall every 5 bays
  if (lod > 0) for (let i = 0; i < n; i++) { const u = from + i * BAY, e = (c) => mix(c, wall, lod > 1 ? 0 : q1);
    s += face(f, at, u + 0.4, u + BAY - 0.4, 0, G1 - 0.95, e(g(lod > 1 || (i * 7 + k) % 4 === 0 ? "#f3dfae" : "#9b9793")));
    for (let j = 0; j < fl; j++) s += lod > 1 ? front(f, at, u, G1 + j * FL, o.sty ?? 0, g) : face(f, at, u + 0.8, u + BAY - 0.8, G1 + j * FL + 0.55, G1 + j * FL + 2.1, e(XM && F < 0.5 && (i * 5 + j * 3 + k) % 3 === 0 ? "#ffdf98" : win));
    if (i && F < 0.45) s += face(f, at, u - 0.12, u + 0.12, 0, top, mix(dk(wall, 0.12), wall, F * 2)); }
  if (lod === 1 && F < 0.4) s += face(f, at, from + 0.2, from + len - 0.2, G1 - 0.95, G1 - 0.55, mix(g(AW[k % 3]), wall, 0.25 + F * 1.8));
  if (lod > 1) { const c = g(o.awn ?? "#c9705c"), A = from + 0.2, B = from + len - 0.2, z = G1 - 0.75; s += f === "y" ? poly([pt(A, at, z), pt(B, at, z), pt(B, at + 1.3, z - 0.4), pt(A, at + 1.3, z - 0.4)], c) + poly([pt(A, at + 1.3, z - 0.4), pt(B, at + 1.3, z - 0.4), pt(B, at + 1.3, z - 0.65), pt(A, at + 1.3, z - 0.65)], dk(c, 0.2)) : poly([pt(at, A, z), pt(at, B, z), pt(at + 1.3, B, z - 0.4), pt(at + 1.3, A, z - 0.4)], dk(c, 0.1)) + poly([pt(at + 1.3, A, z - 0.4), pt(at + 1.3, B, z - 0.4), pt(at + 1.3, B, z - 0.65), pt(at + 1.3, A, z - 0.65)], dk(c, 0.3)); }
  if (!MASS && F < 0.3) for (let i = 2; i < n; i += 5) { const u = from + i * BAY; s += f === "y" ? box(mm(wall), u, u + 3, y0 + 1.2, y0 + 4, top, top + 1.7, { tone: "hi", crease: "none" }) : box(mm(wall), x0 + 1.2, x0 + 4, u, u + 3, top, top + 1.7, { tone: "hi", crease: "none" }); }
  if (XM) s += rowX(f, at, x0, x1, y0, y1, top, F, n);
  SH.push([x0, x1, y0, y1, top]); add("row", x0, f === "x" && lod > 1 ? x1 + 1.35 : x1, y0, f === "y" && lod > 1 ? y1 + 1.35 : y1, 0, top + 1.8, s);
}
// shophouses next to the projects: narrow houses, each its own height and tint, one awning, one extra on the roof
function units(f, at, from, n, o) { const d = o.d ?? 10, len = n * BAY, [x0, x1, y0, y1] = f === "y" ? [from, from + len, at - d, at] : [at - d, at, from, from + len], g = (c) => fog(c, (x0 + x1) / 2, (y0 + y1) / 2), k0 = runAt++; let s = "", mx = 0;
  for (let i = 0; i < n; i++) { const q = k0 * 3 + i, u = from + i * BAY, v = u + BAY, fl = ROWS[q % 7], top = G1 + fl * FL + [0, 0.5, 0.2, 0.7][q % 4], [a, b, c, e] = f === "y" ? [u, v, y0, y1] : [x0, x1, u, v], w = g(UW[(q * 3) % 4]); mx = Math.max(mx, top);
    s += L(e, a, b, 0, top, w, w, 0.4) + R(b, c, e, 0, top, dk(w, 0.2), dk(w, 0.2), 0.4) + T(top, a, b, c, e, lt(w, 0.4), dk(w, 0.25), 0.5) + T(top, a + 0.35, b - 0.35, c + 0.35, e - 0.35, g(q % 5 === 2 ? "#cda58e" : q % 5 === 4 ? "#a9c08c" : "#d6cec0"));
    s += on(q % 3 ? "#ffe2a2" : "#dfeaff", face(f, at, u + 0.35, v - 0.35, 0, G1 - 0.9, g(q % 3 ? "#f6dfa6" : "#a7b3b5"))); for (let j = 0; j < fl; j++) s += front(f, at, u, G1 + j * FL, o.sty ?? 0, g);
    if (XM) { for (let j = 0; j < fl; j++) s += gar([on2(f, at)(u + 0.45, G1 + j * FL + 0.22, 0.1), on2(f, at)(v - 0.45, G1 + j * FL + 0.22, 0.1)], 3.4, 7, 1.8); if (q % 5 === 1) { const w = 0.7, U = u + BAY / 2, zb = G1 + (top - G1) * 0.52, B = on2(f, at), F1 = (p, r, h, t) => poly([B(p, h, 0.1), B(r, h, 0.1), B(r, t, 0.1), B(p, t, 0.1)], f === "y" ? XR : XR2); s += F1(U - w / 2, U + w / 2, G1 - 0.4, top) + F1(u, v, zb - w / 2, zb + w / 2) + xbow(B(U, zb, 0.2), 1.7); } else s += swag(f, at, u + 0.1, v - 0.1, top - 0.25, 1, 0.8, 3.8) + (q % 2 ? wreath(f, at, u + BAY / 2, G1 + FL - 0.1, 0.55) : ""); s += str([pt(a, e, top), pt(b, e, top), pt(b, c, top)], 8) + str([on2(f, at)(v, G1, 0.05), on2(f, at)(v, top, 0.05)], 8) + (q % 4 === 0 ? fir((a + b) / 2, (c + e) / 2, top, 0.9, 2.8) : ""); }
    const z = G1 - 0.6, A = u + 0.15, Z = v - 0.15, cc = mix(g(AW[o.ac ?? k0 % 3]), w, 0.15), P3 = f === "y" ? (p, r, h) => pt(p, at + r, h) : (p, r, h) => pt(at + r, p, h), t = f === "y" ? 0 : 0.12; s += poly([P3(A, 0, z), P3(Z, 0, z), P3(Z, 1.3, z - 0.45), P3(A, 1.3, z - 0.45)], dk(cc, t)) + poly([P3(A, 1.3, z - 0.45), P3(Z, 1.3, z - 0.45), P3(Z, 1.3, z - 0.7), P3(A, 1.3, z - 0.7)], dk(cc, t + 0.18));
    if (q % 2) { const c = NEON[(k0 + i) % 6], day = g(mix(c, "#b9a996", 0.4)), B = (p, r, z0, z1, col) => (f === "y" ? R(v - 0.3, at + p, at + r, z0, z1, col) : L(v - 0.3, at + p, at + r, z0, z1, col)), t = G1 + 0.3; s += on(c, B(0.1, 1.15, t, t + 3.6, day)); for (let j = 0; j < 4; j++) s += on("#fff6e4", B(0.38, 0.88, t + 0.3 + j * 0.82, t + 0.82 + j * 0.82, lt(day, 0.6))); } // a sign that shines at night
    if (i % 8 === 1 || i % 8 === 6) s += box(mm(mix(w, "#d6cec0", 0.4)), a + 1, b - 1, c + 1, c + 3, top, top + 1.4, { tone: "hi", crease: "none" }); else if (i % 8 === 3) s += cyl("steel", (a + b) / 2, c + 2, 0.6, top, top + 1.2, "hi"); }
  SH.push([x0, x1, y0, y1, mx]); add("row", x0, f === "x" ? x1 + 1.35 : x1, y0, f === "y" ? y1 + 1.35 : y1, 0, mx + 1.8, s); }
// a band of glass is many rooms. By day they look the same, at night some are lit
const rooms = (y, a, b, z, h, c, x, p, q, F = far(x, y)) => { let s = ""; for (const [u, v, side] of [[a, b, 0], [p, q, 1]]) { const n = Math.round((v - u) / 1.6), w = (v - u) / n; for (let i = 0; i < n; i++) { const o = glim(u * 11 + i * 19 + side * 400, y * 3 + z * 13, 52, F + side * 0.2); if (o) s += on(o, side ? R(x, u + i * w, u + (i + 1) * w - 0.2, z, z + h, dk(c, 0.17)) : L(y, u + i * w, u + (i + 1) * w - 0.2, z, z + h, c)); } } return s; };
// slim flats: pale, only bands, never taller than 2/3 of the office, never in front of a project
function condo(x0, x1, y0, y1, list) { own2(x0, x1, y0, y1); const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, V = (c) => mix(fog(c, mx, my), PALE, 0.12);
  for (const [a, c, w, d, h, tint] of list) { const X = x0 + a, Y = y0 + c, m = V(["#ece8df", "#d8dfe0", "#eadfd2"][tint]), gl = mix(m, V("#8fa6b0"), 0.24); let s = box(mm(m), X, X + w, Y, Y + d, 0, h, { tone: "hi", crease: "none" }); for (let z = 3; z < h - 1.5; z += 2.7) s += L(Y + d, X + 0.6, X + w - 0.6, z, z + 1.5, gl) + R(X + w, Y + 0.6, Y + d - 0.6, z, z + 1.5, dk(gl, 0.17)) + rooms(Y + d, X + 0.6, X + w - 0.6, z, 1.5, gl, X + w, Y + 0.6, Y + d - 0.6); s += lawnT(h, X, X + w, Y, Y + d) + box(mm(m), X + 1.5, X + w - 4, Y + 1.5, Y + d - 3, h, h + 1.6, { tone: "hi", crease: "none" }); if (XM) s += edges(X, X + w, Y, Y + d, 0, h, 11) + lightTree("y", Y + d, X + w / 2, h * 0.36, w * 0.62, h * 0.5) + xbow(pt(X + w, Y + d, h), 2.2) + swag("y", Y + d, X, X + w, h, 3, 1, 4.4, false) + swag("x", X + w, Y, Y + d, h, 3, 1, 4.4, false); SH.push([X, X + w, Y, Y + d, h * 0.6]); add("condo", X, X + w, Y, Y + d, 0, h + 1.6, s); } }
// upper fronts for the few rows next to the projects: one idea per run of houses
function front(f, at, u, z, sty, g) {
  const gl = XM && Math.round(u * 3 + z * 7) % 3 ? "#ffe09a" : g("#a3b7bd"), fr = g("#fbf7ec"), F = frame(f, u, at), c = (k) => f === "y" ? k : dk(k, 0.17), o = (n) => glim(u * 13 + n * 70 + (f === "y" ? 0 : 900), at * 7 + z * 11, 66);
  if (sty === 0) { let s = ""; for (const a of [0.55, 2.15]) { const q = [F.B(a, 0, z + 0.3), F.B(a + 1.3, 0, z + 0.3)]; for (let t = 0; t <= 8; t++) q.push(F.B(a + 0.65 + 0.65 * Math.cos((t * Math.PI) / 8), 0, z + 1.75 + 0.65 * Math.sin((t * Math.PI) / 8))); s += on(o(a), poly(q, c(gl), c(fr), 1.4)); } return s; }
  if (sty === 1) return on(o(0), face(f, at, u + 0.5, u + BAY - 0.5, z + 0.4, z + 2.4, gl, fr, 1.6)) + F.ln(BAY / 2, z + 0.4, BAY / 2, z + 2.4, c(fr), 1.4);
  return face(f, at, u + 0.35, u + BAY - 0.35, z + 0.2, z + 0.95, fr) + on(o(0), face(f, at, u + 0.8, u + BAY - 0.8, z + 0.95, z + 2.4, gl));
}
// trees: two shapes, two greens, no outline. A grove is one soft mass
const TG = ["#7f9f63", "#94b374"], TG2 = ["#6f9160", "#86a874"];
function tr(x, y, r = 2, h = 4.4, G = TG) { if (!seenW(x, y, 8)) return; const [a, b] = G.map((c) => fog(c, x, y, 0.45)), q = pt(x, y, 0), t = pt(x, y, h - r * 0.6); add("tree", x - 0.6, x + 0.6, y - 0.6, y + 0.6, 0, h + r, (far(x, y) < 0.5 ? line([q, t], fog("#8a7560", x, y), 2.6) : "") + ball(x, y, h, r, a) + ball(x - r * 0.24, y + r * 0.02, h + r * 0.3, r * 0.62, b)); }
function wood2(x0, x1, y0, y1, step = 4.4, r = 3) { let p = []; for (let x = x0 + r * 0.7; x <= x1 - r * 0.5; x += step) for (let y = y0 + r * 0.7; y <= y1 - r * 0.5; y += step) p.push([x + (rnd() - 0.5) * 1.6, y + (rnd() - 0.5) * 1.6, r * (0.85 + rnd() * 0.35)]); if (!p.length || !seen((x0 + x1) / 2, (y0 + y1) / 2, 40)) return; p.sort((a, b) => a[0] + a[1] - b[0] - b[1]); add("grove", x0, x1, y0, y1, 0, r * 2.4, ((c) => p.map(([x, y, q]) => ball(x + 0.5, y + 0.5, q * 0.8, q, dk(c[0], 0.14))).join("") + p.map(([x, y, q]) => ball(x, y, q * 1.25, q * 0.97, c[0])).join("") + p.filter((_, i) => i % 3 !== 1).map(([x, y, q]) => ball(x - q * 0.25, y, q * 1.65, q * 0.5, c[1])).join(""))(TG2.map((c) => fog(c, (x0 + x1) / 2, (y0 + y1) / 2, 0.45)))); }

// street tree with a wide flat crown, after the rain trees of Singapore. In a line the crowns touch
const RAINS = [];
function rain(x, y, r = 2.7, h = 5.4) { if (!seenW(x, y, 8)) return; RAINS.push([x, y, r, h]); const [a, b] = TG2.map((c) => fog(c, x, y, 0.45)), q = pt(x, y, 0), t = pt(x, y, h - 1); add("tree", x - 0.6, x + 0.6, y - 0.6, y + 0.6, 0, h + r, (far(x, y) < 0.6 ? line([q, t], fog("#8a7560", x, y), 3) : "") + [[r * 0.5, -r * 0.5, 0.66], [-r * 0.5, r * 0.5, 0.66], [0, 0, 0.82]].map(([u, v, k]) => ball(x + u, y + v, h, r * k, a)).join("") + ball(x - r * 0.3, y + r * 0.1, h + r * 0.34, r * 0.5, b)); }
const ave = (f, at, a, b, step = 5.2, r, h) => { for (let u = a; u <= b; u += step) f === "y" ? rain(u, at, r, h) : rain(at, u, r, h); };
const VERGE = [], verge = (x0, x1, y0, y1) => VERGE.push([x0, x1, y0, y1]);
// a park: trees as one mass at the back and one side, open lawn in the middle, a few trees in front
function garden(x0, x1, y0, y1) { park(x0, x1, y0, y1); wood2(x0 + 2, x1 - 2, y0 + 1.5, y0 + 10, 4, 2.8); wood2(x0 + 2, x0 + 11, y0 + 11, y1 - 3, 4, 2.6); for (const [u, v, r] of [[0.62, 0.86, 2.6], [0.75, 0.9, 2.2], [0.93, 0.62, 2.5], [0.92, 0.8, 2.1]]) rain(x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, r); }
// the river: one wide bend in front of the park. Water lies below the street
const WZ = -1.8, bankA = (x) => 59 + 1.3 * Math.sin(x / 17), bankB = (x) => 79.5 + 1.6 * Math.sin(x / 23 + 1), BRIDGES = [[-228, -217], [-120, -109], [-71, -60], [2, 14], [62, 73], [111, 122], [229, 240]];
const onBridge = (x, m = 0) => BRIDGES.some(([a, b]) => x > a - m && x < b + m);
function boat(x, y, len, c, roof, low = 1) { const w = len * 0.24, z = WZ, h = 1.1 * low, H3 = 1.3 * low, H = (a, b, u) => pt(x + a, y + b, z + u), up = [[0, 0.15 * w], [len * 0.78, 0], [len, w / 2], [len * 0.78, w], [0, 0.85 * w]], g = (k) => fog(k, x, y);
  let s = poly(up.map(([a, b]) => H(a - 0.3, b + 0.5, 0)), "#3f6466", "none", 0, ' opacity=".35"') + poly([H(0, 0.85 * w, 0), H(len * 0.76, w * 0.95, 0), H(len * 0.78, w, h), H(0, 0.85 * w, h)], g(c)) + poly([H(len * 0.76, w * 0.95, 0), H(len * 0.93, w / 2, 0), H(len, w / 2, h + 0.4 * low), H(len * 0.78, w, h)], g(dk(c, 0.18))) + poly(up.map(([a, b]) => H(a, b, a === len ? h + 0.4 * low : h)), g(lt(c, 0.45)), g(dk(c, 0.2)), 0.6);
  const a = x + len * 0.12, b = x + len * 0.66, p = y + 0.2 * w, q = y + 0.8 * w; s += L(q, a, b, z + h, z + h + H3, g("#6d8b92")) + R(b, p, q, z + h, z + h + H3, g("#55727a")) + box(mm(g(roof)), a - 0.3, b + 0.3, p - 0.2, q + 0.2, z + h + H3, z + h + H3 + 0.4 * low, { tone: "hi", crease: "none" }); if (XM) s += swag("y", q + 0.2, a - 0.3, b + 0.3, z + h + H3 + 0.3 * low, 4, 0.4, 3, false); add("boat", x, x + len, y, y + w, z, z + h + 1.8, s); }
// ---------- plan ----------
const FLAT = [], PADS = [], LAWN = [], RD = 11, own2 = (x0, x1, y0, y1) => PADS.push([x0, x1, y0, y1]);
const HT = [1, 1, 2, 1, 1, 2, 1], h2 = (i) => HT[((i % 7) + 7) % 7];
// a block: rows on its edges, street trees on the open ends, green inside
function blk(x0, x1, y0, y1, i, o = {}) { own2(x0, x1, y0, y1); if (!seen((x0 + x1) / 2, (y0 + y1) / 2, 40)) return; const m = 1.6, W0 = x1 - x0 - 2 * m, n = Math.floor((W0 - 3.6) / BAY), a = x0 + m, dep = y1 - y0, w = C0.wall[((i % 3) + 3) % 3];
  verge(a + n * BAY + 1, x1, y0, y1); ave("x", (a + n * BAY + x1) / 2 + 0.6, y0 + 3, y1 - 2.5, 5, 2.4); if (!o.lod) { verge(x0, x1, y1 + 0.4, y1 + 3.2); ave("y", y1 + 1.8, x0 + 2.5, x1 - 5, 5.6, 2.3, 4.8); }
  const d = 9.4, inn = dep - 2 * m - 2 * d - (o.lod ? 1.8 : 0), back = { ...o, lod: o.lod ? 1 : undefined }; runs(y1 - (o.lod ? 3.4 : m), a, n, i, { d, wall: w, ...o }); runs(y0 + m + d, a, n, i + 3, { d, wall: w, ...back });
  if (inn > 9) { const k = Math.round(inn / BAY); terr("x", a + n * BAY, y0 + m + d, k, 1, { d, wall: w, bay: inn / k, ...back }); wood2(a, a + n * BAY - d - 1, y0 + m + d + 0.6, y0 + m + d + inn - 0.6, 3.9, 2.2); } }
// one row is 2 or 3 runs of the same house. Only the height steps, by one floor
function runs(at, a, n, i, o) { const q = ((i % 5) + 5) % 5, cut = n < 8 ? [n] : n < 10 ? [[5, n - 5], [n], [4, n - 4], [n - 5, 5], [n]][q] : [[5, n - 5], [n - 5, 5], [n], [4, 5, n - 9], [5, n - 5]][q]; let u = a; cut.forEach((c, j) => { terr("y", at, u, c, cut.length === 1 ? 1 + (q % 2) : 1 + ((q + j) % 2), o); u += c * BAY; }); }
const lawnT = (z, x0, x1, y0, y1) => T(z, x0 + 0.5, x1 - 0.5, y0 + 0.5, y1 - 0.5, fog(C0.lawnD, (x0 + x1) / 2, (y0 + y1) / 2));
function bands(x0, x1, y0, y1, z0, z1, w) { let s = box(mm(w), x0, x1, y0, y1, z0, z1, { tone: "hi", crease: "none" }); const g = mix(fog("#7c9dab", (x0 + x1) / 2, (y0 + y1) / 2), w, 0.25); for (let z = z0 + 0.7; z < z1 - 1; z += 3) s += L(y1, x0 + 0.5, x1 - 0.5, z, z + 1.7, g) + R(x1, y0 + 0.5, y1 - 0.5, z, z + 1.7, dk(g, 0.2)) + rooms(y1, x0 + 0.5, x1 - 0.5, z, 1.7, g, x1, y0 + 0.5, y1 - 0.5); if (XM) s += swag("y", y1, x0, x1, z1, 4, 0.8, 4) + swag("x", x1, y0, y1, z1, 4, 0.8, 4) + str([pt(x1, y1, z0), pt(x1, y1, z1)], 9); return s; }
function steps(x0, x1, y0, y1) { // a low garden building on half of the block, trees on the other half
  park(x0, x1, y0, y1); const w = fog("#f1ebdf", (x0 + x1) / 2, (y0 + y1) / 2), a = x0 + 3, b = a + 21, c = y0 + 4, d = Math.min(y1 - 4, c + 22); let s = bands(a, b, c, d, 0, 4.2, w) + lawnT(4.2, a, b, c, d) + bands(a, b - 7, c, d - 6, 4.2, 8.4, w) + lawnT(8.4, a, b - 7, c, d - 6); SH.push([a, b, c, d, 5]); add("steps", a, b, c, d, 0, 8.6, s); wood2(b + 4, x1 - 2, y0 + 2, y1 - 2, 3.7, 2.4); }
function drum(cx, cy, r, x0, x1, y0, y1) { park(x0, x1, y0, y1); const w = fog("#f1ebdf", cx, cy), g = mix(fog("#7c9dab", cx, cy), w, 0.35), m = mm(w), q = mm(g); let s = ""; for (let i = 0; i < 3; i++) s += cyl(m, cx, cy, r, i * 3, i * 3 + 1.3) + cyl(q, cx, cy, r - 0.4, i * 3 + 1.3, i * 3 + 3); s += cyl(m, cx, cy, r, 9, 9.7) + cyl(mm(fog(C0.lawnD, cx, cy)), cx, cy, r - 1, 9.7, 9.8); if (XM) { for (const z of [1.3, 4.3, 7.3, 9.7]) s += gar(arc(cx, cy, r, z, -45, 135, 30), 4, 11, 2); s += xbow(arc(cx, cy, r, 8.6, 45, 45, 1)[0], 3.4) + fir(cx, cy, 9.8, 2.2, 6); } SH.push([cx - r * 0.7, cx + r * 0.7, cy - r * 0.7, cy + r * 0.7, 6]); add("drum", cx - r, cx + r, cy - r, cy + r, 0, 9.9, s); wood2(cx + r + 4, x1 - 2, y0 + 2, y1 - 2, 3.7, 2.4); }
const park = (x0, x1, y0, y1) => LAWN.push([x0, x1, y0, y1]);
const PK = LAY === "A" ? [-60, 2, 17, 43] : [-60, 2, 17, 58]; // the one big void
park(...PK);
const XRT = [[14, 62], [73, 111], [122, 170], [181, 229]], XL = [[-60, 2], [-109, -71], [-168, -120], [-217, -179]], YB = [[-31, 2], [-76, -42], [-121, -87], [-166, -132], [-211, -177]], YF = [[17, 43], [54, 84], [95, 127], [138, 170]];
const quiet = (x, y) => LAY === "C" && Math.hypot(x - y, (x + y + 10) / 1.25) > 128;
const LISTS = () => [items, SH, RAINS, VERGE, LAWN, PADS], REDO = [];
function cell(x0, x1, y0, y1, i, j) {
  if (!inLong((x0 + x1) / 2, (y0 + y1) / 2)) return cell0(x0, x1, y0, y1, i, j);
  const all = [...LISTS(), FLAT, LOW], n = all.map((l) => l.length); cell0(x0, x1, y0, y1, i, j); all.forEach((l, q) => (l.length = n[q])); // the park takes this place. The random numbers stay the same
}
function cell0(x0, x1, y0, y1, i, j) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, near = (x0 === -60 || x0 === 14) && (y1 === 2 || y1 === 43); if (near) return own2(x0, x1, y0, y1);
  if (y0 === 54) return; // the river
  if (quiet(cx, cy)) return (i + j) % 4 === 1 ? park(x0, x1, y0, y1) : own2(x0, x1, y0, y1);
  if (LAY === "A") { own2(x0, x1, y0, y1); const n = Math.floor((x1 - x0 - 3) / BAY), a = x0 + (x1 - x0 - n * BAY) / 2; terr("y", y1 - 1.6, a, n, h2(i * 3 + j)); terr("y", y0 + 11, a, n, h2(i * 3 + j + 2)); return; }
  if (["-109,17", "14,-76", "122,54", "-168,-31"].includes(x0 + "," + y0)) return garden(x0, x1, y0, y1);
  if ((i === 2 && j === 3) || (i === 6 && j === 6) || (i === 5 && j === 2)) { park(x0, x1, y0, y1); return wood2(x0 + 2, x1 - 2, y0 + 2, y1 - 2, 4.6, 3.2); }
  const mod = x0 + "," + y0; if (mod === "122,-76") return drum(136, -59, 9.5, x0, x1, y0, y1); if (["73,17", "-109,-76"].includes(mod)) return steps(x0, x1, y0, y1);
  const flats = { "122,-31": [[3, 6, 10, 11, 21, 0], [31, 6, 14, 10, 13, 2]], "181,-31": [[4, 6, 18, 10, 16, 1]], "-60,-121": [[36, 6, 10, 11, 20, 1]], "14,-121": [[4, 6, 18, 10, 14, 0]], "-168,-76": [[4, 6, 10, 11, 19, 0], [32, 6, 13, 10, 13, 1]] }[mod];
  if (flats) { condo(x0, x1, y0, y1, flats.map(([a, , ...q]) => [a, 3, ...q])); const n = Math.floor((x1 - x0 - 3.2) / BAY), q = flats[0], one = flats.length < 2, l = one && q[0] > 20 ? x0 + 2 : x0 + q[0] + q[2] + 2, e = one ? (q[0] > 20 ? x0 + q[0] - 2 : x1 - 2) : x0 + flats[1][0] - 2; wood2(l, e, y0 + 2, y0 + 17, 3.7, 2.3); return runs(y1 - 1.6, x0 + (x1 - x0 - n * BAY) / 2, n, i + j, { d: 9 }); }
  const shop = { "73,-31": 1, "-109,-31": 2, "14,54": 1, "73,17": 0, "122,17": 1, "-60,95": 1, "14,95": 2 }[x0 + "," + y0]; (shop === undefined ? block : blk)(x0, x1, y0, y1, i * 2 + j, shop === undefined ? {} : { lod: 2, sty: shop, awn: AW[(i + j) % 3] });
}
// a block on the old edge was cut. It is drawn once so the random numbers stay the same, thrown away, and drawn whole in the ring part
[...XL, ...XRT].forEach(([x0, x1], i) => [...YB, ...YF].forEach(([y0, y1], j) => { const n = LISTS().map((l) => l.length); cell(x0, x1, y0, y1, i, j); if (![[x0, y0], [x1, y0], [x0, y1], [x1, y1]].every(([x, y]) => seen0(x, y))) { LISTS().forEach((l, q) => (l.length = n[q])); REDO.push([x0, x1, y0, y1, i, j]); } }));
own(78, longPark);
// blocks of the projects: a clear plate, and one row of good shophouses as the quiet neighbour
terr("y", -21, -58, 7, 2, { d: 9, lod: 2, sty: 1 });
runAt++; /* Year in a Box took the place of this row. The next rows keep their look */ terr("y", -18.6, 27, 8, 1, { d: 9.6, lod: 2, sty: 2 });
// trees: two even rows on the main road, but none in front of a project or the station
for (let x = -196; x < 200; x += 7) { if ((x > 0 && x < 27) || (x > -61 && x < -19) || (x > -18 && x < -7) || (x > 32 && x < 50) || (x > 50 && x < 98)) continue; rain(x, 2.4, 2.2, 4.6); if (x < -61) rain(x, 17, 2.3, 4.8); }
for (let x = 100; x < 200; x += 6) rain(x, 17, 2.3, 4.8);
wood2(-59, -50, 18, 33, 4, 2.7); wood2(-49, -42, 18, 21.6, 4, 2.4); wood2(-58.6, -48, 50.4, 57, 3.8, 2.5);
// the park: open lawn, trees in three loose groups and one line on the far side
for (const [x, y, q] of [[-26, 54.6, 2.5], [-20.6, 55, 2.8], [-15, 54, 2.4], [-3.4, 47, 2.4], [-1.6, 52, 2.4], [-6, 54.4, 2.8], [-10.6, 55.4, 2.3], [-22.6, 19.4, 2.1]]) rain(x, y, q);
for (let x = 19; x < 60; x += 6.4) rain(x, 56, 2.2, 4.6); for (let x = 77; x < 108; x += 6) rain(x, 56, 2.4, 5); for (let x = 127; x < 170; x += 6) rain(x, 56, 2.4, 5);
for (let x = -168; x < -73; x += 6) if (!onBridge(x, 3)) { rain(x, 55.6, 2.4, 5); rain(x, 82.4, 2.3, 4.8); } for (const x of [-55, -49.6, -30, 40, 45.6, 80, 86, 92, 130, 136]) rain(x, 82.6, 2.2, 4.6);
for (const [a, b] of BRIDGES) for (const x of [a, b - 0.5]) { const f = fog("#f1ebdf", x, 69); add("rail", x, x + 0.5, 57, 82, 0, 0.9, box(mm(f), x, x + 0.5, 57, 82, 0, 0.9, { tone: "hi", crease: "none" })); }
if (XM) { hut(28, 28.6, "#2f7a4c"); hut(33.4, 28.6, "#c8423a"); hut(-3.9, 29.6, "#c8423a"); hut(-3.9, 34.2, "#2f7a4c"); hut(-3.9, 38.8, "#c8423a"); }
boat(-24, 73.6, 13, "#f2efe7", "#d9705c"); boat(-92, 72.6, 12, "#f2efe7", "#7fb0a4"); boat(90, 73, 13, "#f2efe7", "#d9705c"); // moored. The others sail, see lanes.js
