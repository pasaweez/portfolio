// One test corner. 1 unit = 1 m. x runs right-down, y runs left-down, z is up.
// Camera, solids and shading come from the anatomy kit (MIT).
import { writeFileSync, readFileSync } from "node:fs";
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

function windowAt(F, face, a, b, z0, z1, o = {}) {
  const g = tone(face, o.glass ?? pick([GLASS, GLASS, GLASS2, GLASSD]), 0), fr = tone(face, o.frame ?? FRAME, 0.02);
  let s = F.q(a - 0.09, b + 0.09, z0 - 0.09, z1 + 0.09, fr, dk(fr, 0.35), 0.4) + F.q(a, b, z0, z1, g);
  s += poly([F.B(a, 0, z1), F.B(a + (b - a) * 0.55, 0, z1), F.B(a, 0, z0 + (z1 - z0) * 0.35)], lt(g, 0.14));
  const n = o.n ?? 2;
  for (let i = 1; i < n; i++) s += F.ln(a + ((b - a) * i) / n, z0, a + ((b - a) * i) / n, z1, fr, 0.9);
  if (o.bar) s += F.ln(a, z0 + (z1 - z0) * 0.7, b, z0 + (z1 - z0) * 0.7, fr, 0.8);
  return s;
}
const acUnit = (F, face, a, z, v = 0) => F.bx("steel", a, a + 0.85, v, v + 0.38, z, z + 0.62, { tone: "lo" }) + (() => { const [x, y] = F.B(a + 0.36, v + 0.38, z + 0.31); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="4.4" fill="#59616a" stroke="#8f979d" stroke-width=".5"/>`; })();

function awning(F, a, b, z, out, c1, c2, stripes = 8) {
  let s = "";
  for (let i = 0; i < stripes; i++) {
    const p = a + ((b - a) * i) / stripes, q = a + ((b - a) * (i + 1)) / stripes, c = i % 2 ? c2 : c1;
    s += poly([F.B(p, 0, z), F.B(q, 0, z), F.B(q, out, z - 0.75), F.B(p, out, z - 0.75)], c) + poly([F.B(p, out, z - 0.75), F.B(q, out, z - 0.75), F.B(q, out, z - 1.05), F.B(p, out, z - 1.05)], dk(c, 0.14));
  }
  s += poly([F.B(b, 0, z), F.B(b, out, z - 0.75), F.B(b, out, z - 1.05), F.B(b, 0, z - 0.3)], dk(c1, 0.35));
  return s + line([F.B(a, 0, z), F.B(a, out, z - 0.75), F.B(a, out, z - 1.05), F.B(b, out, z - 1.05), F.B(b, out, z - 0.75), F.B(b, 0, z), F.B(a, 0, z)], dk(c1, 0.55), 0.55);
}
function groundFloor(F, face, w, z1, m) {
  const c = MAT[m], kind = pick(["shop", "shop", "shop", "shutter", "glass"]);
  let s = "";
  const a = 0.35, b = w - 0.35;
  if (kind === "shutter") {
    s += F.q(a, b, 0.05, z1 - 0.9, tone(face, pick(["#9aa6ab", "#8798a5", "#b3a98f"]), 0), dk(c, 0.55), 0.5);
    for (let z = 0.35; z < z1 - 0.9; z += 0.27) s += F.ln(a, z, b, z, tone(face, "#66727a", 0), 0.45);
  } else if (kind === "glass") {
    s += F.q(a, b, 0.05, z1 - 0.9, tone(face, "#e7cf9d", 0), dk(c, 0.55), 0.5) + F.q(a + 0.15, a + (b - a) * 0.6, 0.6, z1 - 1.15, tone(face, "#f3e3bd", -0.05 + 0.05));
    for (const t of [0.33, 0.66]) s += F.ln(a + (b - a) * t, 0.05, a + (b - a) * t, z1 - 0.9, tone(face, "#5a4a3f", 0), 1.2);
    for (let i = 0; i < 5; i++) s += F.q(a + 0.5 + i * 0.7, a + 0.9 + i * 0.7, 0.6, 1 + rnd() * 0.9, tone(face, pick(["#b8694f", "#6b8a77", "#c79a55", "#7389a0"]), 0));
  } else {
    s += F.q(a, b, 0.05, z1 - 0.9, "#4a3b38", dk(c, 0.6), 0.5) + F.q(a + 0.1, b - 0.1, 1.9, z1 - 1, "#6b5145") + F.q(a + 0.3, b - 0.3, z1 - 1.25, z1 - 1.1, "#ffe9b0");
    for (let r = 0; r < 2; r++) for (let i = 0; i < Math.floor((b - a) / 0.52); i++) s += F.q(a + 0.15 + i * 0.52, a + 0.55 + i * 0.52, 0.5 + r * 0.95, 0.95 + r * 0.95 + rnd() * 0.3, pick(["#c0674b", "#d2a04f", "#7f9a68", "#7d93a8", "#d8c9a6", "#a56f7c"]));
    for (let i = 0; i < 3; i++) if (chance(0.75)) s += F.bx(pick(["wood", "blue", "green", "red"]), a + 0.2 + i * 1.15, a + 1.1 + i * 1.15, 0.15, 0.8, 0, 0.65, { tone: "lo" });
  }
  return s;
}
const SIGNC = ["#a5594c", "#456472", "#d6bd7c", "#e6e1d6", "#5b7160", "#83596a", "#4b5366"];
function signBand(F, face, w, z, name) {
  const c = pick(SIGNC), light = ["#d6bd7c", "#e6e1d6"].includes(c);
  return F.bx("dark", 0.3, w - 0.3, 0, 0.14, z, z + 0.86, { tone: "lo" }) + F.q(0.36, w - 0.36, z + 0.06, z + 0.8, tone(face, c, -0), "none", 0, 0.15) + F.tx(w / 2, z + 0.22, name, 0.56, light ? "#3a3036" : "#f7efdd", 0.16);
}
function shophouse({ face, u, w = 4.6, front, depth = 12, floors, m, style, roofM, detail = true, back = false }) {
  const F = frame(face, u, front), g = 4.1, fh = 3.25, top = g + floors * fh, c = MAT[m];
  const [x0, x1, y0, y1] = face === "y" ? [u, u + w, front - depth, front] : [front - depth, front, u, u + w];
  let s = box(m, x0, x1, y0, y1, 0, top, { tone: "hi", crease: "none" });
  // blank party wall on the visible side: stains, slab lines, few small windows
  const S = frame(face === "y" ? "x" : "y", face === "y" ? y0 : x0, face === "y" ? x1 : y1), sf = face === "y" ? "x" : "y";
  for (let i = 0; i < floors; i++) {
    const z = g + i * fh;
    s += S.ln(0, z, depth, z, tone(sf, c, 0.12), 0.5);
    if (chance(0.7)) s += windowAt(S, sf, depth * 0.24, depth * 0.24 + 0.9, z + 1.2, z + 2.2, { n: 1 });
    if (chance(0.45)) s += windowAt(S, sf, depth * 0.6, depth * 0.6 + 0.9, z + 1.2, z + 2.2, { n: 1 });
  }
  s += S.ln(depth - 0.5, 0, depth - 0.5, top - 0.6, tone(sf, c, 0.22), 1.4);
  // front
  if (!back) s += groundFloor(F, face, w, g, m);
  const fc = tone(face, c, 0), acc = tone(face, lt(c, 0.5), 0);
  for (let i = 0; i < floors; i++) {
    const z = g + i * fh, b = z + fh;
    s += F.ln(0, z, w, z, tone(face, c, 0.25), 0.55);
    if (back) {
      s += windowAt(F, face, 0.6, 1.5, z + 1.1, z + 2.3, { n: 1 }) + windowAt(F, face, w - 1.6, w - 0.6, z + 0.9, z + 2.4, { n: 2 });
      if (chance(0.5)) s += acUnit(F, face, w / 2 - 0.4, z + 0.5);
    } else if (style === "band") {
      s += windowAt(F, face, 0.35, w - 0.35, z + 1.05, z + 2.55, { n: 5, bar: true }) + F.bx(m, 0, w, 0, 0.75, b - 0.28, b - 0.08, { tone: "lo" });
      if (chance(0.5)) s += acUnit(F, face, 0.5 + rnd() * 2, z + 0.22);
    } else if (style === "balcony") {
      s += windowAt(F, face, 0.5, w * 0.55, z + 0.25, z + 2.55, { n: 2, bar: true }) + windowAt(F, face, w * 0.68, w - 0.45, z + 1.1, z + 2.45, { n: 1 });
      if (chance(0.6)) s += acUnit(F, face, w * 0.62, z + 0.2, 0.15);
      s += F.bx(m, 0.08, w - 0.08, 0, 1.05, z - 0.05, z + 0.14, { tone: "lo" });
      if (i % 2 === 0 || chance(0.5)) for (let p = 0.25; p < w; p += 0.27) s += F.ln(p, z + 0.14, p, z + 1.05, tone(face, "#4c4a50", 0), 0.6, 1.02);
      else s += F.bx(m, 0.08, w - 0.08, 0.95, 1.05, z + 0.14, z + 1.0, { tone: "lo" });
      s += F.ln(0.1, z + 1.06, w - 0.1, z + 1.06, tone(face, "#3d3b43", 0), 1.1, 1.02);
      if (chance(0.5)) for (let j = 0; j < 4; j++) { const [px, py] = F.B(0.5 + j * 0.45, 0.8, z + 1.15); s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(3 + rnd() * 2.6).toFixed(1)}" fill="${pick(["#7c9c5c", "#6a8a52", "#90ad69"])}" stroke="#4d6a3f" stroke-width=".4"/>`; }
    } else if (style === "fins") {
      const n = 3, st = (w - 0.4) / n;
      for (let j = 0; j < n; j++) s += windowAt(F, face, 0.4 + j * st, 0.4 + (j + 1) * st - 0.4, z + 0.9, z + 2.6, { n: 1, bar: true });
      if (i === floors - 1) for (let j = 0; j <= n; j++) s += F.bx(m, 0.08 + j * st, 0.26 + j * st, 0, 0.5, g + 0.1, top - 0.2, { tone: "lo" });
    } else if (style === "screen") {
      s += windowAt(F, face, 0.35, 1.35, z + 1, z + 2.5, { n: 1, bar: true }) + F.q(1.7, w - 0.4, z + 0.45, z + 2.85, tone(face, lt(c, 0.35), 0.06), tone(face, c, 0.4), 0.5);
      for (let r = 0; r < 6; r++) for (let q = 0; q < 6; q++) { const st = (w - 2.1 - 0.2) / 6; s += F.q(1.8 + q * st + 0.06, 1.8 + (q + 1) * st - 0.06, z + 0.55 + r * 0.38, z + 0.82 + r * 0.38, tone(face, c, 0.42)); }
      if (chance(0.5)) s += acUnit(F, face, 0.4, z + 0.25);
    } else {
      s += windowAt(F, face, 0.55, 1.75, z + 1, z + 2.5, { n: 2 }) + windowAt(F, face, w - 1.75, w - 0.55, z + 1, z + 2.5, { n: 2 });
      s += F.bx(m, 0.4, 1.9, 0, 0.4, z + 2.62, z + 2.74, { tone: "lo", crease: "none" }) + F.bx(m, w - 1.9, w - 0.4, 0, 0.4, z + 2.62, z + 2.74, { tone: "lo", crease: "none" });
      if (chance(0.55)) s += acUnit(F, face, w / 2 - 0.42, z + 0.25);
    }
  }
  if (!back) {
    if (chance(0.72)) { const p = pick([["#b0685a", "#e2dccd"], ["#64818d", "#e2dccd"], ["#6f866e", "#dfd9c8"], ["#bb935c", "#e4dcc9"], ["#7f858a", "#9a9fa2"]]); s += awning(F, 0.25, w - 0.25, g - 0.55, 1.5, tone(face, p[0]), tone(face, p[1])); }
    s += signBand(F, face, w, g - 0.35, NAMES[nameAt++ % NAMES.length]);
  }
  // roof with a real parapet: rim, inner walls, floor
  const rim = 0.22, dp = 0.75, inner = [pt(x0 + rim, y0 + rim, top), pt(x1 - rim, y0 + rim, top), pt(x1 - rim, y1 - rim, top), pt(x0 + rim, y1 - rim, top)];
  const rc = roofM ?? pick(["#b5b1a8", "#a8a6a1", "#bdb5a5", "#a3a9a6"]);
  s += poly(inner, dk(c, 0.2), dk(c, 0.5), 0.5);
  s += poly(clip([pt(x0 + rim, y0 + rim, top), pt(x1 - rim, y0 + rim, top), pt(x1 - rim, y0 + rim, top - dp), pt(x0 + rim, y0 + rim, top - dp)], inner), dk(c, 0.08));
  const fl = clip([pt(x0 + rim, y0 + rim, top - dp), pt(x1 - rim, y0 + rim, top - dp), pt(x1 - rim, y1 - rim, top - dp), pt(x0 + rim, y1 - rim, top - dp)], inner);
  s += poly(fl, rc, dk(rc, 0.35), 0.45);
  add("filler", x0, x1, y0, y1 + (face === "y" ? 1.5 : 0), 0, top, s); if (face === "x") items.at(-1).b[1] = x1 + 1.5;
  if (detail) roofStuff(x0 + 0.35, x1 - 0.35, y0 + 0.35, y1 - 0.35, top - dp + 0.75, m);
}
let clipAt = 0;
function roofStuff(x0, x1, y0, y1, z, m) {
  const from = items.length, e = 0.13, near = [pt(x0 - e, y1 + e, z), pt(x1 + e, y1 + e, z), pt(x1 + e, y0 - e, z)], id = "r" + clipAt++;
  roofParts(x0, x1, y0, y1, z, m);
  const cp = `<clipPath id="${id}"><path d="${K.pathOf([...near, [near[2][0], near[2][1] - 300], [near[0][0], near[0][1] - 300]], true)}"/></clipPath>`;
  items.slice(from).forEach((i, n) => (i.svg = (n ? "" : cp) + `<g clip-path="url(#${id})">${i.svg}</g>`));
}
function roofParts(x0, x1, y0, y1, z, m) {
  // three slots from the back to the front, so nothing overlaps
  const along = y1 - y0 > x1 - x0, n = 3, len = (along ? y1 - y0 : x1 - x0) / n, used = [];
  for (let i = 0; i < n; i++) {
    const [a0, a1, b0, b1] = along ? [x0, x1, y0 + i * len, y0 + (i + 1) * len] : [x0 + i * len, x0 + (i + 1) * len, y0, y1];
    const w = a1 - a0, d = b1 - b0, k = pick(["stair", "tank", "shed", "ac", "plants", "laundry", "tank", "shed"].filter((q) => !used.includes(q))); used.push(k);
    if (k === "stair") {
      const s = box(m, a0 + 0.1, a0 + 2.7, b0 + 0.3, b0 + 3, z - 0.75, z + 1.9, { tone: "mid" }) + R(a0 + 2.7, b0 + 1, b0 + 1.9, z - 0.7, z + 1.3, "#5d5450", "#3a3338", 0.4) + box("tin", a0 - 0.1, a0 + 2.95, b0 + 0.1, b0 + 3.2, z + 1.9, z + 2.05, { tone: "lo" });
      add("filler", a0 + 0.05, a0 + 2.75, b0 + 0.25, b0 + 3.05, z, z + 2.05, s);
    } else if (k === "tank") {
      const q = chance(0.5) ? 2 : 1; for (let j = 0; j < q; j++) { const cx = a0 + 0.95 + j * 1.75, cy = b0 + d / 2;
        let s = box("dark", cx - 0.6, cx + 0.6, cy - 0.6, cy + 0.6, z - 0.75, z - 0.2, { tone: "lo" }) + cyl(chance(0.7) ? "steel" : "blue", cx, cy, 0.78, z - 0.2, z + 1.55);
        for (const h of [0.2, 0.65, 1.1]) s += line([...Array(13)].map((_, t) => { const an = (-45 + t * 15) * Math.PI / 180; return pt(cx + 0.78 * Math.cos(an), cy + 0.78 * Math.sin(an), z + h); }), "#7b858c", 0.5);
        s += cyl("steel", cx, cy, 0.25, z + 1.55, z + 1.72, "lo"); add("filler", cx - 0.78, cx + 0.78, cy - 0.78, cy + 0.78, z, z + 1.75, s); }
    } else if (k === "shed") {
      const c = pick([MAT.tin, MAT.rust, "#7a9a93", MAT.blue]), e = b1 - 0.15, f = b0 + 0.15; let s = "";
      for (const [px, py] of [[a0 + 0.12, e - 0.1], [a1 - 0.12, f + 0.1], [a1 - 0.12, e - 0.1]]) s += line([pt(px, py, z - 0.75), pt(px, py, z + 1.6 + 0.7 * (e - py) / (e - f))], "#56565c", 1.3);
      s += poly([pt(a0, f, z + 2.3), pt(a1, f, z + 2.3), pt(a1, e, z + 1.6), pt(a0, e, z + 1.6)], lt(c, 0.12), dk(c, 0.55), 0.6);
      for (let q = a0 + 0.35; q < a1; q += 0.35) s += line([pt(q, f, z + 2.3), pt(q, e, z + 1.6)], dk(c, 0.2), 0.5);
      s += poly([pt(a0, e, z + 1.6), pt(a1, e, z + 1.6), pt(a1, e, z + 1.48), pt(a0, e, z + 1.48)], dk(c, 0.3));
      add("filler", a0, a1, f, e, z, z + 2.3, s);
    } else if (k === "ac") {
      let s = ""; for (let j = 0; j < 3; j++) if (w > 1 + j * 1.2) s += frameAc(a0 + 0.3 + j * 1.2, b0 + d / 2, z - 0.7); add("filler", a0, a1, b0 + d / 2 - 0.5, b0 + d / 2 + 0.5, z, z + 0.4, s);
    } else if (k === "plants") {
      let s = ""; for (let j = 0; j < 7; j++) { const px = a0 + 0.4 + rnd() * (w - 0.8), py = b0 + 0.4 + (j / 7) * (d - 0.8); s += box("rust", px - 0.2, px + 0.2, py - 0.2, py + 0.2, z - 0.75, z - 0.35, { tone: "lo" }) + ball(px, py, z - 0.05, 0.3 + rnd() * 0.18, pick(["#7c9c5c", "#6a8a52", "#93ae6c"]), "#4d6a3f", 0.5); } add("filler", a0, a1, b0, b1, z, z + 0.5, s);
    } else {
      let s = ""; const py = b0 + d / 2; s += line([pt(a0 + 0.2, py, z - 0.7), pt(a0 + 0.2, py, z + 1.2)], "#66666c", 1) + line([pt(a1 - 0.2, py, z - 0.7), pt(a1 - 0.2, py, z + 1.2)], "#66666c", 1) + line([pt(a0 + 0.2, py, z + 1.15), pt(a1 - 0.2, py, z + 1.15)], "#66666c", 0.6);
      for (let q = a0 + 0.45; q < a1 - 0.9; q += 0.72) s += L(py, q, q + 0.56, z + 1.1 - 0.7 - rnd() * 0.5, z + 1.1, pick(["#d9d3c6", "#b8695a", "#6f8da3", "#d5b368", "#8a9d7c", "#c7a0a8"]), "#4f4a52", 0.35);
      add("filler", a0, a1, py - 0.1, py + 0.1, z, z + 1.2, s);
    }
  }
}
const frameAc = (x, y, z) => box("steel", x, x + 0.95, y - 0.4, y + 0.4, z, z + 0.85, { tone: "lo" }) + (() => { const [a, b] = pt(x + 0.45, y + 0.4, z + 0.42); return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="4.4" ry="5.6" fill="#59616a" stroke="#9aa1a6" stroke-width=".5"/>`; })();

// ---------- hero: a grocer whose upper floors are an open fridge ----------
function hero() {
  const X0 = -11, Y0 = -11, g = 4.8;
  let s = box("cream", X0, 0, Y0, 0, 0, g, { tone: "hi" });
  // shop floor, open on both streets
  for (const face of ["y", "x"]) {
    const F = frame(face, face === "y" ? X0 : Y0, 0);
    s += F.q(0.5, 10.5, 0.05, 3.7, "#54433c", "#3a2f2f", 0.8) + F.q(0.6, 10.4, 0.1, 3.6, tone(face, "#a98258")) + F.q(0.6, 10.4, 0.1, 1.7, tone(face, "#7f5f48")) + F.q(0.8, 10.2, 3.25, 3.42, "#fff0bf");
    for (let i = 0; i < 13; i++) s += F.q(0.75 + i * 0.74, 1.35 + i * 0.74, 0.95, 1.4 + rnd() * 0.2, pick(["#d9c8a4", "#c98f55", "#93a872", "#b9695a"]), "#54433c", 0.3);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) { const h = 0.32 + rnd() * 0.28; s += F.q(0.75 + i * 0.53, 1.17 + i * 0.53, 1.78 + r * 0.72, 1.78 + h + r * 0.72, pick(["#d5644c", "#e3b04e", "#86a767", "#83a3b8", "#ecdcb6", "#b97886"]), "#54433c", 0.3); }
    s += F.ln(0.6, 1.76, 10.4, 1.76, "#c49a6c", 1.4) + F.ln(0.6, 2.48, 10.4, 2.48, "#c49a6c", 1.4);
    for (const u of [3.65, 7.1]) s += F.bx("cream", u, u + 0.3, -0.05, 0.05, 0, 3.7, { tone: "lo" });
    const cr = [["orange", "#e08e45"], ["leaf", "#8db163"], ["red", "#cf5745"], ["yellow", "#e6c058"], ["leaf", "#a5bf72"], ["purple", "#7a5a8c"]];
    for (let i = 0; i < 6; i++) { const u = 0.8 + i * 1.55 + (i > 2 ? 0.4 : 0), [, c] = cr[(i + (face === "x" ? 3 : 0)) % 6]; if (face === "x" && (i === 2 || i === 3)) continue;
      s += F.bx("wood", u, u + 1.25, 0.1, 1.0, 0, 0.75, { tone: "mid" }); for (let q = 0; q < 12; q++) { const [px, py] = F.B(u + 0.17 + (q % 4) * 0.3, 0.27 + Math.floor(q / 4) * 0.28, 0.86); s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.1" fill="${c}" stroke="${dk(c, 0.45)}" stroke-width=".45"/>`; } }
    s += awning(F, 0.1, 10.9, 4.55, 2.0, tone(face, "#6fae8c"), tone(face, "#f4eedd"), 14);
  }
  add("hero", X0, 1.6, Y0, 1.6, 0, g, s);
  // fridge body
  const z0 = 5.1, zt = 31, A = -11.3, o = 0.3; // front plane x = o
  let f = box("fridge", A + 0.35, o - 0.35, A + 0.35, o - 0.35, g, z0, { r: 0.9, tone: "lo" }) + box("fridge", A, o, A, o, z0, zt, { r: 1.1, tone: "hi", crease: "lo" });
  const a = A + 1.3, b = o - 1.3, c0 = 6.3, c1 = 23.2, back = o - 6; // opening on the +x face
  const open = [pt(o, a, c0), pt(o, b, c0), pt(o, b, c1), pt(o, a, c1)];
  f += `<clipPath id="cold"><path d="${K.pathOf(open, true)}"/></clipPath>` + poly([pt(o, a - 0.28, c0 - 0.28), pt(o, b + 0.28, c0 - 0.28), pt(o, b + 0.28, c1 + 0.28), pt(o, a - 0.28, c1 + 0.28)], "#dfe5dc", "#5b7568", 0.7);
  let n = R(back, a, b, c0 - 3, c1 + 4, "url(#cold1)") + poly([pt(o, a, c0), pt(back, a, c0), pt(back, a, c1 + 4), pt(o, a, c1 + 4)], "#dbeaea") + T(c0, back, o, a, b, "#d3e2e2");
  for (let z = c0 + 1.2; z < c1; z += 0.8) n += line([pt(back, a, z), pt(back, b, z)], "#dfeeee", 0.7);
  const tag = (x, y, z, str, c) => { const [px, py] = pt(x, y, z), w = str.length * 6.4 + 9; return `<g><rect x="${(px - w / 2).toFixed(1)}" y="${(py - 7.5).toFixed(1)}" width="${w}" height="15" rx="7.5" fill="${c}" stroke="#fffaf0" stroke-width="1.3"/><text x="${px.toFixed(1)}" y="${(py + 3.7).toFixed(1)}" font-size="10" font-weight="700" fill="#fff" text-anchor="middle">${str}</text></g>`; };
  const RED = "#cc3d3a", AMB = "#d28a2c", GRN = "#4f8f69";
  const carton = (x, y, z, m, h = 2.6) => box("shell", x - 0.75, x + 0.75, y - 0.75, y + 0.75, z, z + h) + L(y + 0.75, x - 0.75, x + 0.75, z + 0.5, z + 1.5, MAT[m]) + R(x + 0.75, y - 0.75, y + 0.75, z + 0.5, z + 1.5, dk(MAT[m], 0.2)) + poly([pt(x - 0.75, y + 0.75, z + h), pt(x + 0.75, y + 0.75, z + h), pt(x + 0.75, y, z + h + 0.8), pt(x - 0.75, y, z + h + 0.8)], "#fbfaf3", "#7d8a88", 0.5) + poly([pt(x + 0.75, y - 0.75, z + h), pt(x + 0.75, y + 0.75, z + h), pt(x + 0.75, y, z + h + 0.8)], "#cfd5d0", "#7d8a88", 0.5);
  const jar = (x, y, z, c, r = 0.65, h = 1.5) => { MAT[c]; return cyl(c, x, y, r, z, z + h) + cyl("dark", x, y, r * 0.88, z + h, z + h + 0.28, "lo"); };
  const bottle = (x, y, z, c, h = 2.2) => cyl(c, x, y, 0.42, z, z + h) + cyl(c, x, y, 0.18, z + h, z + h + 0.75) + cyl("red", x, y, 0.22, z + h + 0.75, z + h + 0.98, "lo");
  const fruit = (x, y, z, r, c) => ball(x, y, z + r, r, c, dk(c, 0.5), 0.6) + ball(x - 0.1, y + 0.18, z + r * 1.25, r * 0.48, lt(c, 0.26));
  const tub = (x0, x1, y0, y1, z, m) => box(m, x0, x1, y0, y1, z, z + 1) + box("shell", x0 - 0.08, x1 + 0.08, y0 - 0.08, y1 + 0.08, z + 1, z + 1.22);
  const lettuce = (x, y, z) => { let q = ""; for (const [dx, dz, r, c] of [[-0.5, 0.6, 0.62, "#739a55"], [0.45, 0.55, 0.62, "#7fa55e"], [0, 1, 0.66, "#8fb56b"], [0.05, 0.55, 0.55, "#a9c983"], [0.02, 0.62, 0.32, "#c4dba0"]]) q += ball(x, y - dx, z + dz, r, c, "#55783f", 0.5); return q; };
  const ys = [a + 1.1, a + 2.9, a + 4.7, a + 6.5, a + 7.6], xf = o - 1.4, sh = [c0, c0 + 4.35, c0 + 8.3, c0 + 12.3];
  const shelf = (z) => box("shell", back, o - 0.25, a, b, z - 0.22, z, { tone: "lo" }) + R(o - 0.25, a, b, z - 0.22, z, "#b9d6d8", "#6f9094", 0.5);
  // bottom drawer
  n += shelf(sh[0] + 0.02) + fruit(xf - 1.6, a + 1.5, sh[0], 0.85, "#d9744f") + fruit(xf - 1.4, a + 3.4, sh[0], 0.85, "#e0a04a") + fruit(xf - 1.5, a + 5.3, sh[0], 0.85, "#cf5745") + fruit(xf - 1.4, a + 7, sh[0], 0.8, "#8db163");
  n += lettuce(xf - 0.2, a + 1.3, sh[0]) + fruit(xf, a + 3, sh[0], 0.75, "#cf5745") + fruit(xf, a + 4.5, sh[0], 0.75, "#e3b34f") + lettuce(xf - 0.1, a + 6.7, sh[0]);
  n += poly([pt(o - 0.2, a, c0), pt(o - 0.2, b, c0), pt(o - 0.2, b, c0 + 1.15), pt(o - 0.2, a, c0 + 1.15)], "#e9f4f4", "#7fa0a3", 0.8, ' fill-opacity=".55"') + R(o - 0.2, a + 3.2, b - 3.2, c0 + 0.75, c0 + 0.95, "#8fb0b2");
  n += shelf(sh[1]) + tub(xf - 3, xf - 1.6, ys[0] - 0.7, ys[1], sh[1], "orange") + bottle(xf - 2, ys[2], sh[1], "leaf") + bottle(xf - 2, ys[3], sh[1], "rust") + tub(xf - 0.9, xf + 0.7, ys[0] - 0.7, ys[1] + 0.2, sh[1], "pink") + tub(xf - 0.8, xf + 0.6, ys[0] - 0.55, ys[1], sh[1] + 1.22, "yellow") + jar(xf, ys[2] + 0.1, sh[1], "red") + carton(xf, ys[3] + 0.4, sh[1], "blue", 2.3);
  n += shelf(sh[2]) + jar(xf - 2, ys[0], sh[2], "yellow") + bottle(xf - 2, ys[1], sh[2], "red") + jar(xf - 2, ys[3], sh[2], "purple") + carton(xf - 0.1, ys[0] + 0.2, sh[2], "red") + lettuce(xf, ys[2] - 0.2, sh[2]);
  n += box("wood", xf - 0.9, xf + 0.5, ys[2] + 1, ys[4] + 0.6, sh[2], sh[2] + 0.55); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const [px, py] = pt(xf - 0.5 + r * 0.6, ys[2] + 1.35 + i * 0.62, sh[2] + 0.72); n += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="4.6" ry="5.8" fill="#ecd3b0" stroke="#a8815c" stroke-width=".6"/>`; }
  n += shelf(sh[3]) + jar(xf - 1.8, ys[1], sh[3], "leaf") + jar(xf - 1.8, ys[3], sh[3], "orange") + cyl("shell", xf, ys[1] - 0.4, 1.35, sh[3], sh[3] + 0.2) + cyl("pink", xf, ys[1] - 0.4, 1.12, sh[3] + 0.2, sh[3] + 1.3) + cyl("shell", xf, ys[1] - 0.4, 1.12, sh[3] + 1.3, sh[3] + 1.55, "lo") + [0, 1, 2, 3, 4].map((i) => fruit(xf + 0.7 * Math.cos(i * 1.26), ys[1] - 0.4 + 0.7 * Math.sin(i * 1.26), sh[3] + 1.5, 0.2, "#c8473f")).join("") + bottle(xf, ys[3] - 0.4, sh[3], "green", 1.9) + jar(xf, ys[4] + 0.1, sh[3], "purple", 0.55, 1.2);
  n += poly([pt(o, a, c1), pt(o, b, c1), pt(o, b, c1 - 0.5), pt(o, a, c1 - 0.5)], "#fff6d6");
  f += `<g clip-path="url(#cold)">${n}</g>` + poly(open, "none", "#5b7568", 0.8);
  f += tag(o, ys[0] + 0.3, sh[2] + 1.5, "TODAY", RED) + tag(o, ys[1] - 0.6, sh[1] + 1.35, "2 DAYS", AMB) + tag(o, ys[3] + 0.4, sh[1] + 1.1, "9 DAYS", GRN) + tag(o, ys[1] - 0.2, sh[3] + 0.75, "3 DAYS", AMB);
  // freezer door, closed
  f += R(o, A + 0.85, o - 0.85, 24.3, zt - 0.7, dk(MAT.fridge, 0.24), "#4a6457", 0.8) + box("steel", o, o + 0.4, o - 2.1, o - 1.7, 25, 28.4) + R(o, A + 1.6, A + 4.4, 28.6, 29.3, "#dfe5dc", "#5b7568", 0.5);
  // left side: magnet letters, a shopping list, a calendar with one red day
  const cols = ["#cc5a47", "#dda640", "#4f86a0", "#6d9457", "#8b64a3", "#d47a3e"];
  [..."PUKPUI"].forEach((ch, i) => { const x = A + [1.9, 3.6, 5.4, 7.05, 8.65, 9.85][i], z = 26.2 + [0.15, -0.2, 0.25, -0.1, 0.2, -0.1][i]; f += text("left", [x + 0.09, o], z - 0.09, ch, 2.35, "#5c7d6c", { weight: 800 }) + text("left", [x, o], z, ch, 2.35, cols[i], { weight: 800 }); });
  f += L(o, A + 1.6, A + 6.6, 17.3, 24, "#6d8f7e") + L(o, A + 1.5, A + 6.5, 17.5, 24.2, "#fbf6ea", "#5b7568", 0.6) + L(o, A + 1.5, A + 6.5, 23, 24.2, "#cc5a47");
  for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) { const i = r * 6 + q, hot = i === 14, soon = i > 14 && i < 18; f += L(o, A + 1.8 + q * 0.76, A + 2.36 + q * 0.76, 21.8 - r * 0.98, 22.52 - r * 0.98, hot ? "#cc3d3a" : soon ? "#e2b257" : i < 14 ? "#e4dccb" : "#a9cbb6"); }
  f += L(o, A + 7.4, A + 10, 19.6, 23.9, "#6d8f7e") + L(o, A + 7.3, A + 9.9, 19.8, 24.1, "#f6df8f", "#8a7440", 0.5); for (let i = 0; i < 6; i++) f += L(o, A + 7.7, A + 9.5 - (i % 3) * 0.4, 23 - i * 0.5, 23.12 - i * 0.5, "#8a7440"); f += ball(A + 8.6, o, 23.9, 0.17, "#cc5a47", "#7a352c");
  f += L(o, A + 7.0, A + 9.7, 15, 18, "#fffaf0", "#5b7568", 0.6) + L(o, A + 7.2, A + 9.5, 15.7, 17.8, "#9cc3cf") + poly([pt(A + 7.2, o, 15.7), pt(A + 8.2, o, 17), pt(A + 9, o, 16.2), pt(A + 9.5, o, 16.8), pt(A + 9.5, o, 15.7)], "#7da06b");
  for (const [x, z, c] of [[1.9, 14.8, "#dda640"], [3.4, 13.4, "#8b64a3"], [5.2, 15.1, "#cc5a47"]]) f += ball(A + x, o, z, 0.36, c, dk(c, 0.5), 0.6);
  for (let z = 6.6; z < 9.5; z += 0.42) f += L(o, A + 2.4, o - 2.4, z, z + 0.16, dk(MAT.fridge, 0.3));
  add("hero", A, o, A, o, g, zt, f);
  // the open door: its inside faces us
  const dx = 8.8, t = 0.9, dy = A + 1.28; let d = [c0 + 1.2, c1 - 1.6].map((z) => cyl("steel", o + 0.16, dy + 0.12, 0.2, z, z + 1.1)).join("") + box("fridge", o, o + dx, dy - t, dy, c0 - 0.5, c1 + 0.6, { r: 0.3, tone: "hi" }) + L(dy, o + 0.55, o + dx - 0.45, c0, c1 + 0.1, "#eef4ee", "#6d8f7e", 0.7);
  for (const [i, z] of [c0 + 0.6, c0 + 5, c0 + 9.4, c0 + 13.4].entries()) {
    const y = dy + 0.45; const row = [["bottle", "leaf"], ["bottle", "orange"], ["jar", "red"], ["bottle", "shell"], ["jar", "yellow"], ["bottle", "red"], ["jar", "leaf"], ["bottle", "blue"]];
    d += box("shell", o + 1.5, o + dx - 0.7, dy, dy + 0.85, z - 0.15, z, { tone: "lo" });
    for (let j = 0; j < 5; j++) { const [k, c] = row[(j + i * 3) % 8], x = o + 2.15 + j * 1.35; d += k === "bottle" ? bottle(x, y, z, c, i ? 1.5 : 2.1) : jar(x, y, z, c, 0.5, 1.2); }
    d += L(dy + 0.85, o + 1.5, o + dx - 0.7, z - 0.15, z + 0.75, "#cfe3e2", "#6f9094", 0.6).replace("/>", ' fill-opacity=".72"/>') + poly([pt(o + dx - 0.7, dy, z - 0.15), pt(o + dx - 0.7, dy + 0.85, z - 0.15), pt(o + dx - 0.7, dy + 0.85, z + 0.75), pt(o + dx - 0.7, dy, z + 0.75)], "#a9c6c6", "#6f9094", 0.5);
  }
  add("hero", o, o + dx, dy - t, dy + 0.85, c0 - 0.5, c1 + 0.6, d);
  // mascot on the roof
  const raw0 = 0, raw = readFileSync(new URL("../assets/pukpui.svg", import.meta.url), "utf8").replace('stroke="#E3DACB" stroke-width="1.5"', 'stroke="#a99c89" stroke-width=".6"').replaceAll('stroke-width="1.5"', 'stroke-width=".7"').replace('<circle cx="60" cy="74" r="37" fill="#FFFDF8"/>', '<circle cx="60" cy="74" r="37" fill="#FFFDF8"/><defs><radialGradient id="s" cx=".34" cy=".28" r=".85"><stop offset=".5" stop-color="#8f8778" stop-opacity="0"/><stop offset="1" stop-color="#8f8778" stop-opacity=".62"/></radialGradient></defs><circle cx="60" cy="74" r="44" fill="url(#s)"/><g fill="none" stroke="#c9bdaa" stroke-width=".7" stroke-linecap="round"><path d="M34 88q4 4 8 1M80 92q4 3 8-1M44 100q4 4 8 1M70 104q4 3 8-1M84 70q3 3 6 0M31 76q3 3 6 0M56 50q4 3 8 0M76 52q4 3 7 0"/></g><path d="M66 36.2 76 35 63 9Z" fill="#62BD8E" opacity=".55"/>'), [mx, my] = pt(-5.5, -5.5, zt), sz = 232;
  const sh1 = `<ellipse cx="${mx.toFixed(1)}" cy="${(my + 2).toFixed(1)}" rx="66" ry="30" fill="#4c6b5b" opacity=".35"/>`;
  add("hero", -9, -2, -9, -2, zt, zt + 9, sh1 + `<image href="data:image/svg+xml;base64,${Buffer.from(raw).toString("base64")}" x="${(mx - sz / 2).toFixed(1)}" y="${(my - sz * 0.8).toFixed(1)}" width="${sz}" height="${sz}"/>`);
}

// ---------- street things ----------
function tree(x, y, h = 6.5, r = 2.5, c = ["#5d7d4a", "#75975a", "#93b06f"]) {
  const [tx, ty] = pt(x, y, 0); let s = `<ellipse cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" rx="${r * 15}" ry="${r * 7.6}" fill="#3e4347" opacity=".2"/>`;
  { const w = 5 + r, top = ty - h * 0.62 * 16.1; s += `<ellipse cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" rx="${(w * 2).toFixed(1)}" ry="${w.toFixed(1)}" fill="#7b6a55" stroke="#5a4c40" stroke-width=".6"/><path d="M${(tx - w).toFixed(1)} ${(ty + 1.5).toFixed(1)}Q${(tx - 3.6).toFixed(1)} ${(ty - 3).toFixed(1)} ${(tx - 3).toFixed(1)} ${(ty - 14).toFixed(1)}L${(tx - 2.4).toFixed(1)} ${top.toFixed(1)}h4.8L${(tx + 3).toFixed(1)} ${(ty - 14).toFixed(1)}Q${(tx + 3.6).toFixed(1)} ${(ty - 3).toFixed(1)} ${(tx + w).toFixed(1)} ${(ty + 1.5).toFixed(1)}Q${tx.toFixed(1)} ${(ty + 4.5).toFixed(1)} ${(tx - w).toFixed(1)} ${(ty + 1.5).toFixed(1)}z" fill="#7a6251" stroke="#40332f" stroke-width=".6"/><path d="M${(tx + 0.6).toFixed(1)} ${top.toFixed(1)}L${(tx + 3).toFixed(1)} ${(ty - 14).toFixed(1)}Q${(tx + 3.6).toFixed(1)} ${(ty - 3).toFixed(1)} ${(tx + w).toFixed(1)} ${(ty + 1.5).toFixed(1)}L${(tx + 1).toFixed(1)} ${(ty + 2.5).toFixed(1)}z" fill="#5e4a3e"/>`; }
  for (const q of [-1, 1]) s += line([pt(x, y, h * 0.42), pt(x + q * r * 0.4, y - q * r * 0.4, h * 0.74)], "#5e4a3f", 2.2);
  const bl = [-1, 0, 1].map((q) => { const [a, b] = pt(x + q * r * 0.42, y - q * r * 0.42, h * 0.8); return [a, b, r * 7.4]; }); for (let i = 0; i < 19; i++) { const an = rnd() * 6.283, q = Math.sqrt(rnd()) * r; bl.push([tx + Math.cos(an) * q * 17, ty - h * 16.1 * 0.86 + Math.sin(an) * q * 9.5, (0.26 + rnd() * 0.24) * r * 13]); }
  bl.sort((a, b) => a[1] - b[1]);
  const cs = (dx, dy, k, f, st) => bl.map(([a, b, q]) => `<circle cx="${(a + dx).toFixed(1)}" cy="${(b + dy).toFixed(1)}" r="${(q * k).toFixed(1)}" fill="${f}"${st ? ` stroke="${st}" stroke-width="1.1"` : ""}/>`).join("");
  s += cs(0, 0, 1, c[0], dk(c[0], 0.45)) + cs(0, 0, 0.97, c[0]) + cs(-2, -4, 0.76, c[1]) + bl.filter((_, i) => i % 2).map(([a, b, q]) => `<circle cx="${(a - 5).toFixed(1)}" cy="${(b - 8).toFixed(1)}" r="${(q * 0.42).toFixed(1)}" fill="${c[2]}"/>`).join("");
  for (let i = 0; i < 16; i++) { const [a, b, q] = pick(bl); s += `<circle cx="${(a + (rnd() - 0.5) * q * 1.4).toFixed(1)}" cy="${(b + (rnd() - 0.6) * q * 1.2).toFixed(1)}" r="1.1" fill="${pick([c[2], lt(c[2], 0.3), dk(c[0], 0.15)])}"/>`; }
  add("tree", x - 0.4, x + 0.4, y - 0.4, y + 0.4, 0, h, s);
}
function palm(x, y, h = 7) {
  const [tx, ty] = pt(x, y, 0), [a, b] = pt(x, y, h); let s = `<ellipse cx="${tx}" cy="${ty}" rx="22" ry="11" fill="#3e4347" opacity=".2"/>` + line([[tx, ty], [tx + 3, (ty + b) / 2], [a, b]], "#4d3f38", 4.6) + line([[tx, ty], [tx + 3, (ty + b) / 2], [a, b]], "#8b7564", 3.2);
  for (let i = 0; i < 11; i++) { const an = (i / 11) * 6.283 + 0.2, q = 32 + rnd() * 8, ex = a + Math.cos(an) * q, ey = b + Math.sin(an) * q * 0.55 + 9, mx = a + Math.cos(an) * q * 0.55, my = b + Math.sin(an) * q * 0.4 - 11, c = pick(["#5f8449", "#76995a", "#89aa66"]);
    s += `<path d="M${a.toFixed(1)} ${b.toFixed(1)}Q${mx.toFixed(1)} ${(my - 3).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${mx.toFixed(1)} ${(my + 7).toFixed(1)} ${a.toFixed(1)} ${b.toFixed(1)}z" fill="${c}" stroke="#3f5a35" stroke-width=".6"/>`; }
  add("tree", x - 0.3, x + 0.3, y - 0.3, y + 0.3, 0, h, s);
}
function bush(x, y, r = 0.8) { let s = ""; const [a, b] = pt(x, y, 0); for (const [dx, dy, q, c] of [[-0.55, -0.25, 0.7, "#5f8449"], [0.5, -0.2, 0.72, "#6a8f50"], [0, -0.5, 0.8, "#7da05d"], [-0.1, -0.68, 0.42, "#97b574"]]) s += `<circle cx="${(a + dx * r * 17).toFixed(1)}" cy="${(b + dy * r * 17).toFixed(1)}" r="${(q * r * 13).toFixed(1)}" fill="${c}" ${c === "#97b574" ? "" : 'stroke="#466238" stroke-width=".6"'}/>`; add("tree", x - 0.3, x + 0.3, y - 0.3, y + 0.3, 0, 1, s); }
const GREENS = [["#5d7d4a", "#75975a", "#93b06f"], ["#4f7148", "#668a55", "#83a568"], ["#6b8748", "#86a058", "#a5ba70"], ["#567a56", "#6f9468", "#8fb081"]];
function grove(x0, x1, y0, y1, gap, h, skip = () => false) { let i = 0; for (let y = y0; y < y1; y += gap) { i++; for (let x = x0 + (i % 2) * gap / 2; x < x1; x += gap) { const a = x + (rnd() - 0.5) * gap * 0.55, b = y + (rnd() - 0.5) * gap * 0.55, [sx, sy] = pt(a, b); if (skip(a, b) || sx < VX - 60 || sx > VX + W + 60 || sy < VY - 40 || sy > VY + H + 140) continue; if (chance(0.12)) palm(a, b, h * 1.1); else tree(a, b, h * (0.78 + rnd() * 0.5), 2.3 + rnd() * 1.1, pick(GREENS)); } } }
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
function pole(x, y) { add("prop", x - 0.14, x + 0.14, y - 0.14, y + 0.14, 0, 10.2, box("conc", x - 0.14, x + 0.14, y - 0.14, y + 0.14, 0, 10, { tone: "mid" }) + line([pt(x, y - 0.9, 9.4), pt(x, y + 0.9, 9.4)], "#5a5a60", 2.4) + line([pt(x, y - 0.7, 8.5), pt(x, y + 0.7, 8.5)], "#5a5a60", 1.8) + box("tin", x + 0.14, x + 0.6, y - 0.25, y + 0.25, 6.6, 7.6, { tone: "mid" })); }
function wires(p, q, dir) { let s = ""; for (const [z, off, sag] of [[9.45, -0.85, 0.5], [9.45, 0, 0.55], [9.45, 0.85, 0.45], [8.55, 0.3, 0.7], [8.4, 0.35, 0.85], [8.25, 0.3, 0.95], [8.1, 0.25, 1.1]]) s += line([...Array(13)].map((_, i) => { const t = i / 12, a = p[0] + (q[0] - p[0]) * t, b = p[1] + (q[1] - p[1]) * t, d = z - sag * 4 * t * (1 - t); return dir === "x" ? pt(a, b + off, d) : pt(a + off, b, d); }), "#2e2d36", 0.75, ' opacity=".72"'); add("prop", Math.min(p[0], q[0]) + 0.2, Math.max(p[0], q[0]) + (dir === "x" ? -0.2 : 0.4), Math.min(p[1], q[1]) + (dir === "x" ? -0.05 : 0.2), Math.max(p[1], q[1]) + (dir === "x" ? 0.05 : -0.2), 7.1, 9.5, s); }

// ---------- elevated line ----------
const VY0 = -45, VY1 = -36;
function viaduct() {
  for (let x = -121; x < 80; x += 17) add("via", x, x + 2.4, VY0 + 3.2, VY1 - 3.2, 0, 11.2, box("conc", x, x + 2.4, VY0 + 3.2, VY1 - 3.2, 0, 9.4, { r: 0.5, tone: "hi" }) + poly([pt(x, VY1 - 3.2, 9.4), pt(x + 2.4, VY1 - 3.2, 9.4), pt(x + 2.4, VY1 - 1.5, 11.2), pt(x, VY1 - 1.5, 11.2)], MAT.conc, dk(MAT.conc, 0.5)) + poly([pt(x + 2.4, VY0 + 3.2, 9.4), pt(x + 2.4, VY1 - 3.2, 9.4), pt(x + 2.4, VY1 - 1.5, 11.2), pt(x + 2.4, VY0 + 1.5, 11.2)], dk(MAT.conc, 0.3), dk(MAT.conc, 0.6)));
  const c = MAT.conc, X0 = -130, X1 = 90; let s = poly([pt(X0, VY1 - 1.6, 11.2), pt(X1, VY1 - 1.6, 11.2), pt(X1, VY1 - 0.2, 12.4), pt(X0, VY1 - 0.2, 12.4)], dk(c, 0.36), dk(c, 0.6)) + T(12.9, X0, X1, VY0, VY1, "#8d8b88");
  for (const y of [-43.4, -41.9, -39.1, -37.6]) s += line([pt(X0, y, 12.95), pt(X1, y, 12.95)], "#54545b", 1.3);
  for (let x = X0; x < X1; x += 1.1) for (const y of [-42.65, -38.35]) s += line([pt(x, y - 0.95, 12.92), pt(x, y + 0.95, 12.92)], "#6d6b6b", 1);
  s += poly([pt(X0, VY0, 14), pt(X1, VY0, 14), pt(X1, VY0, 12.9), pt(X0, VY0, 12.9)], dk(c, 0.1), dk(c, 0.5)); add("via", X0, X1, VY0, VY1 - 0.3, 11.2, 12.9, s);
  let w = poly([pt(X0, VY1 - 0.25, 14), pt(X1, VY1 - 0.25, 14), pt(X1, VY1, 14), pt(X0, VY1, 14)], lt(c, 0.4)) + L(VY1, X0, X1, 12.3, 14, c, dk(c, 0.5)); for (let x = X0; x < X1; x += 2.6) w += line([pt(x, VY1, 12.3), pt(x, VY1, 14)], dk(c, 0.22), 0.6); w += line([pt(X0, VY1, 12.75), pt(X1, VY1, 12.75)], dk(c, 0.18), 0.6); add("via", X0, X1, VY1 - 0.28, VY1, 12.9, 14, w);
}
function train(xEnd) {
  const y0 = -39.8, y1 = -36.9, z0 = 13.1, z1 = 16.9, len = 19.5;
  for (let i = 0; i < 3; i++) {
    const b = xEnd - i * (len + 0.5), a = b - len; let s = box("train", a, b, y0, y1, z0 + 0.4, z1, { r: 0.35, tone: "hi" }) + L(y1, a + 0.4, b - 0.4, z0 + 1.3, z1 - 0.75, "#5f4390") + L(y1, a + 0.4, b - 0.4, z0 + 0.95, z0 + 1.1, "#8a62c0");
    for (let d = 0; d < 4; d++) { const q = a + 1.7 + d * 4.7; s += L(y1, q, q + 1.4, z0 + 0.5, z1 - 0.6, "#e4e3e6", "#4b3a69", 0.6) + L(y1, q + 0.12, q + 0.62, z0 + 1.7, z1 - 0.9, "#39424f") + L(y1, q + 0.78, q + 1.28, z0 + 1.7, z1 - 0.9, "#39424f") + line([pt(q + 0.7, y1, z0 + 0.5), pt(q + 0.7, y1, z1 - 0.6)], "#4b3a69", 0.7); if (d < 3) s += L(y1, q + 1.95, q + 4.1, z0 + 1.75, z1 - 0.95, "#39424f", "#d9d5e2", 0.7) + poly([pt(q + 1.95, y1, z1 - 0.95), pt(q + 3, y1, z1 - 0.95), pt(q + 1.95, y1, z0 + 2.3)], "#586474"); }
    for (const q of [3, 11.5]) s += box("steel", a + q, a + q + 4.6, y0 + 0.55, y1 - 0.55, z1, z1 + 0.35, { tone: "lo" });
    if (!i) s += R(b, y0 + 0.4, y1 - 0.4, z0 + 0.55, z1 - 0.35, "#2b2a35", "#a9a5b8", 0.9) + R(b, y0 + 0.55, y0 + 1.05, z0 + 1.8, z1 - 0.8, "#586474") + R(b, y1 - 1.05, y1 - 0.55, z0 + 1.8, z1 - 0.8, "#586474") + R(b, y0 + 0.5, y0 + 1.05, z0 + 1.2, z0 + 1.5, "#8a62c0") + R(b, y1 - 1.05, y1 - 0.5, z0 + 1.2, z0 + 1.5, "#8a62c0") + R(b, y0 + 0.5, y0 + 0.8, z1 - 0.7, z1 - 0.5, "#fff3bf") + R(b, y1 - 0.8, y1 - 0.5, z1 - 0.7, z1 - 0.5, "#fff3bf");
    add("via", a, b, y0, y1, 12.95, z1 + 0.4, s);
  }
}
function tower(x0, x1, y0, y1, h, m, gl) {
  let s = box(m, x0, x1, y0, y1, 0, h, { tone: "hi" }); const c = MAT[m];
  for (let z = 4; z < h - 2; z += 3.1) {
    for (let x = x0 + 0.6; x < x1 - 1.5; x += 3.2) s += L(y1, x, x + 2.3, z, z + 1.9, gl, dk(c, 0.45), 0.4) + line([pt(x + 1.15, y1, z), pt(x + 1.15, y1, z + 1.9)], lt(c, 0.3), 0.6) + (chance(0.35) ? L(y1, x + 1.2, x + 2.25, z, z + 1.9, lt(gl, 0.22)) : "");
    for (let y = y0 + 0.6; y < y1 - 1.5; y += 3.2) s += R(x1, y, y + 2.3, z, z + 1.9, dk(gl, 0.25), dk(c, 0.5), 0.4) + line([pt(x1, y + 1.15, z), pt(x1, y + 1.15, z + 1.9)], dk(c, 0.1), 0.6);
    s += line([pt(x0, y1, z - 0.55), pt(x1, y1, z - 0.55), pt(x1, y0, z - 0.55)], dk(c, 0.3), 0.6);
  }
  add("filler", x0, x1, y0, y1, 0, h, s); add("filler", x0 + 2, x1 - 3, y0 + 2, y1 - 3, h, h + 3, box(m, x0 + 2, x1 - 3, y0 + 2, y1 - 3, h, h + 3));
}
function canalHouse(x, y, w, d, c, h = 3.6) { // tin roof house, ridge along x
  const m = pick(["wood", "brown", "blue", "mint"]), rz = h + 2, o = 0.6; let s = box(m, x, x + w, y, y + d, 0, h) + poly([pt(x + w, y, h), pt(x + w, y + d, h), pt(x + w, y + d / 2, rz - 0.3)], dk(MAT[m], 0.31));
  s += poly([pt(x - o, y - o, h - 0.3), pt(x + w + o, y - o, h - 0.3), pt(x + w + o, y + d / 2, rz), pt(x - o, y + d / 2, rz)], dk(c, 0.12), dk(c, 0.55)) + poly([pt(x - o, y + d + o, h - 0.3), pt(x + w + o, y + d + o, h - 0.3), pt(x + w + o, y + d / 2, rz), pt(x - o, y + d / 2, rz)], lt(c, 0.14), dk(c, 0.55));
  for (let q = x - o + 0.5; q < x + w + o; q += 0.5) s += line([pt(q, y + d + o, h - 0.3), pt(q, y + d / 2, rz)], dk(c, 0.16), 0.55) + line([pt(q, y - o, h - 0.3), pt(q, y + d / 2, rz)], dk(c, 0.26), 0.4);
  add("filler", x - o, x + w + o, y - o, y + d + o, 0, rz, s);
}