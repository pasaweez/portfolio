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
  ART = "";
const deco = new Image();
function art(tm, fs) {
  const A = fs === "xmas" ? "-xmas" : "",
    n = tm === "night" ? "-night" : "",
    l = [...document.querySelectorAll("[data-n]")].map((e) => [
      e,
      e.id === "pic" ? "city" + A + SFX[tm] + ".webp" : e.dataset.n + A + n + ".svg",
    ]);
  return fs || n ? [...l, [deco, "fest-" + (fs || "plain") + n + ".svg"]] : l;
}
function skin([tm, fs]) {
  TM = tm;
  FS = fs;
  ART = fs === "xmas" ? "-xmas" : "";
  const c = document.body.classList;
  for (const k of ["am", "pm", "night"]) c.toggle(k, k === tm);
  c.toggle("xmas", !!ART);
  deco.hidden = !fs && tm !== "night";
  for (const [e, u] of art(tm, fs))
    if (e.getAttribute("src") !== u) {
      e.tries = 0;
      if (e.id !== "pic") e.fetchPriority = "low"; // the city comes first
      e.src = u;
    }
}
// a picture that fails is asked for again, up to 6 times
addEventListener(
  "error",
  (e) => {
    const i = e.target,
      u = i.tagName === "IMG" && (i.dataset.n || i === deco) && i.getAttribute("src");
    if (!u || (i.tries = (i.tries || 0) + 1) > 6) return;
    setTimeout(() => {
      if (i.getAttribute("src") === u) i.src = u.split("?")[0] + "?" + i.tries;
    }, i.tries * 1500);
  },
  true,
);
deco.alt = "";
deco.className = "deco";
document.getElementById("cars").append(deco);
skin(want());
// a slow network: show the blurred city at once, and everything else when the real picture is here
const cityEl = document.getElementById("city"),
  pic = document.getElementById("pic");
document.body.classList.add("wait");
cityEl.style.backgroundImage = `url(${CITY.blur[ART + SFX[TM]] || ""})`;
pic.addEventListener(
  "load",
  () => {
    document.body.classList.remove("wait");
    cityEl.style.backgroundImage = "";
  },
  { once: true },
);
