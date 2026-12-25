// Which light and which festival to show, and the pictures for them. Runs before the page is complete, so the right city loads first.
// two choices, both on Auto until the visitor picks: the light follows the visitor's clock, the festival follows the date in Bangkok.
// A pick is kept for this visit only. For a link: ?time=am, day, pm or night and ?theme=ny, cny, sk, hw, loy, xmas or plain
const Q = new URLSearchParams(location.search),
  FN = CITY.festivals,
  TN = { am: "Morning", day: "Day", pm: "Evening", night: "Night" },
  SFX = { am: "-am", day: "", pm: "-pm", night: "-night" };
const clock = (d = new Date()) => {
  const h = d.getHours();
  return h < 5 || h >= 19 ? "night" : h < 9 ? "am" : h < 16 ? "day" : "pm";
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
{
  const q = Q.get("time") || { light: "day", dark: "night" }[Q.get("mode")],
    f = Q.get("theme");
  if (TN[q]) PICK.time = q;
  if (f) PICK.fest = FN[f] ? f : "plain";
}
const want = () => [
  PICK.time === "auto" ? clock() : PICK.time,
  PICK.fest === "auto" ? today() : PICK.fest === "plain" ? "" : PICK.fest,
];
let TM = "",
  FS = "",
  ART = "",
  base = null, // the whole city, small
  art = {}; // the other pictures of this look: name -> { u, img }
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
    on = (fs || tm === "night") && (!k || CITY.parts[f].includes(k)),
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
// the other pictures of a look. A picture that the city has already is used again
async function dress(tm, fs) {
  const A = fs === "xmas" ? "-xmas" : "",
    n = tm === "night" ? "-night" : "",
    want = Object.fromEntries(["a", "b", "w0", "w1", "w2"].map((k) => ["mask-" + k, "mask-" + k + A + ".webp"]));
  if (fs || n) want["mask-fest"] = "mask-fest-" + (fs || "plain") + n + ".webp";
  for (const k of ["roof", "station", "train", ...Object.keys(CITY.vehicles).map((v) => "v-" + v)]) want[k] = k + A + n + ".svg";
  const all = await Promise.all(
    Object.entries(want).map(async ([k, u]) => {
      if (art[k]?.u === u) return [k, art[k]];
      const img = await load(u);
      return [k, img && { u, of: u.split(".")[0], img }];
    }),
  );
  return Object.fromEntries(all.filter(([, p]) => p));
}
function skin([tm, fs]) {
  TM = tm;
  FS = fs;
  ART = fs === "xmas" ? "-xmas" : "";
  const c = document.body.classList;
  for (const k of ["am", "pm", "night"]) c.toggle(k, k === tm);
  c.toggle("xmas", !!ART);
}
skin(want());
// a slow network: show the blurred city at once, and everything else when the real picture is here
document.body.classList.add("wait");
const blur = new Image();
blur.src = CITY.blur[ART + SFX[TM]] || "";
const firstBase = piece("base", "", [TM, FS]);
