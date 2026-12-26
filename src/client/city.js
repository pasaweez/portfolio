// Draws the city on one canvas as big as the screen. A phone has little memory, so nothing here is ever as big as the zoomed city:
// one small whole picture, tiles only for the part on the screen, and small drawings in the size they are shown.
const ink = city.getContext("2d"),
  shelf = document.createElement("canvas"), // the vehicles are drawn here first, so the city can hide parts of them
  ink2 = shelf.getContext("2d"),
  calm = matchMedia("(prefers-reduced-motion:reduce)"),
  dots = () => Math.min(devicePixelRatio, 2), // more is not visible here, and costs memory
  sizeFor = (q) => (q > 1.1 ? 2 : q > 0.55 ? 1 : 0.5), // pictures come in 3 sizes: pixels in one unit of the city
  TX = 8,
  TY = 6,
  tiles = new Map(), // "day/size/i-j" -> { kind, size, i, j, img }
  shade = document.createElement("canvas"), // the shadows on the ground, at half the size
  ink3 = shade.getContext("2d");
const tileBox = (e) => [V.x + (e.i * V.w) / TX, V.y + (e.j * V.h) / TY, V.w / TX, V.h / TY];
// on the screen? x, y, w, h in units of the city
const seen = (x, y, w, h, c = cam) =>
  x * c.s + c.x < innerWidth && (x + w) * c.s + c.x > 0 && y * c.s + c.y < innerHeight && (y + h) * c.s + c.y > 0;
function dropTiles(all) {
  const waits = [...tiles.values()].some((e) => e.on && !e.img);
  for (const [k, e] of tiles)
    if (all || (!e.on && (!waits || !e.img || !seen(...tileBox(e))))) {
      free(e.img);
      tiles.delete(k);
    }
}
// the sharpest picture for each kind. Only the city itself comes in the full size, the others at half of it.
// In the morning and at dusk there is more to paint. A phone then waits longer with the full size, to save memory
const sizeOf = (kind, c = cam) => {
  const q = c.s * dots();
  return sizeFor(phone() && (kinds(SUN).length > 2 || more.night || more.day) ? q * 0.5 : q) / (kind === TM ? 1 : 2);
};
function sharp(c = cam) {
  if (!base) return; // the whole city first
  for (const e of tiles.values()) e.on = false;
  for (const kind of kinds(SUN)) {
    const size = sizeOf(kind, c);
    if (size <= 0.5) continue;
    for (let i = 0; i < TX; i++)
      for (let j = 0; j < TY; j++) {
        if (!seen(...tileBox({ i, j }), c)) continue;
        const k = kind + "/" + size + "/" + i + "-" + j,
          e = tiles.get(k) || { kind, size, i, j };
        e.on = true;
        if (tiles.has(k)) continue;
        tiles.set(k, e);
        piece(size === 2 ? "tiles" : "mid", i + "-" + j, [kind, FS]).then((img) => {
          if (tiles.get(k) !== e) return free(img);
          if (img) e.img = img;
          else tiles.delete(k); // asked for again on the next move
          dropTiles();
          paintSoon();
        });
      }
  }
  dropTiles(); // old tiles stay until the new ones are here
}
// one kind of picture over the whole screen. Each part is painted once, with the sharpest picture that is here, because some kinds are see-through
function cover(g, kind) {
  const all = kind === TM ? base : more[kind];
  if (!all) return;
  const mine = [...tiles.values()].filter((e) => e.kind === kind && e.img);
  if (!mine.length) return put(g, all, V.x, V.y, V.w, V.h);
  for (let i = 0; i < TX; i++)
    for (let j = 0; j < TY; j++) {
      const box = tileBox({ i, j });
      if (!seen(...box)) continue;
      const e = mine.filter((e) => e.i === i && e.j === j).sort((a, b) => b.size - a.size)[0],
        w = all.width / TX,
        h = all.height / TY;
      if (e) put(g, e.img, ...box);
      else put(g, all, ...box, i * w, j * h, w, h);
    }
}
// the shadows, only where the ground is in view: what stands on it is cut out
let cast = null;
function shadows() {
  if (cast?.l !== SUN) cast = { l: SUN, shapes: shadowsAt(SUN.shadow) };
  const d = shade.width / innerWidth;
  ink3.setTransform(1, 0, 0, 1, 0, 0);
  ink3.clearRect(0, 0, shade.width, shade.height);
  ink3.setTransform(d * cam.s, 0, 0, d * cam.s, d * cam.x, d * cam.y);
  for (const [colour, shape] of cast.shapes) {
    ink3.fillStyle = colour;
    ink3.fill(shape);
  }
  ink3.setTransform(1, 0, 0, 1, 0, 0);
  ink3.globalCompositeOperation = "destination-out";
  cover(ink3, "ground");
  ink3.globalCompositeOperation = "source-over";
}
// a small drawing, made again when it is shown larger or smaller. At most 3 in one frame
let spare = 0;
function sprite(p, w, h) {
  const size = sizeFor(cam.s * dots());
  if (p.size !== size && spare > 0) {
    spare--;
    const c = p.art || document.createElement("canvas");
    c.width = Math.ceil(w * size);
    c.height = Math.ceil(h * size);
    c.getContext("2d").drawImage(p.img, 0, 0, c.width, c.height);
    p.art = c;
    p.size = size;
  }
  if (p.size !== size) paintSoon();
  return p.art;
}
// the shapes that hide vehicles and people. Each comes in parts on a sheet (pictures.py packs it).
// Without all of them a car would drive over the buildings, so nothing moves in the city until they are here
const hides = () => [
  "mask-a",
  "mask-b",
  "mask-p",
  "mask-w0",
  "mask-w1",
  "mask-w2",
  ...(FS || TM === "night" ? ["mask-fest"] : []),
];
function ready(name) {
  const p = art[name];
  if (!p) return false;
  const size = Math.min(1, sizeFor(cam.s * dots()));
  if (p.size !== size && !p.busy) {
    p.busy = true;
    const w = Math.round(p.img.naturalWidth * size),
      h = Math.round(p.img.naturalHeight * size),
      done = (b) => {
        free(p.art);
        Object.assign(p, { art: b, size, busy: false });
        if (art[name] !== p) {
          free(b);
          p.art = null;
        }
        paintSoon();
      };
    createImageBitmap(p.img, { resizeWidth: w, resizeHeight: h, resizeQuality: "high" }).then(done, () => {
      const c = document.createElement("canvas"); // a browser that can not do it that way
      c.width = w;
      c.height = h;
      c.getContext("2d").drawImage(p.img, 0, 0, w, h);
      done(c);
    });
  }
  return !!p.art;
}
function cut(name) {
  const p = art[name];
  if (!p?.art) return;
  const keep = CITY.parts[p.of],
    nx = Math.ceil(V.w / 100),
    z = p.size;
  ink2.globalCompositeOperation = "destination-out";
  keep.forEach((k, n) => {
    const x = V.x + (k % nx) * 100,
      y = V.y + Math.floor(k / nx) * 100;
    if (seen(x, y, 100, 100))
      put(ink2, p.art, x, y, 100, 100, ((n % 16) * 104 + 2) * z, (Math.floor(n / 16) * 104 + 2) * z, 100 * z, 100 * z);
  });
  ink2.globalCompositeOperation = "source-over";
}
// edges fall on whole pixels, so two neighbours never leave a line between them
function put(g, img, x, y, w, h, ...from) {
  const d = g.canvas.width / innerWidth,
    l = Math.round((x * cam.s + cam.x) * d),
    t = Math.round((y * cam.s + cam.y) * d),
    r = Math.round(((x + w) * cam.s + cam.x) * d),
    b = Math.round(((y + h) * cam.s + cam.y) * d);
  if (from.length) g.drawImage(img, ...from, l, t, r - l, b - t);
  else g.drawImage(img, l, t, r - l, b - t);
}
function thing(g, name, x, y, w, h) {
  if (!seen(x, y, w, h)) return;
  const d = city.width / innerWidth,
    two = [art[name], art[name + "~"]]; // at dusk: the day one, and the night one over it
  if (TM === "night") two.reverse();
  two.forEach((p, i) => {
    const c = p && sprite(p, w, h);
    if (!c) return;
    g.globalAlpha = i && two[0] ? SUN.dark : 1;
    g.drawImage(c, (x * cam.s + cam.x) * d, (y * cam.s + cam.y) * d, w * cam.s * d, h * cam.s * d);
  });
  g.globalAlpha = 1;
}
// where everything that moves is now: [name, x, y, w, h]
const at = (secs, place) => ((calm.matches ? 0 : performance.now() / 1000 / secs) + place) % 1;
const ride = ({ from, go, secs, list }) =>
  list.map(([k, place]) => {
    const [x, y, w, h] = CITY.vehicles[k],
      f = at(secs, place);
    return ["v-" + k, from[0] + x + go[0] * f, from[1] + y + go[1] * f, w, h];
  });
const trains = () => {
  const { box, from, to, rest } = CITY.train,
    go = (p) => ["train", box[0] + p[0], box[1] + p[1], box[2], box[3]];
  return calm.matches
    ? [go(rest)]
    : [0, 33, 66].map((d) => at(98, d / 98)).map((f) => go([0, 1].map((i) => from[i] + (to[i] - from[i]) * f)));
};
// the people. They are a few strokes each, so they need no pictures
const SHIRT = ["#b8584a", "#4f738c", "#d6b05a", "#6b8a68", "#e6dfd0", "#8a6890"],
  LEGS = ["#3d4353", "#5a5148", "#6a7486"],
  dark = (c) =>
    SUN.dark
      ? "rgb(" +
        [1, 3, 5].map((i, n) => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - SUN.dark * [0.58, 0.52, 0.34][n]))) +
        ")"
      : c;
// where someone is on a walk: to the end, then back
function step({ at: line, len, total }, place, speed) {
  const u = at((2 * total) / speed, place) * 2,
    d = (u < 1 ? u : 2 - u) * total,
    i = Math.max(
      1,
      len.findIndex((v) => v >= d),
    ),
    f = (d - len[i - 1]) / (len[i] - len[i - 1]),
    [p, q] = [line[i - 1], line[i]];
  return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, d];
}
function people(layer) {
  const g = ink2,
    r = city.width / innerWidth;
  g.lineCap = "round";
  for (const w of CITY.walks)
    if (w.layer === layer)
      for (const [place, speed, shirt, legs, size] of w.list) {
        const [x, y, d] = step(w, place, speed);
        if (!seen(x - 8, y - 30, 16, 34)) continue;
        const z = cam.s * r * size,
          swing = calm.matches ? 1.2 : Math.sin(d * 4.2) * 2.6,
          X = (x * cam.s + cam.x) * r,
          Y = (y * cam.s + cam.y) * r - Math.abs(swing) * 0.25 * z,
          stroke = (c, width, ...p) => {
            g.strokeStyle = dark(c);
            g.lineWidth = width * z;
            g.beginPath();
            g.moveTo(X + p[0] * z, Y + p[1] * z);
            g.lineTo(X + p[2] * z, Y + p[3] * z);
            g.stroke();
          },
          dot = (c, dy, rx, ry) => {
            g.fillStyle = c;
            g.beginPath();
            g.ellipse(X, Y + dy * z, rx * z, ry * z, 0, 0, 7);
            g.fill();
          };
        dot("#33363c47", 0, 5.5, 2.6);
        stroke(LEGS[legs], 2.2, -0.6, -11.5, swing - 0.4, -1);
        stroke(LEGS[legs], 2.2, 0.6, -11.5, 0.4 - swing, -1);
        stroke(SHIRT[shirt], 7, 0, -16.8, 0, -13.6);
        dot(dark("#2e2829"), -24.4, 3.1, 3.1);
        dot(dark("#d6a884"), -23.2, 2.7, 2.4);
      }
  cut("mask-w" + layer);
}
function traffic() {
  // from the back to the front: what stands in front of a road or a walk also hides everything behind it
  forest();
  people(0);
  for (const near of [false, true]) {
    for (const l of CITY.lanes) if (l.near === near) for (const v of ride(l)) thing(ink2, ...v);
    cut(near ? "mask-b" : "mask-a");
    people(near ? 2 : 1);
  }
  cut("mask-fest");
  ink.drawImage(shelf, 0, 0);
}
function paint(moved) {
  const d = dots(),
    w = Math.round(innerWidth * d),
    h = Math.round(innerHeight * d);
  if (city.width !== w || city.height !== h) {
    city.width = shelf.width = w;
    city.height = shelf.height = h;
    shade.width = w >> 1;
    shade.height = h >> 1;
  }
  if (!base || healing) {
    if (blur.naturalWidth) put(ink, blur, V.x, V.y, V.w, V.h);
    return;
  }
  spare = 3;
  // from the day to the night: the city, the sun on the other walls, the shadows, and the night over all of it
  if (SUN.dark < 1) {
    cover(ink, "day");
    if (SUN.walls > 0) {
      ink.globalAlpha = SUN.walls;
      ink.globalCompositeOperation = "hard-light";
      cover(ink, "walls");
      ink.globalCompositeOperation = "source-over";
    }
    if (SUN.depth > 0 && more.ground) {
      if (moved) shadows();
      ink.globalAlpha = SUN.depth;
      ink.drawImage(shade, 0, 0, w, h);
    }
  }
  if (SUN.dark > 0) {
    ink.globalAlpha = more.day || TM === "day" ? SUN.dark : 1;
    cover(ink, "night");
  }
  ink.globalAlpha = 1;
  ink2.clearRect(0, 0, w, h);
  if (hides().map(ready).every(Boolean)) traffic();
  for (const v of trains()) thing(ink, ...v);
  thing(ink, "station", ...CITY.station);
  if (t === 0) thing(ink, "roof", ...CITY.roof); // when the office opens, the roof is a picture that flies away
}
let fresh = true,
  drawn = 0;
const paintSoon = () => {
  fresh = true;
};
// every frame while the visitor moves the city, and 30 times a second for the traffic
requestAnimationFrame(function tick(n) {
  requestAnimationFrame(tick);
  if (!fresh && (calm.matches || n - drawn < (growing() ? 0 : 30))) return;
  const moved = fresh;
  fresh = false; // a drawing that is not ready asks for one more frame
  if (moved) place();
  drawn = n;
  paint(moved);
});
// a phone can throw away every drawing to free memory, and it does not tell the page. The city has no holes,
// so an empty dot in it means that the drawings are gone: load them again
let healing = false;
const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
probe.canvas.width = probe.canvas.height = 16;
const blank = (img, x, y, w, h) => {
  probe.clearRect(0, 0, 16, 16);
  probe.drawImage(img, x, y, w, h, 0, 0, 16, 16);
  return !probe.getImageData(0, 0, 16, 16).data.some((v, i) => i % 4 === 3 && v);
};
async function heal() {
  if (!base || healing || document.hidden) return;
  // an empty shape hides nothing: make it again from its file
  for (const p of hides().map((k) => art[k]))
    if (p?.art && blank(p.art, 0, 0, p.art.width, p.art.height)) {
      free(p.art);
      Object.assign(p, { art: null, size: 0 });
      paintSoon();
    }
  if (!blank(base, base.width >> 1, base.height >> 1, 1, 1)) return;
  healing = true;
  const n = [TM, FS, SUN],
    lost = base;
  blur.src = CITY.blur[ART + SFX[TM]];
  dropTiles(true);
  for (const p of Object.values(art)) Object.assign(p, { art: null, size: 0, busy: false });
  paintSoon();
  more = {};
  const p = await piece("base", "", n);
  healing = false;
  if (p && base === lost) {
    wear(n, { [n[0]]: p }, art);
    change();
  } else free(p); // the visitor picked another look, or there is no network: the next check tries again
  paintSoon();
}
setInterval(heal, 2000);
for (const e of ["pageshow", "visibilitychange"])
  addEventListener(e, () => {
    paintSoon();
    heal();
  });
calm.addEventListener("change", paintSoon);
