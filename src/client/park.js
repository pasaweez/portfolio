// The activity park: one tree for each day of the last year with a GitHub contribution. More contributions, a bigger tree.
// The numbers come from the file activity.json on the branch "activity". A GitHub Action writes it each day.
const rnd1 = (n) => {
  let h = Math.imul(n + 77, 374761393);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
// three shapes: a wide rain tree for a big day, a round one, a tall one. Each is a few balls [x, y, z, radius], for a crown of size 1
const SHAPES = {
  rain: {
    at: (r) => 1.5 * r + 0.9,
    wide: 1.26,
    balls: [
      [-0.3, -0.3, 0.02, 0.5],
      [-0.62, 0.62, -0.06, 0.37],
      [0.63, -0.63, 0, 0.36],
      [-0.34, 0.34, 0.12, 0.5],
      [0.32, -0.32, 0.16, 0.52],
      [0.02, -0.02, 0.26, 0.56],
      [0.3, 0.2, -0.02, 0.46],
    ],
  },
  round: {
    at: (r) => 1.8 * r + 0.8,
    wide: 1.15,
    balls: [
      [-0.4, 0.4, -0.14, 0.56],
      [0.42, -0.42, -0.06, 0.52],
      [0.2, 0.2, -0.2, 0.6],
      [-0.18, 0.18, 0.26, 0.6],
      [0.2, -0.2, 0.36, 0.56],
    ],
  },
  tall: {
    at: (r) => 2.1 * r + 0.7,
    wide: 0.95,
    balls: [
      [-0.14, 0.14, -0.5, 0.66],
      [0.2, -0.2, -0.12, 0.74],
      [-0.14, 0.14, 0.34, 0.64],
      [0.02, -0.02, 0.86, 0.42],
    ],
  },
};
let TREES = [];
// what to draw, from the back to the front: [depth, kind, number]. A trunk and its crown are two things: a low tree can stand between them
let STACK = [];
const TRUNK = 0,
  CROWN = 1,
  LAMP = 2,
  POST = 4.2; // a lamp is 4.2 m high
const deep = (x, y, z) => (x + y) * 0.5996 + z * 0.5299; // for a camera 32 degrees over the ground
function plant(list) {
  const [ox, oy, ax, ay] = CITY.iso,
    put = [];
  const mixTo = (c, k) =>
    [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) * (1 - k) + parseInt(CITY.pale.slice(i, i + 2), 16) * k);
  // the biggest days choose their place first
  for (const [day, n] of [...list].sort((a, b) => b[1] - a[1] || a[0] - b[0])) {
    const r = 1 + 0.32 * Math.log2(n + 1),
      kind = n > 19 ? "rain" : rnd1(day + 5) > 0.42 ? "round" : "tall",
      form = SHAPES[kind],
      wide = form.wide * r,
      turn = rnd1(day + 3) > 0.5 ? 1 : -1;
    // a crown takes the first place with room. In a full park it takes the best of 120 places
    let x,
      y,
      best = -1;
    for (let j = 0; j < 120 && best < 0.95; j++) {
      const u = LP[0] + 4 + 212 * (j ? rnd1(day * 131 + j) : (day * 0.7548777) % 1),
        lo = edge(u) + Math.max(2.5, wide - 1),
        v = lo + (j ? rnd1(day * 137 + j + 5e6) : (day * 0.5698403) % 1) * (LP[3] - Math.max(4, wide) - lo);
      if (Math.abs(v - way(u)) < 2 || inPond(u, v, 2.6) || LAMPS.some(([p, q]) => Math.hypot(p - u, q - v) < 1.2))
        continue;
      let room = 2;
      for (const q of put) room = Math.min(room, Math.hypot(q.x - u, q.y - v) / (q.wide + wide));
      if (room > best) [best, x, y] = [room, u, v];
    }
    if (best < 0) continue; // no place at all
    const k = Math.max(0, Math.min(1, (Math.hypot(x - y, (x + y - 10) / 1.25) - 60) / 215)),
      c =
        n > 99
          ? ["#376f47", "#3f7d4f", "#5c9a63"]
          : n > 19
            ? ["#52834b", "#5f9455", "#7fb06a"]
            : rnd1(day) > 0.5
              ? ["#7d9c55", "#8fae62", "#a9c57c"]
              : ["#6e8e57", "#7f9f63", "#94b374"];
    const h = form.at(r),
      balls = form.balls.map(([u, v, w, q], i) => [
        (turn > 0 ? u : v) * r,
        (turn > 0 ? v : u) * r,
        w * r,
        q * r * (0.94 + 0.12 * rnd1(day * 7 + i)),
      ]);
    put.push({
      day,
      n,
      kind,
      x,
      y,
      r,
      h,
      wide,
      balls,
      trunk: (h + r) / 26,
      X: ox + (x - y) * ax,
      Y: oy + (x + y) * ay,
      c: [...c.map((v) => mixTo(v, k * 0.45)), mixTo("#7d6753", k * 0.62)],
    });
  }
  put.sort((a, b) => a.day - b.day).forEach((e, i) => (e.wait = (i / put.length) * 2600));
  TREES = put;
  STACK = [
    ...put.flatMap((e, i) => [
      [deep(e.x, e.y, e.h * 0.3), TRUNK, i],
      [deep(e.x, e.y, e.h), CROWN, i],
    ]),
    ...LAMPS.map(([x, y], i) => [deep(x, y, POST / 2), LAMP, i]),
  ].sort((a, b) => a[0] - b[0]);
  paintSoon();
}
let born = 0; // when the first tree starts. All trees are up after 3.4 seconds. They grow once in a visit
const GROW = 800,
  ALL = 2600 + GROW;
const growing = () => born && !calm.matches && performance.now() - born < ALL + 100;
const spring = (v) => 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2; // a little too big, then right
function forest() {
  if (!born && TREES.length) {
    born = performance.now();
    try {
      if (sessionStorage.getItem("grown")) born = -ALL;
      sessionStorage.setItem("grown", 1);
    } catch {}
  }
  const g = ink2,
    d = city.width / innerWidth,
    z = cam.s * d,
    now = performance.now() - born,
    full = calm.matches,
    [, , ax, ay] = CITY.iso,
    [sx, sy] = SUN.shadow,
    up = CITY.up,
    size = TREES.map((e) => {
      const f = full ? 1 : spring(Math.min(1, Math.max(0, (now - e.wait) / GROW)));
      return f > 0.01 && seen(e.X - 130, e.Y - 260, 260, 340) ? f : 0;
    });
  const rgb = (c) => "rgb(" + c.map((v, i) => Math.round(v * (1 - SUN.dark * [0.75, 0.69, 0.5][i]))) + ")",
    X = (v) => (v * cam.s + cam.x) * d,
    Y = (v) => (v * cam.s + cam.y) * d;
  // a point u, v, w metres from the foot of a tree
  const at = (e, u = 0, v = 0, w = 0) => [X(e.X + (u - v) * ax), Y(e.Y + (u + v) * ay - w * up)];
  const shape = (p) => {
    let s = 0;
    p.forEach(([a, b], i) => {
      const [c, q] = p[(i + 1) % p.length];
      s += a * q - c * b;
    });
    if (s < 0) p.reverse();
    p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    g.closePath();
  };
  const limb = ([a, b], [c, q], w0, w1) => {
    const l = Math.hypot(c - a, q - b) || 1,
      n = (b - q) / l,
      m = (c - a) / l;
    shape([
      [a + n * w0, b + m * w0],
      [c + n * w1, q + m * w1],
      [c - n * w1, q - m * w1],
      [a - n * w0, b - m * w0],
    ]);
  };
  const posts = LAMPS.map(([x, y]) => ({ X: CITY.iso[0] + (x - y) * ax, Y: CITY.iso[1] + (x + y) * ay }));
  if (SUN.depth > 0) {
    // the shadow of the trunk joins the foot to the shadow of the crown
    g.fillStyle = "#4a454e";
    g.globalAlpha = SUN.depth;
    g.beginPath();
    TREES.forEach((e, i) => {
      const f = size[i];
      if (!f) return;
      const h = e.h * f;
      limb(at(e, 0, 0, 0), at(e, sx * h, sy * h, 0), e.trunk * f * 9.5 * z, e.trunk * f * 7 * z);
      for (const [u, v, w, q] of e.balls) {
        const t = h + w * f,
          [x, y] = at(e, u * f + sx * t, v * f + sy * t, 0),
          r = q * f * 1.414;
        g.moveTo(x + r * ax * z, y);
        g.ellipse(x, y, r * ax * z, r * ay * z, 0, 0, 7);
      }
    });
    for (const p of posts) limb(at(p), at(p, sx * POST, sy * POST), 0.9 * z, 0.9 * z);
    g.fill();
    g.globalAlpha = 1;
  }
  // the light side of a crown looks at the sun
  const l = Math.hypot(sx, sy, 1.7),
    lit = [-sx / l, -sy / l, 1.7 / l]; // and a little at the sky
  for (const [, kind, i] of STACK) {
    if (kind === LAMP) {
      const p = posts[i];
      if (!seen(p.X - 20, p.Y - 90, 40, 95)) continue;
      const [x, y] = at(p, 0, 0, POST);
      g.fillStyle = rgb([92, 94, 98]);
      g.beginPath();
      limb(at(p), at(p, 0, 0, 0.5), 2 * z, 1.1 * z);
      limb(at(p, 0, 0, 0.5), [x, y], 1.1 * z, 0.9 * z);
      limb([x, y - 5.5 * z], [x, y - 8 * z], 4.6 * z, 1.2 * z);
      g.fill();
      g.fillStyle = rgb([250, 243, 224]);
      g.beginPath();
      limb([x, y], [x, y - 5.5 * z], 2.2 * z, 3.4 * z);
      g.fill();
      if (SUN.dark > 0) {
        const glow = g.createRadialGradient(x, y - 3 * z, 0, x, y - 3 * z, 17 * z);
        for (const [o, c] of [
          [0, "ff"],
          [0.17, "f0"],
          [0.24, "70"],
          [0.55, "22"],
          [1, "00"],
        ])
          glow.addColorStop(o, "#ffe9b8" + c);
        g.globalAlpha = SUN.dark;
        g.fillStyle = glow;
        g.fillRect(x - 17 * z, y - 20 * z, 34 * z, 34 * z);
        g.globalAlpha = 1;
      }
      continue;
    }
    const e = TREES[i],
      f = size[i];
    if (!f) continue;
    const h = e.h * f,
      w = e.trunk * f * 9.5 * z;
    if (kind === TRUNK) {
      const foot = at(e, 0, 0, 0),
        knee = at(e, 0, 0, e.trunk * f * 1.6),
        fork = at(e, 0, 0, h * 0.5);
      g.fillStyle = rgb(e.c[3]);
      g.beginPath();
      limb(foot, knee, w * 1.7, w);
      limb(knee, fork, w, w * 0.75);
      for (const [u, v, q] of e.balls) limb(fork, at(e, u * f * 0.8, v * f * 0.8, h + q * f), w * 0.6, w * 0.3);
      g.fill();
      continue;
    }
    // three tones: the whole crown, the part in the light, the top of the light
    for (const [c, k, s] of [
      [0, 0, 1],
      [1, 0.17, 0.85],
      [2, 0.36, 0.62],
    ]) {
      g.fillStyle = rgb(e.c[c]);
      g.beginPath();
      for (const [u, v, q, b] of e.balls) {
        if (c > 1 && q < 0) continue;
        const [x, y] = at(e, (u + lit[0] * b * k) * f, (v + lit[1] * b * k) * f, h + (q + lit[2] * b * k) * f),
          r = b * s * f * 19 * z;
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, 7);
      }
      g.fill();
    }
  }
  cut("mask-p");
}
plant([]); // the lamps are there before the numbers
ask("repos/pasaweez/portfolio/contents/activity.json?ref=activity")
  .then((f) => {
    const today = Date.parse(bkk(new Date()).slice(0, 10)) / 864e5;
    plant(
      Object.entries(JSON.parse(atob(f.content)))
        .map(([d, n]) => [Date.parse(d) / 864e5, n])
        .filter(([d, n]) => n > 0 && d <= today && d > today - 365)
        .map(([d, n]) => [d + 719163, n]), // the place of a tree comes from this number
    );
  })
  .catch(() => {}); // no numbers: a park without trees
