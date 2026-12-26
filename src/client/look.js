// Which light and which festival to show, and the pictures for them. Runs before the page is complete, so the right city loads first.
// two choices, both on Auto until the visitor picks: the light follows the sun in Bangkok, the festival follows the date there.
// A pick is kept for this visit only. For a link: ?time=17:30, or am, day, pm or night, and ?theme=ny, cny, sk, hw, loy, xmas or plain
const Q = new URLSearchParams(location.search),
  FN = CITY.festivals,
  TIMES = { am: 450, day: 780, pm: 1035, night: 1260 }, // minutes of the day
  SFX = { day: "", night: "-night", walls: "-walls", ground: "-ground" };
const minutes = (v) => {
  const [, h, m] = /^(\d\d?):(\d\d)$/.exec(v) || [];
  return TIMES[v] ?? (h < 24 && m < 60 ? h * 60 + +m : null);
};
const MOON = CITY.moon,
  YEARLY = CITY.yearly;
const today = (at = new Date()) => {
  const d = at.toLocaleDateString("sv", { timeZone: "Asia/Bangkok" }),
    m = d.slice(5),
    f = MOON.find(([, p, q]) => d >= p && d <= q) || YEARLY.find(([, p, q]) => m >= p && m <= q);
  return f ? f[0] : "";
};
const PICK = { time: "auto", fest: "auto" };
try {
  Object.assign(PICK, JSON.parse(sessionStorage.getItem("look")));
} catch {}
if (typeof PICK.time !== "number") PICK.time = "auto";
{
  const q = minutes(Q.get("time") || { light: "day", dark: "night" }[Q.get("mode")]),
    f = Q.get("theme");
  if (q !== null) PICK.time = q;
  if (f) PICK.fest = FN[f] ? f : "plain";
}
const moment = () => (PICK.time === "auto" ? new Date() : momentOf(PICK.time));
// the look to show: day or night (the one that is stronger), the festival, and the light
const want = () => {
  const l = lightAt(moment());
  return [l.dark > 0.5 ? "night" : "day", PICK.fest === "auto" ? today() : PICK.fest === "plain" ? "" : PICK.fest, l];
};
// the pictures that this light needs: by day the city, the walls for the morning and the ground for the shadows. At dusk the night city comes over them
const kinds = (l) => [
  ...(l.dark < 1 ? ["day"] : []),
  ...(l.dark < 1 && l.walls > 0 ? ["walls"] : []),
  ...(l.dark < 1 && l.depth > 0 ? ["ground"] : []),
  ...(l.dark > 0 ? ["night"] : []),
];
let TM = "",
  FS = "",
  ART = "",
  SUN = null, // the light that the city has now
  base = null, // the whole city, small: the day or the night picture
  more = {}, // the other whole pictures: day or night, walls, ground
  art = {}; // the small pictures of this look: name -> { u, img }
// one picture. When it fails it is asked for again, up to 6 times. With `flat` it comes as plain pixels that can be freed
async function load(u, flat) {
  for (let n = 0; n < 7; n++)
    try {
      const i = new Image();
      i.src = u + "?" + CITY.build + (n ? "-" + n : "");
      await i.decode();
      return flat ? await createImageBitmap(i) : i;
    } catch {
      await new Promise((r) => setTimeout(r, (n + 1) * 1500));
    }
  return null;
}
const free = (p) => (p?.close ? p.close() : p?.getContext && (p.width = 0));
// one part of the city ("base", or a tile such as "mid/3-2") with its festival painted on it
async function piece(kind, k, [tm, fs]) {
  const f = "fest-" + (fs || "plain") + (tm === "night" ? "-night" : ""),
    on = (tm === "day" ? fs : tm === "night") && (!k || CITY.parts[f].includes(k)),
    end = (k && "/" + k) + ".webp",
    [img, over] = await Promise.all([
      load(kind + (fs === "xmas" ? "-xmas" : "") + SFX[tm] + end, true),
      on && load(kind + "-" + f + end, true),
    ]);
  if (!on || !img) return img;
  const c = document.createElement("canvas"),
    g = c.getContext("2d");
  c.width = img.width;
  c.height = img.height;
  g.drawImage(img, 0, 0);
  if (over) g.drawImage(over, 0, 0, c.width, c.height);
  free(img);
  free(over);
  return c;
}
// a whole picture. It takes 32 MB, so a phone keeps the ones that only lie over the city at half the size
const phone = () => innerWidth < 700;
async function whole(kind, tm, fs) {
  const p = await piece("base", "", [kind, fs]);
  if (!p || kind === tm || !phone()) return p;
  const s = await createImageBitmap(p, {
    resizeWidth: p.width >> 1,
    resizeHeight: p.height >> 1,
    resizeQuality: "high",
  });
  free(p);
  return s;
}
// the small pictures of a look. At dusk the city has both the day and the night one: the second has a "~" after its name.
// A picture that the city has already is used again
let torn = false; // a picture did not come. The next check asks again
async function dress(tm, fs, l) {
  const A = fs === "xmas" ? "-xmas" : "",
    end = (k) => (k === "night" ? "-night" : ""),
    want = Object.fromEntries(["a", "b", "p", "w0", "w1", "w2"].map((k) => ["mask-" + k, "mask-" + k + A + ".webp"])),
    old = Object.fromEntries(Object.values(art).map((p) => [p.u, p]));
  if (fs || tm === "night") want["mask-fest"] = "mask-fest-" + (fs || "plain") + end(tm) + ".webp";
  for (const k of ["roof", "station", "train", ...Object.keys(CITY.vehicles).map((v) => "v-" + v)]) {
    want[k] = k + A + end(tm) + ".svg";
    if (l.dark > 0 && l.dark < 1) want[k + "~"] = k + A + end(tm === "day" ? "night" : "day") + ".svg";
  }
  const all = await Promise.all(
    Object.entries(want).map(async ([k, u]) => {
      if (old[u]) return [k, old[u]];
      const img = await load(u);
      return [k, img && { u, of: u.split(".")[0], img }];
    }),
  );
  torn = all.some(([, p]) => !p);
  return Object.fromEntries(all.filter(([, p]) => p));
}
// the colour of low sun over everything: pale yellow in the morning, orange and pink in the evening
function skin([tm, fs, l]) {
  TM = tm;
  FS = fs;
  SUN = l;
  ART = fs === "xmas" ? "-xmas" : "";
  const c = document.body.classList,
    css = document.documentElement.style,
    k = l.warm * (1 - l.dark),
    tint = l.am ? ["#ffe9cc", "#fbeee6", "#ebe6ff"] : ["#ffdba6", "#ffd2b4", "#e6c5d8"];
  c.toggle("night", tm === "night");
  c.toggle("xmas", !!ART);
  css.setProperty("--day-room", blend("#cddad6", l.am ? "#dedacf" : "#e5d0ba", l.warm));
  css.setProperty("--wash-on", k > 0.01 ? "block" : "none");
  css.setProperty("--wash", `linear-gradient(100deg, ${tint.map((v) => blend("#ffffff", v, k)).join(", ")})`);
}
skin(want());
// a slow network: show the blurred city at once, and everything else when the real picture is here
document.body.classList.add("wait");
const blur = new Image();
blur.src = CITY.blur[ART + SFX[TM]] || "";
const firstBase = piece("base", "", [TM, FS]);
