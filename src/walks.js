// ---------- people who walk. A walk is a line on the ground. They go to its end and come back ----------
// layer 0 is behind the main road, 1 is between the main road and the street along the river, 2 is the river side and beyond
const river = (x0, x1, edge, k) => [...Array(Math.round((x1 - x0) / 6) + 1)].map((_, i) => { const x = x0 + ((x1 - x0) * i) / Math.round((x1 - x0) / 6); return [x, edge(x) + k]; });
const WALKS = [
  [0, 16, [[-57, 1.35], [61, 1.65]]], // past the tower, the crossing and the shops
  [0, 5, [[0.6, 1], [0.6, -29]]],
  [0, 5, [[16, -43.4], [60, -43.4]]], // a garden
  [0, 5, [[75, 1.5], [109, 1.5]]], [0, 5, [[-107, 1.5], [-73, 1.5]]],
  [1, 14, [[-57.6, 39.6], [-53, 39.4], [-49, 47], [-40.4, 54.2], [-24, 53.6], [-10.6, 48], [2, 45.4], [15, 44.6], [17, 42.5], [60.4, 42.5], [61.1, 41.6], [61.1, 19]]], // the park, the crossing, the square in front of Pukpui and Inlay
  [1, 5, [[-59, 34.6], [-54.4, 36.6], [-53, 39.4]]],
  [1, 5, [[-107, 41.6], [-73, 41.6]]], // a garden
  [2, 9, river(16, 60, bankA, -1.6)], [2, 7, river(-46, 0, bankA, -1.5)], [2, 6, river(76, 108, bankA, -1.6)], [2, 6, river(-106, -74, bankA, -1.6)],
  [2, 9, river(16, 60, bankB, 1)], [2, 9, river(-58, 0, bankB, 1)], [2, 5, river(76, 108, bankB, 1)],
  [2, 4, [[11.7, 56], [11.7, 83.4]]], [2, 4, [[4.5, 56], [4.5, 83.4]]], [2, 3, [[70.7, 56], [70.7, 83.4]]], // on the bridges
  [2, 6, [[16, 126], [60, 126]]], [2, 6, [[-58, 126], [0, 126]]],
].map(([layer, n, at]) => {
  const len = [0]; for (let i = 1; i < at.length; i++) len.push(len[i - 1] + Math.hypot(at[i][0] - at[i - 1][0], at[i][1] - at[i - 1][1]));
  return { layer, at, len, total: len.at(-1), list: [...Array(n)].map((_, i) => { const h = hash2(at[0][0] * 3 + i * 17, at[0][1] * 5 + i); return [+(((i * 0.618) % 1 + (h % 50) / 400) % 1).toFixed(3), +(1.05 + (h % 7) * 0.09).toFixed(2), h % 6, (h >>> 5) % 3, +(0.88 + ((h >>> 9) % 5) * 0.05).toFixed(2)]; }) }; // place, metres a second, shirt, trousers, size
});
// short pieces of each walk: where they are, to know what stands in front of the people there
const PIECES = WALKS.flatMap((w) => w.at.slice(1).flatMap((q, i) => { const p = w.at[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(d / 3)); return [...Array(n)].map((_, k) => { const at = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return { layer: w.layer, a: at(k / n), b: at((k + 1) / n), m: at((k + 0.5) / n) }; }); }));
