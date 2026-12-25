// ---------- six styles on one plot. Same three buildings, same places, no river ----------
P = { origin: [450, 682], scale: PX / Math.sqrt(1.6), azimuth: 45, elevation: 32 };
const CW = 900, CH = 930;
const MASCOT = "data:image/svg+xml;base64," + readFileSync(new URL("../assets/pukpui.svg", import.meta.url)).toString("base64");
let defs = new Map(), gid = 0;
const mat = (n, c) => (MAT[n] = c);
const grad = (c) => { if (!defs.has(c)) defs.set(c, `<linearGradient id="g${gid}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${lt(c, 0.3)}"/><stop offset=".42" stop-color="${c}"/><stop offset="1" stop-color="${dk(c, 0.34)}"/></linearGradient>|g${gid++}`); return `url(#${defs.get(c).split("|")[1]})`; };
const ell = (x, y, z, r, n = 44) => [...Array(n)].map((_, i) => pt(x + r * Math.cos((i * 6.2832) / n), y + r * Math.sin((i * 6.2832) / n), z));
function hullOf(p) { p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const h = (q) => { const o = []; for (const v of q) { while (o.length > 1 && cr(o.at(-2), o.at(-1), v) <= 0) o.pop(); o.push(v); } o.pop(); return o; }; return [...h(p), ...h([...p].reverse())]; }
// surface of revolution: one outline around all of it, soft shade inside
function lathe(x, y, prof, c, o = {}) {
  const seg = prof.slice(1).map((b, i) => { const a = prof[i], up = (a[0] - b[0]) / (Math.hypot(a[0] - b[0], b[1] - a[1]) || 1), col = typeof c === "function" ? c(i, (a[1] + b[1]) / 2) : c; return [hullOf([...ell(x, y, a[1], a[0]), ...ell(x, y, b[1], b[0])]), up > 0 ? lt(col, up * 0.3) : dk(col, -up * 0.3)]; });
  const last = prof.at(-1), lc = typeof c === "function" ? c(prof.length - 2, last[1]) : c, st = dk(lc, 0.6);
  return seg.map(([h]) => poly(h, st, st, o.w ?? 1.5)).join("") + seg.map(([h, f]) => poly(h, grad(f), o.line ? dk(f, 0.35) : "none", 0.5)).join("") + (last[0] > 0.05 ? poly(ell(x, y, last[1], last[0]), lt(lc, 0.34), dk(lc, 0.4), 0.6) : "");
}
const arc = (x, y, r, z, a, b, n = 22) => [...Array(n + 1)].map((_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return pt(x + r * Math.cos(t), y + r * Math.sin(t), z); }); // 45 looks at us; -45..135 is visible
const curveQ = (x, y, r0, z0, r1, z1, a, b, f, s, w) => poly([...arc(x, y, r0, z0, a, b), ...arc(x, y, r1, z1, b, a)], f, s, w);
const shadeA = (c, a) => dk(c, a > 45 ? 0 : ((45 - a) / 90) * 0.28);
const discL = (x, y, z, r, f, s, w) => poly([...Array(24)].map((_, i) => pt(x + r * Math.cos(i * 0.2618), y, z + r * Math.sin(i * 0.2618))), f, s, w);
const discR = (x, y, z, r, f, s, w) => poly([...Array(24)].map((_, i) => pt(x, y + r * Math.cos(i * 0.2618), z + r * Math.sin(i * 0.2618))), f, s, w);
const mascot = (x, y, z, sz = 92) => { const [a, b] = pt(x, y, z); return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${sz * 0.27}" ry="${sz * 0.12}" fill="#33403a" opacity=".28"/><image href="${MASCOT}" x="${(a - sz / 2).toFixed(1)}" y="${(b - sz * 0.8).toFixed(1)}" width="${sz}" height="${sz}"/>`; };
const signL = (x, y, z, s, size, f, o = {}) => text("left", [x, y], z, s, size, f, { ls: 0.06, ...o });
const shade = (x0, x1, y0, y1, o = 0.2) => poly([pt(x0, y1), pt(x1, y1), pt(x1 + 1.8, y1 - 1.8), pt(x1 + 1.8, y0), pt(x1, y0)], "#2f2f3c", "none", 0, ` opacity="${o}"`);
const S15 = 15;
function slab(top, side) { return poly([pt(-S15, S15), pt(S15, S15), pt(S15, S15, -1.6), pt(-S15, S15, -1.6)], side, dk(side, 0.4), 0.7) + poly([pt(S15, -S15), pt(S15, S15), pt(S15, S15, -1.6), pt(S15, -S15, -1.6)], dk(side, 0.25), dk(side, 0.5), 0.7) + T(0, -S15, S15, -S15, S15, top, dk(top, 0.35), 0.7); }
const blob = (pts, f, s, w) => { const p = pts.map(([x, y]) => pt(x, y)); const n = p.length; let d = ""; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += i ? `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}` : `M${m[0].toFixed(1)} ${m[1].toFixed(1)}`; } const a = p[0], b = p[1]; d += `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}Z`; return `<path d="${d}" fill="${f}" stroke="${s ?? "none"}" stroke-width="${w ?? 0.6}"/>`; };
function gable(x0, x1, y0, y1, z, h, c, wall, axis = "x", o = 0.7) { // steep roof with rows of tiles
  const A = axis === "x" ? (u, v, w) => pt(u, v, w) : (u, v, w) => pt(v, u, w), [a, b, p, q] = axis === "x" ? [x0, x1, y0, y1] : [y0, y1, x0, x1], m = (p + q) / 2, k = h / ((q - p) / 2), zo = z - o * k, f = axis === "x" ? c : dk(c, 0.2);
  let s = axis === "x" ? poly([A(a - o, p - o, zo), A(b + o, p - o, zo), A(b + o, m, z + h), A(a - o, m, z + h)], dk(c, 0.3), dk(c, 0.6), 0.7) : poly([A(a - o, p - o, zo), A(b + o, p - o, zo), A(b + o, m, z + h), A(a - o, m, z + h)], lt(c, 0.05), dk(c, 0.6), 0.7);
  s += poly([A(b, p, z), A(b, q, z), A(b, m, z + h)], axis === "x" ? dk(wall, 0.26) : wall, dk(wall, 0.5), 0.6);
  const E = (u, t) => A(u, q + o - t * (m - p + o), zo + t * (h + o * k)); s += poly([E(a - o, 0), E(b + o, 0), E(b + o, 1), E(a - o, 1)], f, dk(c, 0.62), 0.9);
  const rows = Math.round((h + 1) * 1.7); for (let r = 1; r < rows; r++) { s += line([E(a - o, r / rows), E(b + o, r / rows)], dk(f, 0.24), 0.7); } for (let r = 0; r < rows; r++) for (let u = a - o + (r % 2 ? 0.35 : 0.7); u < b + o; u += 0.7) s += line([E(u, r / rows), E(u, (r + 1) / rows)], dk(f, 0.17), 0.5);
  return s + line([E(a - o, 1), E(b + o, 1)], lt(c, 0.25), 3) + line([A(b + o, p - o, zo), A(b + o, m, z + h), E(b + o, 0)], lt(wall, 0.3), 2.6) + line([E(a - o, 0), E(b + o, 0)], dk(c, 0.45), 1.8);
}
const crate = (x, y, c) => { let s = box("wood", x, x + 1.1, y, y + 0.9, 0, 0.7); for (let i = 0; i < 8; i++) s += ball(x + 0.2 + (i % 4) * 0.24, y + 0.25 + Math.floor(i / 4) * 0.35, 0.82, 0.16, c, dk(c, 0.45), 0.4); return s; };
const crates = (list) => list.forEach(([x, y, c]) => add("p", x, x + 1.1, y, y + 0.9, 0, 0.9, crate(x, y, c)));
const FR = ["#e08e45", "#8db163", "#cf5745", "#e6c058", "#7a5a8c"];
const DAY = (x, y, z, s, c) => { const [a, b] = pt(x, y, z), w = s.length * 6.6 + 10; return `<rect x="${(a - w / 2).toFixed(1)}" y="${(b - 8).toFixed(1)}" width="${w}" height="16" rx="8" fill="${c}" stroke="#fffaf0" stroke-width="1.3"/><text x="${a.toFixed(1)}" y="${(b + 3.8).toFixed(1)}" font-size="10.5" font-weight="700" fill="#fff" text-anchor="middle">${s}</text>`; };
// food on shelves behind an opening on the +y face
const shelves = (y, x0, x1, z0, z1, n, bg = "#eef6f2") => { let s = L(y, x0, x1, z0, z1, bg, "#5b7568", 0.8); const h = (z1 - z0) / n; for (let r = 0; r < n; r++) { const z = z0 + r * h; s += L(y, x0, x1, z, z + 0.12, "#a9c8c2"); for (let x = x0 + 0.2; x < x1 - 0.4; ) { const w = 0.3 + rnd() * 0.35, k = h * (0.4 + rnd() * 0.35), c = pick(["#cf5745", "#e0a04a", "#8db163", "#6d8299", "#ecdcb6", "#cf8296", "#7a5a8c"]); s += L(y, x, Math.min(x + w, x1 - 0.1), z + 0.12, z + 0.12 + k, c, dk(c, 0.45), 0.5); x += w + 0.12; } } return s; };
const people = (l) => l.forEach(([x, y]) => person(x, y));
const hash2 = (a, b) => { let h = (Math.imul(Math.round(a) + 512, 374761393) + Math.imul(Math.round(b) + 512, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
// what shines at night. on(colour, drawing) marks a drawing, and lights.js reads the mark. glim() picks a lamp for a window, or none
const on = (c, s) => (c ? s.replace(/<(path|text) /g, `<$1 data-l="${c}" `) : s), WARM = ["#ffd68a", "#ffc873", "#ffe4ae", "#ffbd62", "#e9f1ff"];
const glim = (a, b, share, dim = 0) => { const h = hash2(a, b); return h % 100 < share ? mix(WARM[(h >>> 9) % 5], "#000000", 0.08 + ((h >>> 5) % 4) * 0.07 + dim * 0.3) : ""; };
