// The camera: where the city is, how it moves, and which sharp tiles load.
const { view: V, tower: HQ, officeAt: AT, roomAt: RO, roomSize: R, labels: PINS, towerTop: TOPY } = CITY,
  M = 19 / 64,
  B = [256, 1280, 130, 892],
  LIFT = 230;
const $ = (i) => document.getElementById(i);
skin([TM, FS]);
const city = $("city"),
  lid = $("lid"),
  room = $("room"),
  back = $("back"),
  mist = $("mist"),
  map = $("hitmap"),
  tipH = document.querySelector(".tip-home"),
  tip = $("tip"),
  move = $("move"),
  cars = $("cars"),
  wash = $("wash"),
  mainEl = document.querySelector("main"),
  pins = [...document.querySelectorAll(".pin")];
let a, // the camera over the city
  b, // the camera when the room is open
  cam, // where the city is drawn now
  base,
  t = 0,
  raf = 0;
// phones: the tower top sits under the text, and a short screen moves the city up so the lowest label stays on the screen
function towerAt(s) {
  const low = Math.max(...PINS.map((p) => p[1])) - TOPY;
  return Math.min(306, Math.max($("home").getBoundingClientRect().bottom + 48, innerHeight - 9 - low * s));
}
function measure(stay) {
  const w = innerWidth,
    h = innerHeight,
    small = w <= 700;
  // the tower fills about half the height, so the whole neighbourhood shows
  // the first view is made for the heading. The city is bigger than the screen on every side, so nothing jumps when the drag starts
  halt();
  const s0 = small ? w / 1700 : Math.max((0.47 * h) / 1040, w / 3680, h / 2480);
  if (stay === true && document.body.classList.contains("moved")) a = keep(a);
  else {
    a = keep({
      s: s0,
      x: (small ? 0.62 : 0.58) * w - HQ[0] * s0,
      y: small ? towerAt(s0) - TOPY * s0 : Math.max(h * 0.57 - HQ[1] * s0, 64 - TOPY * s0),
    });
    document.body.classList.remove("moved");
  }
  base = a.s;

  const top = small ? 210 : 165,
    f = Math.min((w - (small ? 12 : 64)) / (B[1] - B[0]), (h - top - 28) / (B[3] - B[2]), 1.25),
    s = f / M;
  const rx = w / 2 - ((B[0] + B[1]) / 2) * f,
    ry = small
      ? top + (h - top - (B[3] - B[2]) * f) * 0.35 - B[2] * f
      : top + (h - top - 24) / 2 - ((B[2] + B[3]) / 2) * f;
  b = { s, x: rx + RO[0] * f - AT[0] * s, y: ry + RO[1] * f - AT[1] * s };
  // behind the open room the city stays small, so the streets show on every side, and big enough to fill the screen
  const cx = b.x + AT[0] * s,
    cy = b.y + AT[1] * s;
  b.city = Math.max(
    small ? 0.27 : 0.46,
    cx / (AT[0] - V.x),
    (w - cx) / (V.x + V.w - AT[0]),
    cy / (AT[1] - V.y),
    (h - cy) / (V.y + V.h - AT[1]),
  );
  size();
  room.setAttribute("width", R[0] * f);
  room.setAttribute("height", R[1] * f);
  room.f = f;
  draw();
  sharp();
}
function size() {
  cars.style.setProperty("--u", base + "px");
  for (const e of [city, lid, map, move, cars]) {
    e.style.width = V.w * base + "px";
    e.style.height = V.h * base + "px";
  }
}
const least = () => Math.max(innerWidth / V.w, innerHeight / V.h);
function keep(c) {
  const w = innerWidth,
    h = innerHeight,
    s = Math.min(1.1, Math.max(c.s, least()));
  return {
    s,
    x: Math.min(-V.x * s, Math.max(w - (V.x + V.w) * s, c.x)),
    y: Math.min(-V.y * s, Math.max(h - (V.y + V.h) * s, c.y)),
  };
}
// after a quick drag the city glides on and slows down
let glide = 0;
const halt = () => {
  cancelAnimationFrame(glide);
  glide = 0;
};
function slide(vx, vy) {
  halt();
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  let l = performance.now();
  glide = requestAnimationFrame(function step(n) {
    const d = Math.min(40, Math.max(0, n - l)),
      k = Math.exp(-d / 340);
    l = n;
    const p = a.x,
      q = a.y;
    view({ s: a.s, x: a.x + vx * d, y: a.y + vy * d });
    if (d && a.x === p) vx = 0;
    if (d && a.y === q) vy = 0;
    vx *= k;
    vy *= k;
    glide = t === 0 && Math.hypot(vx, vy) > 0.015 ? requestAnimationFrame(step) : 0;
  });
}
let later = 0,
  lastSharp = 0;
// the whole city is one picture. When it is shown larger than that picture, sharp tiles load for the part on screen
const TX = 8,
  TY = 6,
  tiles = new Map(),
  TOPTILE = Math.floor(((HQ[0] - V.x) / V.w) * TX) + "-" + Math.floor(((TOPY + 150 - V.y) / V.h) * TY); // the tile with the tower top stays loaded, for the move into the room
function sharp(c = cam) {
  if (document.body.classList.contains("wait")) return; // the whole city first
  const w = V.w / TX,
    h = V.h / TY,
    on = new Set([TOPTILE]);
  if (c.s * devicePixelRatio > 0.77)
    for (let i = 0; i < TX; i++)
      for (let j = 0; j < TY; j++) {
        const x = (V.x + i * w) * c.s + c.x,
          y = (V.y + j * h) * c.s + c.y;
        if (x < innerWidth && x + w * c.s > 0 && y < innerHeight && y + h * c.s > 0) on.add(i + "-" + j);
      }
  for (const [k, e] of tiles)
    if (!on.has(k)) {
      e.remove();
      tiles.delete(k);
    }
  for (const k of on)
    if (!tiles.has(k)) {
      const [i, j] = k.split("-"),
        e = new Image();
      e.alt = "";
      e.src = "tiles" + ART + SFX[TM] + "/" + k + ".webp";
      e.style.cssText =
        "left:" + (i * 100) / TX + "%;top:" + (j * 100) / TY + "%;width:" + 100 / TX + "%;height:" + 100 / TY + "%";
      tiles.set(k, e);
      e.decode().then(
        () => {
          if (tiles.get(k) === e) city.append(e);
        },
        () => tiles.delete(k),
      );
    }
}
pic.addEventListener("load", () => sharp(), { once: true });
function view(c) {
  a = keep(c);
  document.body.classList.add("moved");
  draw();
  const n = performance.now();
  if (n - lastSharp > 220) {
    lastSharp = n;
    sharp();
  }
  clearTimeout(later);
  later = setTimeout(() => {
    if (t === 0) {
      sharp();
      if (a.s !== base) {
        base = a.s;
        size();
        draw();
      }
    }
  }, 160);
} // sharp again after a zoom
function zoom(f, x = innerWidth / 2, y = innerHeight / 2) {
  const s = Math.min(1.1, Math.max(a.s * f, least())),
    k = s / a.s;
  view({ s, x: x - (x - a.x) * k, y: y - (y - a.y) * k });
}
const ease = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2),
  part = (v, p, q) => Math.min(1, Math.max(0, (v - p) / (q - p)));
function draw() {
  const e = ease(part(t, 0.08, 1)),
    s = a.s * Math.pow(b.s / a.s, e),
    k = (s - a.s) / (b.s - a.s),
    x = a.x + (b.x - a.x) * k,
    y = a.y + (b.y - a.y) * k,
    c = a.s * Math.pow(b.city / a.s, ease(part(t, 0.08, 0.6))), // the room grows more than the city, around the same point
    up = ease(part(t, 0.1, 0.62));
  cam = { s: c, x: x + AT[0] * (s - c), y: y + AT[1] * (s - c) };
  const tr = (dy) =>
    "translate(" + (cam.x + V.x * c) + "px," + (cam.y + (V.y + dy) * c) + "px) scale(" + c / base + ")";
  city.style.transform = map.style.transform = move.style.transform = cars.style.transform = tr(0);
  lid.style.transform = tr(-LIFT * up);
  lid.style.opacity = 1 - part(t, 0.26, 0.5);
  lid.style.visibility = t > 0.6 ? "hidden" : "";
  const m = s * M,
    on = t > 0.09;
  room.style.visibility = on ? "visible" : "hidden";
  room.style.transform =
    "translate(" + (x + AT[0] * s - RO[0] * m) + "px," + (y + AT[1] * s - RO[1] * m) + "px) scale(" + m / room.f + ")";
  back.style.opacity = part(t, 0.62, 0.9);
  $("edge").style.opacity = part(t, 0.66, 0.92);
  wash.style.opacity = 1 - part(t, 0.45, 0.8);
  mist.style.opacity = 1 - part(t, 0, 0.3);
  map.style.visibility = t > 0 ? "hidden" : "";
  room.style.pointerEvents = t >= 1 ? "" : "none";
  const put = (e, px, py) =>
    (e.style.transform = "translate(" + (px * a.s + a.x) + "px," + (py * a.s + a.y - 7) + "px) translate(-50%,-100%)");
  put(tipH, HQ[0], TOPY);
  PINS.forEach((p, i) => put(pins[i], p[0] - (ART ? p[2] : 0), p[1] - (ART ? p[3] : 0)));
}
// drag to move, wheel or two fingers to zoom, arrow keys too
const down = new Map();
let far = 0,
  noClick = false,
  trail = [];
addEventListener(
  "pointerdown",
  () => {
    if (!down.size) noClick = false;
  },
  true,
); // a touch drag ends without a click, so clear the mark before the next tap
mainEl.addEventListener("pointerdown", (e) => {
  if (t !== 0 || e.button || e.target.closest(".links,#off,header,#ctl,#fest,#mode")) return;
  halt();
  trail = [];
  if (!down.size) far = 0;
  down.set(e.pointerId, [e.clientX, e.clientY]);
});
addEventListener("pointermove", (e) => {
  const o = down.get(e.pointerId);
  if (!o || t !== 0) return;
  const n = [e.clientX, e.clientY];
  if (down.size === 1) {
    far += Math.hypot(n[0] - o[0], n[1] - o[1]);
    down.set(e.pointerId, n);
    if (far < 6) return;
    noClick = true;
    document.body.classList.add("drag");
    trail.push([e.timeStamp, ...n]);
    view({ s: a.s, x: a.x + n[0] - o[0], y: a.y + n[1] - o[1] });
  } else {
    const other = [...down].find(([id]) => id !== e.pointerId)[1],
      d = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]);
    noClick = true;
    const f = d(n) / Math.max(1, d(o));
    down.set(e.pointerId, n);
    zoom(f, (n[0] + other[0]) / 2, (n[1] + other[1]) / 2);
  }
});
// a double tap zooms in around the finger
let tap = [-1e3, 0, 0];
function twice(e) {
  const [at, x, y] = tap;
  tap = [e.timeStamp, e.clientX, e.clientY];
  if (e.timeStamp - at > 320 || Math.hypot(e.clientX - x, e.clientY - y) > 30) return;
  tap[0] = -1e3;
  noClick = true;
  let left = 12;
  halt();
  glide = requestAnimationFrame(function step() {
    zoom(1.04, e.clientX, e.clientY);
    glide = --left && t === 0 ? requestAnimationFrame(step) : 0;
  });
}
for (const n of ["pointerup", "pointercancel"])
  addEventListener(n, (e) => {
    if (!down.delete(e.pointerId)) return;
    if (n === "pointerup" && e.pointerType === "touch" && !noClick && !down.size) twice(e);
    if (!down.size) {
      document.body.classList.remove("drag");
      const l = trail.filter((p) => e.timeStamp - p[0] < 90),
        d = l.length > 1 ? l.at(-1)[0] - l[0][0] : 0;
      if (n === "pointerup" && d > 8) slide((l.at(-1)[1] - l[0][1]) / d, (l.at(-1)[2] - l[0][2]) / d);
    }
    trail = [];
  });
addEventListener(
  "click",
  (e) => {
    if (noClick && e.detail) {
      e.preventDefault();
      e.stopPropagation();
      noClick = false;
    }
  },
  true,
);
mainEl.addEventListener("dragstart", (e) => e.preventDefault());
mainEl.addEventListener(
  "wheel",
  (e) => {
    if (t !== 0) return;
    e.preventDefault();
    halt();
    zoom(Math.exp(-Math.max(-80, Math.min(80, e.deltaY)) * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY);
  },
  { passive: false },
);
$("zi").onclick = () => {
  halt();
  zoom(1.35);
};
$("zo").onclick = () => {
  halt();
  zoom(1 / 1.35);
};
$("reset").onclick = () => measure();
addEventListener("keydown", (e) => {
  const d = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
  if (
    d &&
    t === 0 &&
    !e.altKey &&
    !e.metaKey &&
    !e.ctrlKey &&
    !document.querySelector("dialog[open],#look:popover-open")
  ) {
    halt();
    e.preventDefault();
    view({ s: a.s, x: a.x + d[0], y: a.y + d[1] });
  }
});
// a label that gets the keyboard focus outside the screen brings the camera with it
mainEl.addEventListener("focusin", (e) => {
  const p = e.target.closest(".pin,.tip-home");
  if (!p || t !== 0 || !p.matches(":focus-visible")) return;
  const r = p.getBoundingClientRect(),
    by = (from, to, lo, hi) => (from < lo ? lo - from : to > hi ? hi - to : 0),
    dx = by(r.left, r.right, 16, innerWidth - 16),
    dy = by(r.top, r.bottom, 70, innerHeight - 80);
  if (dx || dy) {
    halt();
    view({ s: a.s, x: a.x + dx, y: a.y + dy });
  }
});
