// ---------- the activity park: a long park with one tree for each day with a GitHub contribution ----------
// This file draws the ground, the street behind it and the houses. The browser plants the trees and the lamps (client/park.js),
// so page.js gives it the names from here down to LAMPS.
const LP = [-109, 111, -121, -42], PONDS = [[44, -50.5, 10, 4.4], [-78, -52, 9, 4]];
const edge = (x) => -76 + 9 * Math.sin((x + 30) / 31); // the back of the park
const way = (x) => (edge(x) + LP[3]) / 2 + 5 * Math.sin(x / 13); // the middle of the path
const inPond = (x, y, m) => PONDS.some(([p, q, a, b]) => Math.hypot((x - p) / (a + m), (y - q) / (b + m)) < 1);
// lamps: along the street behind the park, along the path, and on this side of the street in front of it
const LAMPS = [...[...Array(22)].map((_, i) => -104 + i * 10).map((x) => [x, edge(x) - 0.4]), ...[...Array(24)].map((_, i) => -100 + i * 9).map((x) => [x, way(x) + 1.6]), ...[...Array(10)].map((_, i) => [-93 + i * 22, LP[3] + 0.9])].filter(([x, y]) => x < 109 && !inPond(x, y, 0.8));
const inLong = (x, y) => x > LP[0] && x < LP[1] && y > LP[2] && y < LP[3];
function longPark() {
  const [X0, X1, Y0, Y1] = LP, STW = 8, lane2 = (y) => 8 + 5 * Math.sin((y + 121) / 14); // a small street that bends
  const seg = (x, u, a, b, c) => { const k = fog(c, (x + u) / 2, (a(x) + b(x)) / 2, c === C0.road ? 0.8 : 0.45); FLAT.push(poly([pt(x, a(x)), pt(u, a(u)), pt(u, b(u)), pt(x, b(x))], k, k, 0.8)); };
  park(X0, X1, Y0, Y1);
  for (let x = X0; x < X1; x += 4) { const u = Math.min(X1, x + 4); seg(x, u, edge, () => Y1 - 0.8, C0.lawn); seg(x, u, (q) => edge(q) - STW, (q) => edge(q) - 1.2, C0.road); }
  for (let y = Y0; y < edge(lane2(y)) - 4; y += 3) { const c = fog(C0.road, 6, y, 0.8), a = lane2(y), b = lane2(y + 3); FLAT.push(poly([pt(a - 3.5, y), pt(a + 3.5, y), pt(b + 3.5, y + 3), pt(b - 3.5, y + 3)], c, c, 0.8)); }
  for (let x = X0 + 2; x < X1 - 4; x += 9) FLAT.push(line([pt(x, edge(x) - 4.6), pt(x + 4, edge(x + 4) - 4.6)], fog("#d8d6cf", x, -80), 2));
  const wp = [], wq = []; for (let x = X0; x <= X1; x += 2) { wp.push(pt(x, way(x) - 1.1)); wq.unshift(pt(x, way(x) + 1.1)); }
  FLAT.push(poly([...wp, ...wq], "#eee4cd"));
  for (const [cx, cy, a, b] of PONDS) FLAT.push(blob([[-1, 0.1], [-0.6, -0.8], [0.1, -0.7], [0.7, -0.95], [1.05, 0], [0.6, 0.85], [-0.1, 0.7], [-0.7, 0.95]].map(([p, q]) => [cx + p * a, cy + q * b]), fog("#93bfc2", cx, cy), fog("#f4efe2", cx, cy), 5));
  // houses follow the bend of the street
  const free = (a, b, y) => (b < lane2(y) - 5 && b < lane2(y - 10) - 5) || (a > lane2(y) + 5 && a > lane2(y - 10) + 5);
  for (let x = X0 + 2, i = 0; x + 16 < X1; x += [18, 21, 22][i++ % 3]) { const m = [4, 4, 5][i % 3], b = x + m * 4; let at = Math.min(...[0, 0.25, 0.5, 0.75, 1].map((q) => edge(x + (b - x) * q))) - STW - 2.4;
    for (let r = 0; r < 3 && at - 9.4 > Y0 + 1; r++, at -= 13.5) if (free(x, b, at)) plain("y", at, x, m, 1 + ((i + r) % 3 === 0), { d: 9.4 }); }
}
