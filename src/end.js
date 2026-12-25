// a name stands over the middle of its building. The rock garden is low, so its name stands over the back wall
const PINS = BLD.map(([id, , [x0, x1, y0, y1, , z]]) => [id, ...(id === "zen-garden-banner" ? pt(x0 - 0.5, y0, z + 0.6) : pt((x0 + x1) / 2, (y0 + y1) / 2, z + (id === "pukpui" ? 0.4 : 1))).map((v) => +v.toFixed(1))]);
const ORDER = settle(), above = ORDER.map((i) => i.svg).join(""), CITY = Object.fromEntries(Object.keys(SUN).map((t) => [t, G + shadows(t) + above]));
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
// all of this is made here, because the room changes the camera later
const FRONT_A = frontOf(LANES.find((l) => l.n === "main1")), FRONT_B = LANES.filter((l) => l.n !== "main1").map(frontOf).join("");
for (const l of LANES) { const o = pt(0, 0), q = [pt(l.x0, l.y), pt(l.x1, l.y)]; if (l.way < 0) q.reverse(); l.from = q[0].map((v, i) => v - o[i]); l.go = q[1].map((v, i) => Math.round(v - q[0][i])); }
for (const w of WALKS) w.line = w.at.map((p) => pt(...p));
// the box around the office roof, with room for its trees
const LB = (() => { const c = [tx0 - 1, tx1 + 1].flatMap((x) => [ty0 - 1, ty1 + 1].flatMap((y) => [TOPZ - 1, tz + 6].map((z) => pt(x, y, z)))), X = c.map((p) => p[0]), Y = c.map((p) => p[1]), x = Math.floor(Math.min(...X)), y = Math.floor(Math.min(...Y)); return [x, y, Math.ceil(Math.max(...X)) - x, Math.ceil(Math.max(...Y)) - y]; })();
