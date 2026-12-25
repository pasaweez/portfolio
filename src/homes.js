// ---------- the plain houses around the projects. Six roofs, five kinds of windows and seven walls, so two neighbours rarely look the same ----------
const HW = ["#f0e4d3", "#ecd3c2", "#dfe4d6", "#e2e6e8", "#f1e2b9", "#e6d5cf", "#f3eee4"], TILE = ["#c98d73", "#b9795f", "#8fa3a0", "#a9b48d", "#9aa0b4", "#c4987a"], FLATR = ["#d6cec0", "#a9c08c", "#cda58e", "#c9d0cf", "#b3c697"];
const NEON = ["#ff4f8b", "#38dcff", "#7dff9f", "#ffb03a", "#ff5a4c", "#b58cff"]; // shop signs
const LOW = []; // houses that cast a shadow, but get no festival garland
// a roof with two slopes. axis: the way the ridge runs. hip: how far the ends lean in
function pitched(axis, x0, x1, y0, y1, z, h, c, wall, hip = 0, rows = 3, v = 0.5) { // v: how far it reaches past the end walls
  const o = 0.5, A = axis === "x" ? pt : (p, q, w) => pt(q, p, w), [a, b, p, q] = axis === "x" ? [x0 - v, x1 + v, y0 - o, y1 + o] : [y0 - v, y1 + v, x0 - o, x1 + o], m = (p + q) / 2, r0 = A(a + hip, m, z + h), r1 = A(b - hip, m, z + h), lit = axis === "x" ? c : dk(c, 0.18), end = axis === "x" ? dk(c, 0.18) : c, e = dk(c, 0.3);
  let s = poly([A(a, p, z), A(b, p, z), r1, r0], axis === "x" ? dk(c, 0.12) : lt(c, 0.12), e, 0.5) + (hip ? poly([A(a, p, z), A(a, q, z), r0], lt(c, 0.1), e, 0.5) + poly([A(b, p, z), A(b, q, z), r1], end, e, 0.5) : poly([A(b - v, p + o, z), A(b - v, q - o, z), A(b - v, m, z + h)], axis === "x" ? dk(wall, 0.17) : wall, dk(wall, 0.25), 0.5));
  s += poly([A(a, q, z), A(b, q, z), r1, r0], lit, e, 0.6);
  for (let i = 1; i < rows; i++) { const k = i / rows, y = q + (m - q) * k; s += line([A(a + hip * k, y, z + h * k), A(b - hip * k, y, z + h * k)], dk(lit, 0.1), 0.6); }
  return s + line([r0, r1], lt(c, 0.3), 1.6);
}
// a run of joined houses, far enough from the projects to be quiet
function plain(f, at, from, n, fl, o) {
  const d = o.d ?? 10, B = o.bay ?? 4, len = n * B, [x0, x1, y0, y1] = f === "y" ? [from, from + len, at - d, at] : [at - d, at, from, from + len], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, F = far(cx, cy), g = (c) => fog(c, cx, cy), top = G1 + fl * FL, h = hash2(cx, cy); runAt++;
  const roof = h % 6, sty = (h >>> 4) % 5, wall = g(o.wall && h % 3 === 0 ? o.wall : HW[(h >>> 8) % 7]), tile = g(TILE[(h >>> 12) % 6]), flat = g(FLATR[(h >>> 12) % 5]), q1 = Math.min(0.72, 0.12 + F * 0.9), e = (c, w = wall) => mix(c, w, q1), win = g(C0.win), white = lt(wall, 0.45);
  const G = roof === 3 ? [...Array(Math.ceil(n / 2))].map((_, i) => [i * 2, Math.min(2, n - i * 2)]) : [[0, n]]; let s = "", up = 1.8;
  for (const [i0, c] of G) {
    const a = from + i0 * B, b = a + c * B, w = roof === 3 ? g(HW[(h + i0 * 3) % 7]) : wall, [X0, X1, Y0, Y1] = f === "y" ? [a, b, y0, y1] : [x0, x1, a, b];
    s += L(Y1, X0, X1, 0, top, w, w, 0.4) + R(X1, Y0, Y1, 0, top, dk(w, 0.17), dk(w, 0.17), 0.4);
    for (let i = 0; i < c; i++) { const u = a + i * B, k = i0 + i, W = (p, q, z0, z1, col) => face(f, at, u + p, u + q, z0, z1, col), G2 = (a, b, share) => glim(cx * 3 + a * 17, cy * 3 + b * 29, share, F);
      const shop = (k * 3 + h) % 4 === 0, neon = mix(NEON[(k + h) % 6], "#000000", F * 0.4);
      s += (k * 7 + h) % 5 === 0 ? W(B * 0.32, B * 0.62, 0, 2.3, e(g("#8a7768"), w)) + on(G2(k, 9, 50), W(B * 0.72, B * 0.9, 1, 2.1, e(win, w))) : on(shop ? mix("#ffe0a0", "#000000", F * 0.4) : G2(k, 8, 45), W(0.5, B - 0.5, 0.2, G1 - 0.95, e(g(shop ? "#f3dfae" : "#9b9793"), w))) + (shop && F < 0.8 ? on(neon, W(0.7, B - 0.7, G1 - 0.8, G1 - 0.2, e(g(mix(NEON[(k + h) % 6], "#c9b9a6", 0.45)), w))) : "");
      for (let j = 0; j < fl; j++) { const z = G1 + j * FL, gl = e(XM && F < 0.5 && (k * 5 + j * 3 + h) % 3 === 0 ? "#ffdf98" : win, w);
        const o = G2(k, j, 58), o2 = G2(k + 40, j, 48);
        if (sty === 0) s += on(o, W(0.8, B - 0.8, z + 0.55, z + 2.1, gl));
        else if (sty === 1) s += on(o, W(0.6, B * 0.42, z + 0.4, z + 2.2, gl)) + on(o2, W(B * 0.58, B - 0.6, z + 0.4, z + 2.2, gl));
        else if (sty === 2) s += on(o, W(0, B, z + 0.75, z + 2, gl));
        else if (sty === 3) s += on(o, W(0.9, B - 0.9, z + 0.1, z + 2.2, gl)) + W(0.55, B - 0.55, z + 0.05, z + 0.75, lt(w, 0.5));
        else s += on(o, (k + j) % 2 ? W(0.7, B * 0.5, z + 0.4, z + 2.2, gl) : W(B * 0.45, B - 0.7, z + 0.9, z + 2.1, gl)); } }
    // the end of the row has windows too
    if (F < 0.75 && i0 + c === n) for (let j = 0; j < fl; j++) for (const k of [0.22, 0.62]) { const z = G1 + j * FL; s += on(glim(cx * 3 + k * 90, cy * 3 + j * 7, 45, F + 0.2), f === "y" ? R(X1, Y0 + d * k, Y0 + d * k + 1.5, z + 0.5, z + 2, dk(e(win, w), 0.12)) : L(Y1, X0 + d * k, X0 + d * k + 1.5, z + 0.5, z + 2, e(win, w))); }
    if (roof === 3) { s += T(top, X0, X1, Y0, Y1, white, dk(w, 0.2), 0.5); s += (i0 / 2) % 2 === h % 2 ? T(top, X0 + 0.4, X1 - 0.4, Y0 + 0.4, Y1 - 0.4, flat) : pitched(f === "y" ? "y" : "x", X0 + 0.4, X1 - 0.4, Y0 + 0.4, Y1 - 0.4, top, 2.2, tile, w); up = 2.6; }
  }
  if (roof === 1 || roof === 2) { const r = roof === 1 ? 0 : d * 0.42; s += pitched(f === "y" ? "x" : "y", x0, x1, y0, y1, top, 2.7, tile, wall, r, 3, 0); up = 3; for (let i = 1; F < 0.7 && i < n; i += 3) { const u = from + (i + 0.5) * B; s += f === "y" ? box(mm(white), u, u + 0.9, cy - 0.5, cy + 0.4, top + 1.6, top + 3.6, { tone: "hi", crease: "none" }) : box(mm(white), cx - 0.5, cx + 0.4, u, u + 0.9, top + 1.6, top + 3.6, { tone: "hi", crease: "none" }); up = 3.7; } }
  else if (roof !== 3) {
    s += T(top, x0, x1, y0, y1, white, dk(wall, 0.2), 0.5) + T(top, x0 + 0.45, x1 - 0.45, y0 + 0.45, y1 - 0.45, roof === 4 ? g("#a9c08c") : flat);
    const at3 = (u, v, uu, vv) => f === "y" ? [from + u, from + uu, y0 + v, y0 + vv] : [x0 + v, x0 + vv, from + u, from + uu];
    if (roof === 0) for (let u = 2; u + 5 < len; u += 7.5) for (const v of [1.6, 4.4]) s += T(top + 0.3, ...at3(u, v, u + 5, v + 2), g("#7d93a6"), g("#dfe6ea"), 1) ; // solar panels
    if (roof === 4) { for (let u = 1.8; u < len - 1.5; u += 2.9) { const [a, , b] = at3(u, d - 2, u, d); s += ball(a, b, top + 0.6, 0.95 + ((u * 7) % 3) * 0.12, g("#86a874")); } const [a, b, p, q] = at3(1.4, 1.4, 5.4, 4.6); s += box(mm(white), a, b, p, q, top, top + 2.2, { tone: "hi", crease: "none" }); up = 2.4; }
    if (roof === 5) { for (let u = 3; u + 3 < len; u += 8) { const [a, b, p, q] = at3(u, 2.4, u + 4.5, d - 2.4); s += box(mm(white), a, b, p, q, top, top + 1.3, { tone: "hi", crease: "none" }) + T(top + 1.31, a + 0.4, b - 0.4, p + 0.4, q - 0.4, g("#b9ced4")); } }
  }
  if (XM) s += rowX(f, at, x0, x1, y0, y1, top, F, n);
  SH.push([x0, x1, y0, y1, up > 1.8 ? top + 0.02 : top]); add("row", x0, x1, y0, y1, 0, top + up, s);
}
// a block of single houses, each with a garden
function villas(x0, x1, y0, y1) {
  park(x0, x1, y0, y1); if (!seen((x0 + x1) / 2, (y0 + y1) / 2, 40)) return; const nx = Math.max(2, Math.floor((x1 - x0 - 2) / 13)), ny = (y1 - y0) > 28 ? 2 : 1, cw = (x1 - x0 - 2) / nx, ch = (y1 - y0 - 2) / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const h = hash2(x0 + i * 13, y0 + j * 17), a = x0 + 2 + i * cw + (h % 3) * 0.6, c = y0 + 2 + j * ch, w = 7 + (h >>> 3) % 2, d = 6.5, cx = a + w / 2, cy = c + d / 2, g = (k) => fog(k, cx, cy), F = far(cx, cy), wall = g(HW[(h >>> 5) % 7]), tile = g(TILE[(h >>> 9) % 6]), top = (h >>> 2) % 3 ? 5.9 : 3.3, win = mix(XM && F < 0.5 ? "#ffdf98" : g(C0.win), wall, Math.min(0.7, 0.1 + F * 0.8));
    let s = L(c + d, a, a + w, 0, top, wall, wall, 0.4) + R(a + w, c, c + d, 0, top, dk(wall, 0.17), dk(wall, 0.17), 0.4) + L(c + d, a + w * 0.42, a + w * 0.58, 0, 2.3, mix(g("#8a7768"), wall, F * 0.6));
    for (let z = 0; z < top - 2; z += 2.8) for (const k of [0.1, 0.68]) s += on(glim(a * 5 + k * 40, c * 5 + z * 9, 62, F), L(c + d, a + w * k, a + w * (k + 0.22), z + 0.9, z + 2.2, win)) + on(glim(a * 7 + k * 50, c * 7 + z * 9, 50, F + 0.2), R(a + w, c + d * (k + 0.02), c + d * (k + 0.24), z + 0.9, z + 2.2, dk(win, 0.15)));
    s += pitched((h >>> 7) % 2 ? "x" : "y", a, a + w, c, c + d, top, 2.4, tile, wall, (h >>> 6) % 3 ? 0 : 2.6); if (XM) s += str([pt(a - 0.4, c + d + 0.4, top), pt(a + w + 0.4, c + d + 0.4, top), pt(a + w + 0.4, c - 0.4, top)], 9, 1.8);
    LOW.push([a, a + w, c, c + d, top]); add("home", a - 0.5, a + w + 0.5, c - 0.5, c + d + 0.5, 0, top + 2.5, s);
    const y = c + d, X = a + w; FLAT.push(T(0.01, a + w * 0.42, a + w * 0.58, y, y + ch - d - 2, g("#efe6d6")));
    if (h % 4 === 1) FLAT.push(poly(K.ringOf({ x: a + w * 0.68, y: y + 1.6, w: 4.6, d: 2.6, r: 0.9 }).map(([p, q]) => pt(p, q, 0.02)), g("#93bfc2"), g("#f4efe2"), 2)); // a pool
    else tr(a + w * 0.85, y + 2.4, 1.5, 2.9);
    tr(X + 2.2, c + 2 + (h % 3), 1.7, 3.4); if (h % 3) tr(a + 0.8, y + 3, 1.3, 2.5, TG2);
  }
  if (y1 !== 2) { ave("y", y1 + 1.4, x0 + 2.5, x1 - 3, 6.4, 2, 4.4); verge(x0, x1, y1 + 0.4, y1 + 2.6); } // the main road has its own trees
}
// a market hall: one big roof in waves, and stalls under coloured cloth in front of it
function hall(x0, x1, y0, y1) {
  own2(x0, x1, y0, y1); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; if (!seen(cx, cy, 40)) return; const g = (c) => fog(c, cx, cy), F = far(cx, cy), h = hash2(x0, y0), a = x0 + 3, b = x1 - 3, c = y0 + 3, d = y1 - 10, n = Math.round((b - a) / 7.5), w = (b - a) / n, wall = g("#efe7d8"), tile = g(TILE[(h >>> 5) % 6]); let s = L(d, a, b, 0, 5, wall, wall, 0.4) + R(b, c, d, 0, 5, dk(wall, 0.17), dk(wall, 0.17), 0.4);
  for (let i = 0; i < n; i++) s += on(mix("#ffe2a6", "#000000", 0.1 + F * 0.4), L(d, a + i * w + 0.8, a + (i + 1) * w - 0.8, 0, 3.6, mix(g(i % 2 ? "#f3dfae" : "#9fb0b2"), wall, F * 0.7))); for (let y = c + 1.5; y + 3 < d; y += 4.5) s += R(b, y, y + 3, 1.4, 3.6, mix(dk(g("#9fb0b2"), 0.15), dk(wall, 0.17), F * 0.7));
  for (let i = 0; i < n; i++) s += pitched("y", a + i * w + 0.5, a + (i + 1) * w - 0.5, c, d, 5, 2.6, i % 2 ? tile : lt(tile, 0.3), wall, 0, 4); if (XM) s += str([pt(a, d, 5), pt(b, d, 5), pt(b, c, 5)], 9, 1.9);
  LOW.push([a, b, c, d, 5]); add("hall", a - 0.5, b + 0.5, c - 0.5, d + 0.5, 0, 7.7, s);
  const CL = ["#c9705c", "#5f9684", "#d6a552", "#7f9bb0"]; for (let i = 0, x = a + 1; x + 3 < b; x += 5.4, i++) { const k = mix(g(CL[(i + h) % 4]), wall, F * 0.6), y = d + 3; add("stall", x, x + 3.2, y, y + 2.4, 0, 2.7, box(mm(g("#cbb594")), x + 0.3, x + 2.9, y + 0.5, y + 1.6, 0, 0.9, { tone: "hi", crease: "none" }) + on(mix(lt(CL[(i + h) % 4], 0.25), "#000000", 0.1 + F * 0.4), poly([pt(x, y, 2.7), pt(x + 3.2, y, 2.7), pt(x + 3.2, y + 2.4, 2.1), pt(x, y + 2.4, 2.1)], k, dk(k, 0.2), 0.5)) + on(mix("#ffedc8", "#000000", 0.1 + F * 0.4), poly([pt(x + 1.07, y, 2.7), pt(x + 2.13, y, 2.7), pt(x + 2.13, y + 2.4, 2.1), pt(x + 1.07, y + 2.4, 2.1)], lt(k, 0.55)))); }
}
// a school: two wings around a yard with a painted court
function school(x0, x1, y0, y1) {
  park(x0, x1, y0, y1); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; if (!seen(cx, cy, 40)) return; const g = (c) => fog(c, cx, cy), h = hash2(x0, y0), F = far(cx, cy), wall = g(HW[[4, 1, 2][(h >>> 7) % 3]]), tile = g(TILE[(h >>> 4) % 6]), a = x0 + 2.5, b = x1 - 2.5, c = y0 + 2.5;
  const wing = (X0, X1, Y0, Y1, ax) => { let s = L(Y1, X0, X1, 0, 6.6, wall, wall, 0.4) + R(X1, Y0, Y1, 0, 6.6, dk(wall, 0.17), dk(wall, 0.17), 0.4); const gl = mix(XM && F < 0.5 ? "#ffdf98" : g("#8fa6b0"), wall, F * 0.7); for (const z of [0.9, 4]) { for (let x = X0 + 0.8; x + 2 < X1; x += 2.8) s += on(glim(x * 9, z * 9 + Y1, 18, F), L(Y1, x, x + 2, z, z + 1.6, gl)); for (let y = Y0 + 0.8; y + 2 < Y1; y += 2.8) s += R(X1, y, y + 2, z, z + 1.6, dk(gl, 0.15)); } s += pitched(ax, X0, X1, Y0, Y1, 6.6, 2.6, tile, wall, 3.2); if (XM) s += str([pt(X0, Y1, 6.6), pt(X1, Y1, 6.6), pt(X1, Y0, 6.6)], 9, 1.9); LOW.push([X0, X1, Y0, Y1, 6.6]); add("school", X0 - 0.5, X1 + 0.5, Y0 - 0.5, Y1 + 0.5, 0, 9.3, s); };
  wing(a, b, c, c + 8, "x"); wing(a, a + 8, c + 9.2, y1 - 3, "y");
  const p = a + 12, q = b - 3, r = c + 12, t = y1 - 5; FLAT.push(T(0.01, p, q, r, t, g("#cf9a7e"), g("#fbf9f0"), 1.6) + line([pt((p + q) / 2, r), pt((p + q) / 2, t)], g("#fbf9f0"), 1.6) + poly(ell((p + q) / 2, (r + t) / 2, 0, 2.4), "none", g("#fbf9f0"), 1.6)); ave("y", y1 - 1.6, a + 13, x1 - 3, 5.4, 1.9, 4);
}
// which kind of block stands here
function block(x0, x1, y0, y1, i) { const k = hash2(x0, y0) % 12; return k < 4 ? villas(x0, x1, y0, y1) : k === 4 ? hall(x0, x1, y0, y1) : k === 5 ? school(x0, x1, y0, y1) : blk(x0, x1, y0, y1, i); }
