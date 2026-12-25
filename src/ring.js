// ---------- the outer ring: a wider town, mostly parks and plain rows, so the middle stays the loudest ----------
const XS = [[-384, -336], [-325, -287], [-276, -228], ...XL, ...XRT, [240, 288], [299, 347], [358, 406], [-443, -395], [-502, -454]], YS = [[-391, -357], [-346, -312], [-301, -267], [-256, -222], ...YB, ...YF, [181, 213], [224, 256], [267, 299], [310, 342], [353, 385], [-436, -402], [-481, -447], [-526, -492], [-571, -537]]; // all blocks. The streets lie between them
{ WIDE = true; const k0 = runAt; own(77, () => {
  const near = new Set([...XL, ...XRT].flatMap(([x]) => [...YB, ...YF].map(([y]) => x + "," + y)));
  REDO.forEach((c) => cell(...c));
  const field = (x0, x1, y0, y1) => { park(x0, x1, y0, y1); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, g = fog("#a3c582", cx, cy), w = fog("#fbf9f0", cx, cy), a = x0 + 6, b = x1 - 6, c = y0 + 6, d = y1 - 5; let s = T(0.01, a, b, c, d, g, w, 1.6) + line([pt(cx, c), pt(cx, d)], w, 1.6) + poly(ell(cx, cy + 0.5, 0, 3.6), "none", w, 1.6); for (const [p, q] of [[a, a + 5], [b - 5, b]]) s += poly([pt(p, cy - 5), pt(q, cy - 5), pt(q, cy + 6), pt(p, cy + 6)], "none", w, 1.6); FLAT.push(s); ave("y", y0 + 2.4, x0 + 3, x1 - 3, 5.4, 2.4); };
  const pond = (x0, x1, y0, y1) => { park(x0, x1, y0, y1); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = (k, c) => blob([[-0.8, 0.1], [-0.5, -0.62], [0.1, -0.5], [0.6, -0.7], [0.86, 0], [0.5, 0.66], [-0.1, 0.5], [-0.6, 0.72]].map(([u, v]) => [cx + (u * k * (x1 - x0)) / 2, cy + (v * k * (y1 - y0)) / 2]), fog(c, cx, cy)); FLAT.push(r(0.86, "#e8dfca") + r(0.76, "#93bfc2")); wood2(x0 + 1, x1 - 1, y0 + 0.5, y0 + 5, 4, 2.5); for (const [u, v] of [[0.94, 0.4], [0.93, 0.7], [0.06, 0.85], [0.05, 0.5]]) rain(x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, 2.4); };
  XS.forEach(([x0, x1], i) => YS.forEach(([y0, y1], j) => { if (near.has(x0 + "," + y0) || (y0 === 54)) return; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; if (!seenW(cx, cy, 45)) return; const k = hash2(x0 * 3, y0 * 7) % 14;
    if (k === 0) return garden(x0, x1, y0, y1); if (k === 3) return pond(x0, x1, y0, y1); if (k === 5) return field(x0, x1, y0, y1); if (k === 9) return steps(x0, x1, y0, y1);
    if (k === 2) { park(x0, x1, y0, y1); return wood2(x0 + 2, x1 - 2, y0 + 2, y1 - 2, 4.8, 3.3); } block(x0, x1, y0, y1, i * 2 + j); }));
  // the rest of the main road, the river sides and their trees
  for (let x = -294; x < -199; x += 7) { rain(x, 2.4, 2.2, 4.6); rain(x, 17, 2.3, 4.8); } for (let x = 203; x < 296; x += 7) { rain(x, 2.4, 2.2, 4.6); rain(x, 17, 2.3, 4.8); }
  for (const [a, b] of [[-240, -172], [174, 350]]) for (let x = a; x < b; x += 6) if (!onBridge(x, 3)) { rain(x, 55.6, 2.4, 5); rain(x, 82.4, 2.3, 4.8); }
}); runAt = k0; }
