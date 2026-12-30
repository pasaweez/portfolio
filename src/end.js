// a name stands over the middle of its building. The rock garden is low, so its name stands over the back wall. The name of OnBit is a little to the left, away from Boilerplate and Papermile. The name of Year in a Box is a little to the left too, so a phone does not cut it
const PINS = BLD.map(([id, , [x0, x1, y0, y1, , z]]) => [id, ...(id === "zen-garden-banner" ? pt(x0 - 0.5, y0, z + 0.6) : id === "onbit" ? pt((x0 + x1) / 2 - 1.8, (y0 + y1) / 2 + 1.8, z) : id === "year-in-a-box" ? pt((x0 + x1) / 2 - 1.4, (y0 + y1) / 2 + 1.4, 18.4) : pt((x0 + x1) / 2, (y0 + y1) / 2, z + (id === "pukpui" ? 0.4 : 1))).map((v) => +v.toFixed(1))]);
const ORDER = settle(), above = ORDER.map((i) => i.svg).join(""), CITY = G + above;
// a map of the same picture: green is ground, red is a wall to the right (east), blue is a wall to the left (south), and black is the rest.
// pictures.py makes two masks from it, so the page can move the shadows and light the walls from the other side
const WALLMAP = (() => {
  const [ax, ay] = pt(1, 0).map((v, i) => v - pt(0, 0)[i]), k = ay / ax, near = (x, y) => { const [a, b] = pt(0, 0), u = (x - a) / ax, v = (y - b) / ay; return 1 - haze((u + v) / 2, (v - u) / 2) * 0.8; };
  const side = (d) => { // a wall has upright edges, and all its other edges go one way
    const p = [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]); if (/[^MLZ\d\s.,-]/.test(d) || !d.endsWith("Z") || p.length < 4) return;
    let up = 0, l = 0, r = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1]; if (Math.hypot(dx, dy) < 0.3) return; if (Math.abs(dx) < 0.15) up++; else if (Math.abs(dy / dx - k) < 0.04 + 0.2 / Math.abs(dx)) l++; else if (Math.abs(dy / dx + k) < 0.04 + 0.2 / Math.abs(dx)) r++; else up = -99; });
    return up > 1 && (l && !r ? ["#0000", p[0]] : r && !l ? ["#", p[0]] : undefined);
  };
  const plain = above.replace(/<image[^>]*>/g, "").replace(/ data-l="[^"]*"/g, "").replace(/<[^>]+>/g, (t) => t.replace(/fill="url[^"]*"/g, 'fill="#000000"').replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, "#000000"));
  return `<rect x="${VX}" y="${VY}" width="${W}" height="${H}" fill="#00ff00"/>` + plain.replace(/<path[^>]* d="([^"]+)"[^>]*>/g, (t, d) => { if (t.includes('fill="none"')) return t; const s = side(d); if (!s) return t; const v = Math.round(255 * near(...s[1])).toString(16).padStart(2, "0"), c = s[0] === "#" ? `#${v}0000` : `#0000${v}`; return t.replace(/ (fill|stroke)="[^"]*"/g, "").replace("<path", `<path style="fill:${c};stroke:none"`); });
})();
const lidBody = own(23, lid);
const [tx0, tx1, ty0, ty1] = TOP, tz = TOPZ + LIDH + 1, hull = [[tx0, ty1, 0], [tx1, ty1, 0], [tx1, ty0, 0], [tx1, ty0, tz], [tx0, ty0, tz], [tx0, ty1, tz]].map((p) => pt(...p));
const roomAt = pt(...ROOM.at), HQAT = pt(HX, HY, 0).map((v) => v.toFixed(2)), lidTop = pt(tx0, ty0, tz + 1.2)[1];
// the front of each lane: all that stands between the lane and us, cut to the strip where the vehicles pass
let frontId = 0; const frontOf = (l) => { const at = ORDER.findIndex((i) => i.cat === "lane-" + l.n), c = [l.x0 - 1, l.x1 + 14].flatMap((x) => [l.y - 0.5, l.y + l.w + 0.5].flatMap((y) => [l.z0, l.z1].map((z) => pt(x, y, z)))), h = hullOf(c), slope = (pt(1, 0)[1] - pt(0, 0)[1]) / (pt(1, 0)[0] - pt(0, 0)[0]), off = c.map((p) => p[1] - slope * p[0]), lo = Math.min(...off), hi = Math.max(...off), xs = c.map((p) => p[0]);
  let s = l.n === "river" ? DECKS.join("") : "", n = 0; for (const i of ORDER.slice(at + 1)) { const m = i.cat === "tree" ? 4 : 0.6, q = [i.b[0] - m, i.b[1] + m].flatMap((x) => [i.b[2] - m, i.b[3] + m].flatMap((y) => [i.b[4], i.b[5] + 1].map((z) => pt(x, y, z)))), o = q.map((p) => p[1] - slope * p[0]), X = q.map((p) => p[0]); if (Math.max(...o) < lo || Math.min(...o) > hi || Math.max(...X) < Math.min(...xs) || Math.min(...X) > Math.max(...xs)) continue; s += i.svg; n++; }
  return `<clipPath id="fr${frontId}"><path d="${K.pathOf(h, true)}"/></clipPath><g clip-path="url(#fr${frontId++})">${s}</g>`; };
// the same for people: each piece of a walk has its own list of things in front of it
const walkBox = ({ a, b }) => hullOf([a, b].flatMap(([x, y]) => [-0.7, 0.7].flatMap((u) => [-0.7, 0.7].flatMap((v) => [-0.2, 2.2].map((z) => pt(x + u, y + v, z)))))), through = [];
const frontOfWalk = (layer) => PIECES.filter((p) => p.layer === layer).map((p) => {
  const h = walkBox(p), box = (q) => [Math.min(...q.map((v) => v[0])), Math.max(...q.map((v) => v[0])), Math.min(...q.map((v) => v[1])), Math.max(...q.map((v) => v[1]))], H = box(h), [x, y] = p.m; let s = "";
  for (const i of ORDER) {
    const [x0, x1, y0, y1, z0, z1] = i.b; if (x1 <= x || y1 <= y || i.cat.startsWith("lane-")) continue;
    const m = i.cat === "tree" ? 4 : 0.6, B = box([x0 - m, x1 + m].flatMap((u) => [y0 - m, y1 + m].flatMap((v) => [z0, z1 + 1].map((z) => pt(u, v, z))))); if (B[1] < H[0] || B[0] > H[1] || B[3] < H[2] || B[2] > H[3]) continue;
    if (x0 < x && y0 < y && z0 < 1.5) through.push(`${i.cat} at ${x.toFixed(1)},${y.toFixed(1)}`);
    s += i.svg;
  }
  return s && `<clipPath id="fr${frontId}"><path d="${K.pathOf(h, true)}"/></clipPath><g clip-path="url(#fr${frontId++})">${s}</g>`; }).join("");
const FRONT_W = [0, 1, 2].map(frontOfWalk); if (through.length) console.log("walks go through:", [...new Set(through)].join("; "));
// the strips where vehicles and people pass, to know which parts of a festival stand over them
const STRIPS = `<clipPath id="strips">${LANES.map((l) => `<path d="${K.pathOf(hullOf([l.x0 - 1, l.x1 + 14].flatMap((x) => [l.y - 0.5, l.y + l.w + 0.5].flatMap((y) => [l.z0, l.z1].map((z) => pt(x, y, z))))), true)}"/>`).join("")}${PIECES.map((p) => `<path d="${K.pathOf(walkBox(p), true)}"/>`).join("")}</clipPath>`;
// what stands in front of the park. The page cuts it out of the trees
const FRONT_P = (() => { const c = [LP[0] - 6, LP[1] + 6].flatMap((x) => [-90, LP[3] + 8].flatMap((y) => [0, 14].map((z) => pt(x, y, z)))), B = (q) => [Math.min(...q.map((v) => v[0])), Math.max(...q.map((v) => v[0])), Math.min(...q.map((v) => v[1])), Math.max(...q.map((v) => v[1]))], H = B(c); let s = "";
  for (const i of ORDER) { const [x0, x1, y0, y1, z0, z1] = i.b; if (i.cat.startsWith("lane-") || (y0 < LP[3] - 0.5 && x0 < LP[1])) continue; const m = i.cat === "tree" ? 4 : 0.6, b = B([x0 - m, x1 + m].flatMap((x) => [y0 - m, y1 + m].flatMap((y) => [z0, z1 + 1].map((z) => pt(x, y, z))))); if (b[1] < H[0] || b[0] > H[1] || b[3] < H[2] || b[2] > H[3]) continue; s += i.svg; }
  return `<clipPath id="frp"><path d="${K.pathOf(hullOf(c), true)}"/></clipPath><g clip-path="url(#frp)">${s}</g>`; })(), UP = pt(0, 0, 0)[1] - pt(0, 0, 1)[1];
// all of this is made here, because the room changes the camera later
const FRONT_A = frontOf(LANES.find((l) => l.n === "main1")), FRONT_B = LANES.filter((l) => l.n !== "main1").map(frontOf).join("");
for (const l of LANES) { const o = pt(0, 0), q = [pt(l.x0, l.y), pt(l.x1, l.y)]; if (l.way < 0) q.reverse(); l.from = q[0].map((v, i) => v - o[i]); l.go = q[1].map((v, i) => Math.round(v - q[0][i])); }
for (const w of WALKS) w.line = w.at.map((p) => pt(...p));
// the box around the office roof, with room for its trees
const LB = (() => { const c = [tx0 - 1, tx1 + 1].flatMap((x) => [ty0 - 1, ty1 + 1].flatMap((y) => [TOPZ - 1, tz + 6].map((z) => pt(x, y, z)))), X = c.map((p) => p[0]), Y = c.map((p) => p[1]), x = Math.floor(Math.min(...X)), y = Math.floor(Math.min(...Y)); return [x, y, Math.ceil(Math.max(...X)) - x, Math.ceil(Math.max(...Y)) - y]; })();
