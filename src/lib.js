// One test corner. 1 unit = 1 m. x runs right-down, y runs left-down, z is up.
// Camera, solids and shading come from the anatomy kit (MIT).
import { writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import * as K from "../vendor/anatomy/iso-kit.mjs";

const VX = -2230, VY = -2250, W = 6000, H = 5300; let PX = 19;
let P = { origin: [770, 868], scale: PX / Math.sqrt(1.6), azimuth: 45, elevation: 32 };
const pt = (x, y, z = 0) => K.iso([x, y, z], P);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = (a) => a[Math.floor(rnd() * a.length)];
const chance = (p) => rnd() < p;

// ---------- colour ----------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const INK = "#2a2733";
const dk = (c, t) => mix(c, INK, t), lt = (c, t) => mix(c, "#fffaf0", t);
const MAT = {
  cream: "#d9d0bd", white: "#dcd9d2", ochre: "#c5a468", mint: "#8fae9a", terra: "#a8674f", blue: "#6d8299", rose: "#c09a8e",
  brown: "#7b5a4c", grey: "#aaa9a6", slate: "#5c6673", green: "#587263", plum: "#76637d", conc: "#b9b6ae", dark: "#474852",
  steel: "#c3c9cd", wood: "#a07c57", tin: "#8d9499", rust: "#a5694c", fridge: "#a5cdb6", shell: "#eef0e8", red: "#c5503f",
  yellow: "#dcb04e", leaf: "#7c9c5c", train: "#e4e3e6", purple: "#6b4a9c", pink: "#cf8296", orange: "#d98a4a", black: "#33333c",
};
for (const k of ["white", "ochre", "mint", "terra", "blue", "rose", "brown", "green", "plum"]) MAT[k] = mix(MAT[k], "#aba79f", 0.17);
const matCss = Object.entries(MAT).map(([n, c]) => `.m-${n}{--anatomy-paper:${c};--anatomy-face:${c};--anatomy-top:${lt(c, 0.22)};--anatomy-shade-3:${c};--anatomy-shade-2:${dk(c, 0.1)};--anatomy-shade-1:${dk(c, 0.2)};--anatomy-shade-0:${dk(c, 0.31)};--anatomy-hi:${dk(c, 0.66)};--anatomy-mid:${dk(c, 0.5)};--anatomy-lo:${dk(c, 0.4)};--anatomy-faint:${lt(c, 0.4)}}`).join("");

// ---------- drawing ----------
const poly = (pts, fill, stroke = "none", w = 0.6, extra = "") => `<path d="${K.pathOf(pts, true)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"${extra}/>`;
const line = (pts, stroke, w = 0.6, extra = "") => `<path d="${K.pathOf(pts)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const box = (m, x0, x1, y0, y1, z0, z1, o = {}) => K.solidSvg(K.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: o.r ?? 0 }, z0, z1 - z0, P, 6), { className: "m-" + m, tone: o.tone ?? "mid", crease: o.crease ?? "faint" });
const cyl = (m, x, y, r, z0, z1, tone = "mid") => K.solidSvg(K.cylinder(x, y, r, z0, z1 - z0, P, 22), { className: "m-" + m, tone });
const L = (y, x0, x1, z0, z1, f, s, w) => poly([pt(x0, y, z0), pt(x1, y, z0), pt(x1, y, z1), pt(x0, y, z1)], f, s, w);
const R = (x, y0, y1, z0, z1, f, s, w) => poly([pt(x, y0, z0), pt(x, y1, z0), pt(x, y1, z1), pt(x, y0, z1)], f, s, w);
const T = (z, x0, x1, y0, y1, f, s, w) => poly([pt(x0, y0, z), pt(x1, y0, z), pt(x1, y1, z), pt(x0, y1, z)], f, s, w);
const ball = (x, y, z, r, f, s = "none", w = 0.6) => { const [a, b] = pt(x, y, z); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(r * PX).toFixed(1)}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`; };
const text = (face, at, z, str, size, fill, o = {}) => `<text transform="${K.sideMatrix(at, z, P, face)}" font-size="${size}" fill="${fill}" text-anchor="${o.anchor ?? "middle"}" font-weight="${o.weight ?? 700}" letter-spacing="${o.ls ?? 0.03}em">${str}</text>`;
function clip(sub, by) { // convex polygon clip, both in screen space
  const area = by.reduce((s, [x, y], i) => { const [a, b] = by[(i + 1) % by.length]; return s + x * b - a * y; }, 0) > 0 ? 1 : -1;
  let out = sub;
  by.forEach((a, i) => {
    const b = by[(i + 1) % by.length], side = (p) => area * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    const inp = out; out = [];
    inp.forEach((p, j) => { const q = inp[(j + 1) % inp.length], sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if (sp * sq < 0) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
  });
  return out;
}

// ---------- scene: every item has a true box, order is settled from the boxes ----------
let items = [];
const add = (cat, x0, x1, y0, y1, z0, z1, svg) => items.push({ cat, b: [x0, x1, y0, y1, z0, z1], svg });
function settle() {
  const scr = items.map(({ b }) => { const c = []; for (const x of [b[0], b[1]]) for (const y of [b[2], b[3]]) for (const z of [b[4], b[5]]) c.push(pt(x, y, z)); const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; });
  const E = 1e-6, behind = (a, b) => a[1] <= b[0] + E || a[3] <= b[2] + E || a[5] <= b[4] + E;
  const pre = items.map(() => []); let clash = 0;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const s = scr[i], t = scr[j];
    if (s[1] < t[0] || t[1] < s[0] || s[3] < t[2] || t[3] < s[2]) continue;
    const a = items[i].b, b = items[j].b, ab = behind(a, b), ba = behind(b, a);
    if (ab && !ba) pre[j].push(i); else if (ba && !ab) pre[i].push(j); else if (!ab && !ba) { clash++; if (process.argv.includes("-v")) console.log("clash", items[i].cat, a.map((v) => +v.toFixed(1)).join(), "|", items[j].cat, b.map((v) => +v.toFixed(1)).join()); }
  }
  const state = [], out = []; let loops = 0;
  const visit = (i) => { if (state[i] === 2) return; if (state[i] === 1) { loops++; return; } state[i] = 1; pre[i].forEach(visit); state[i] = 2; out.push(items[i]); };
  items.map((_, i) => i).sort((a, b) => { const A = items[a].b, B = items[b].b; return A[0] + A[2] - B[0] - B[2]; }).forEach(visit);
  console.log({ items: items.length, clash, loops });
  if (clash && !process.argv.includes("-v")) throw new Error(`${clash} things overlap. Run build.sh -v to see their names`);
  return out;
}

// ---------- shophouse ----------
const GLASS = "#5f7387", GLASS2 = "#74899b", GLASSD = "#47566a", FRAME = "#e6e2d8";
const NAMES = ["NOODLES", "TAILOR", "COFFEE", "HARDWARE", "PHARMACY", "LAUNDRY", "BOOKS", "OPTICS", "BAKERY", "KEYS", "PRINT", "DENTAL", "TEA", "RADIO", "CYCLES"];
let nameAt = 0;
// face "y": front looks to +y. face "x": front looks to +x. u runs along the front, v comes out of it.
function frame(face, u0, front) {
  const B = face === "y" ? (u, v, z) => pt(u0 + u, front + v, z) : (u, v, z) => pt(front + v, u0 + u, z);
  return {
    q: (a, b, z0, z1, f, s, w, v = 0) => poly([B(a, v, z0), B(b, v, z0), B(b, v, z1), B(a, v, z1)], f, s, w),
    ln: (a, za, b, zb, s, w, v = 0) => line([B(a, v, za), B(b, v, zb)], s, w),
    bx: (m, a, b, va, vb, z0, z1, o) => face === "y" ? box(m, u0 + a, u0 + b, front + va, front + vb, z0, z1, o) : box(m, front + va, front + vb, u0 + a, u0 + b, z0, z1, o),
    B,
    tx: (u, z, s, size, f, v = 0) => face === "y" ? text("left", [u0 + u, front + v], z, s, size, f) : text("right", [front + v, u0 + u], z, s, size, f),
  };
}
const tone = (face, c, k = 0) => face === "y" ? dk(c, k) : dk(c, 0.26 + k);

const acUnit = (F, face, a, z, v = 0) => F.bx("steel", a, a + 0.85, v, v + 0.38, z, z + 0.62, { tone: "lo" }) + (() => { const [x, y] = F.B(a + 0.36, v + 0.38, z + 0.31); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="4.4" fill="#59616a" stroke="#8f979d" stroke-width=".5"/>`; })();

const SIGNC = ["#a5594c", "#456472", "#d6bd7c", "#e6e1d6", "#5b7160", "#83596a", "#4b5366"];
let clipAt = 0;
const frameAc = (x, y, z) => box("steel", x, x + 0.95, y - 0.4, y + 0.4, z, z + 0.85, { tone: "lo" }) + (() => { const [a, b] = pt(x + 0.45, y + 0.4, z + 0.42); return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="4.4" ry="5.6" fill="#59616a" stroke="#9aa1a6" stroke-width=".5"/>`; })();

// ---------- street things ----------
const GREENS = [["#5d7d4a", "#75975a", "#93b06f"], ["#4f7148", "#668a55", "#83a568"], ["#6b8748", "#86a058", "#a5ba70"], ["#567a56", "#6f9468", "#8fb081"]];
function umbrella(x, y, z, r, c1, c2) {
  let s = line([pt(x, y, z - 2.2), pt(x, y, z + 0.6)], "#57575e", 1.4); const rim = [...Array(8)].map((_, i) => pt(x + r * Math.cos(i * 0.785 + 0.39), y + r * Math.sin(i * 0.785 + 0.39), z)), ap = pt(x, y, z + 0.75);
  [5, 4, 6, 3, 7, 2, 0, 1].forEach((i) => { const c = i % 2 ? c1 : c2; s += poly([rim[i], rim[(i + 1) % 8], ap], dk(c, [0, 1, 7].includes(i) ? 0.2 : i === 2 || i === 6 ? 0.08 : 0), dk(c, 0.5), 0.5); }); return s;
}
function cart(x, y, c1, c2, m = "steel") {
  let s = box(m, x, x + 1.7, y, y + 0.9, 0.35, 1.05) + T(1.06, x + 0.1, x + 1.6, y + 0.1, y + 0.8, "#6a6f75") + L(y + 0.9, x + 0.1, x + 1.6, 0.5, 0.95, c1);
  for (let i = 0; i < 5; i++) s += ball(x + 0.3 + i * 0.28, y + 0.45, 1.2, 0.13, pick(["#e0a04a", "#cf5745", "#8db163", "#ecdcb6"]), "#5a4a3f", 0.4);
  for (const q of [0.35, 1.35]) { const [a, b] = pt(x + q, y + 0.92, 0.3); s += `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="3.8" ry="5.4" fill="#33333a" stroke="#8b8b90" stroke-width=".7"/>`; }
  add("prop", x - 0.6, x + 2.3, y - 0.6, y + 1.2, 0, 3.2, s + umbrella(x + 0.85, y + 0.45, 2.45, 1.45, c1, c2));
}
function person(x, y, top = pick(["#b8584a", "#4f738c", "#d6b05a", "#6b8a68", "#e6dfd0", "#8a6890"]), leg = pick(["#3d4353", "#5a5148", "#6a7486"]), hair = "#2e2829") {
  const [a, b] = pt(x, y, 0); add("prop", x - 0.25, x + 0.25, y - 0.25, y + 0.25, 0, 1.75, `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="5.5" ry="2.6" fill="#33363c" opacity=".28"/><path d="M${(a - 2.4).toFixed(1)} ${(b - 12).toFixed(1)}h4.8l.5 11.6h-2.1l-.7-8.6-.8 8.6h-2.1z" fill="${leg}"/><path d="M${(a - 3.5).toFixed(1)} ${(b - 19.5).toFixed(1)}q3.5-3 7 0l.5 8.6q-4 1.6-8 0z" fill="${top}" stroke="${dk(top, 0.5)}" stroke-width=".5"/><circle cx="${a.toFixed(1)}" cy="${(b - 23.8).toFixed(1)}" r="2.9" fill="#d6a884"/><path d="M${(a - 3.1).toFixed(1)} ${(b - 23.4).toFixed(1)}a3.1 3.3 0 0 1 6.2-.6q-3-1.6-6.2.6z" fill="${hair}"/>`);
}
function frustum(x0, x1, y0, y1, z0, z1, ix, iy, c) {
  const g = "#53647a"; const a = [x0 + ix, x1 - ix, y0 + iy, y1 - iy];
  const f = (p, k) => poly(p, k, dk(c, 0.6), 0.5); const l = [pt(x0, y1, z0), pt(x1, y1, z0), pt(a[1], a[3], z1), pt(a[0], a[3], z1)], r = [pt(x1, y0, z0), pt(x1, y1, z0), pt(a[1], a[3], z1), pt(a[1], a[2], z1)];
  const inn = (p, k) => { const m = p.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]); return p.map((q) => [m[0] + (q[0] - m[0]) * k, m[1] + (q[1] - m[1]) * k]); };
  return f(l, c) + poly(inn(l, 0.82), lt(g, 0.12)) + f(r, dk(c, 0.28)) + poly(inn(r, 0.84), g) + f([pt(a[0], a[2], z1), pt(a[1], a[2], z1), pt(a[1], a[3], z1), pt(a[0], a[3], z1)], lt(c, 0.25));
}
function car(x, y, dir, m, o = {}) {
  const len = o.len ?? 4.3, w = 1.8, [X, Y] = dir === "x" ? [len, w] : [w, len], c = MAT[m]; let s = poly([pt(x - 0.1, y - 0.1), pt(x + X + 0.15, y - 0.1), pt(x + X + 0.15, y + Y + 0.15), pt(x - 0.1, y + Y + 0.15)], "#33363c", "none", 0, ' opacity=".3"');
  s += box(m, x, x + X, y, y + Y, 0.32, 0.95, { r: 0.28, tone: "hi" });
  const wh = (px, py, side) => { const [a, b] = pt(px, py, 0.34), t = side === "l" ? 28 : -28; return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="4.6" ry="6.2" fill="#2c2c33" transform="rotate(${-t / 2} ${a.toFixed(1)} ${b.toFixed(1)})"/><circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="2.1" fill="#a9adb2"/>`; };
  if (dir === "x") s += wh(x + 0.85, y + Y, "l") + wh(x + X - 0.85, y + Y, "l") + R(x + X, y + 0.15, y + 0.5, 0.6, 0.8, "#ffefb8") + R(x + X, y + Y - 0.5, y + Y - 0.15, 0.6, 0.8, "#ffefb8") + frustum(x + 0.7, x + X - 1, y + 0.12, y + Y - 0.12, 0.95, 1.55, 0.45, 0.2, o.top ?? c);
  else s += wh(x + X, y + 0.85, "r") + wh(x + X, y + Y - 0.85, "r") + L(y + Y, x + 0.15, x + 0.5, 0.6, 0.8, "#ffefb8") + L(y + Y, x + X - 0.5, x + X - 0.15, 0.6, 0.8, "#ffefb8") + frustum(x + 0.12, x + X - 0.12, y + 0.7, y + Y - 1, 0.95, 1.55, 0.2, 0.45, o.top ?? c);
  if (o.taxi) s += box("yellow", x + X / 2 - 0.25, x + X / 2 + 0.25, y + Y / 2 - 0.25, y + Y / 2 + 0.25, 1.55, 1.75, { tone: "lo" });
  add("prop", x, x + X, y, y + Y, 0, 1.75, s);
}
function tuktuk(x, y) { // drives along +x
  let s = poly([pt(x, y), pt(x + 3, y), pt(x + 3, y + 1.5), pt(x, y + 1.5)], "#33363c", "none", 0, ' opacity=".3"') + box("blue", x, x + 2.2, y, y + 1.4, 0.35, 0.95, { tone: "hi" }) + box("red", x + 0.2, x + 1.1, y + 0.15, y + 1.25, 0.95, 1.4) + box("blue", x + 2.2, x + 2.9, y + 0.4, y + 1, 0.4, 1.05);
  for (const [a, b] of [[0.05, 1.38], [2.1, 1.38], [2.1, 0.05]]) s += line([pt(x + a, y + b, 0.9), pt(x + a, y + b, 1.95)], "#d9c47a", 1.4);
  s += box("yellow", x - 0.1, x + 2.35, y - 0.05, y + 1.45, 1.95, 2.12, { r: 0.2, tone: "hi" }) + L(y + 1.45, x, x + 2.2, 1.85, 1.95, "#b8503f"); for (const q of [0.5]) { const [a, b] = pt(x + q, y + 1.42, 0.3); s += `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="5.2" fill="#2c2c33"/><circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="2" fill="#a9adb2"/>`; }
  { const [a, b] = pt(x + 2.75, y + 0.75, 0.28); s += `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.8" fill="#2c2c33"/><circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="1.8" fill="#a9adb2"/>`; }
  add("prop", x, x + 3, y, y + 1.5, 0, 2.15, s);
}
function motorbike(x, y, c = pick(["#b0584a", "#4a6a82", "#d9d3c5", "#5b5b66"])) { // parked, nose to +y
  const d = dk(c, 0.45), wheel = (u) => `<circle cx="${u}" cy="-.29" r=".26" fill="#8f9398" stroke="#29292f" stroke-width="3"/>`;
  const sh = poly([pt(x - 0.1, y - 0.9), pt(x + 0.45, y - 0.9), pt(x + 0.45, y + 0.9), pt(x - 0.1, y + 0.9)], "#33363c", "none", 0, ' opacity=".28"');
  add("prop", x - 0.3, x + 0.3, y - 0.9, y + 0.9, 0, 1.2, sh + `<g class="moto" transform="${K.sideMatrix([x, y + 0.9], 0, P, "right")}">${wheel(0.3)}${wheel(1.48)}<path d="M.3-.29 .5-1.02" stroke="#4a4b52" stroke-width="2.2" fill="none"/><path d="M.42-1 L.56-1.02 .74-.42 1.02-.36 1.08-.62 1.76-.72 1.7-.46 1.42-.26 .66-.22 .5-.4z" fill="${c}" stroke="${d}" stroke-width=".7" stroke-linejoin="round"/><path d="M1-.66 1.08-.82 1.74-.84 1.8-.7z" fill="#2e2e35"/><path d="M.3-1.12 .62-1.08" stroke="#2e2e35" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx=".42" cy="-.88" r=".08" fill="#fff0bd" stroke="${d}" stroke-width=".5"/></g>`);
}
function stall(x, y, n) { // plastic table with stools
  for (let i = 0; i < n; i++) { const a = x + i * 1.9; let s = ""; for (const [p, q] of [[-0.55, -0.1], [0.1, -0.6]]) s += cyl("red", a + p, y + q, 0.18, 0, 0.45, "lo"); s += cyl("steel", a, y, 0.08, 0, 0.7, "lo") + cyl("blue", a, y, 0.48, 0.7, 0.78, "lo"); for (const [p, q] of [[0.62, 0.1], [0, 0.65]]) s += cyl("red", a + p, y + q, 0.18, 0, 0.45, "lo"); add("prop", a - 0.75, a + 0.8, y - 0.8, y + 0.85, 0, 0.8, s); }
}

// ---------- elevated line ----------
const VY0 = -45, VY1 = -36;