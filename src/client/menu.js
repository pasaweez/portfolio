// the menu. New pictures load first, then everything changes at once. The camera stays where it is
const look = $("look"),
  hour = look.elements.time;
let turn = 0,
  dayShown = "";
function say() {
  const n = want(),
    now = PICK.time === "auto",
    d = moment();
  for (const i of look.elements.fest) i.checked = i.value === PICK.fest;
  hour.value = minuteOf(d);
  $("hour").textContent = hourOf(d) + (now ? " now" : "");
  hour.setAttribute("aria-valuetext", hourOf(d));
  $("live").style.visibility = now ? "hidden" : "";
  // the slider shows the sky of this day
  if (dayShown !== bkk(d).slice(0, 10)) {
    dayShown = bkk(d).slice(0, 10);
    const [rise, set] = sunTimes(d).map((m) => hourOf(momentOf(m, d)));
    $("rise").textContent = "Sunrise " + rise;
    $("set").textContent = "Sunset " + set;
    const sky = [...Array(49)].map((_, i) => {
      const l = lightAt(momentOf(i * 30, d));
      return l.dark > 0 ? blendAll(l) : blend("#9cc7dc", "#f2b36b", l.warm);
    });
    hour.style.setProperty("--sky", `linear-gradient(90deg, ${sky.join(", ")})`);
  }
  $("now-fest").textContent = today()
    ? "now " + look.querySelector('[value="' + today() + '"]').parentNode.textContent
    : "none today";
  $("fest").hidden = !n[1];
  $("fest").firstChild.textContent = FN[n[1]] || "";
}
const blendAll = (l) => blend("#f2b36b", "#27335c", l.dark);
async function change() {
  const n = want(),
    my = ++turn,
    [tm, fs, l] = n;
  say();
  if (!base) return; // the first look comes from below
  // a picture at half the size is not enough for the city itself
  const have = fs === FS ? { ...more, [TM]: base } : {},
    lack = kinds(l).filter((k) => !have[k] || (k === tm && have[k].width < base.width)),
    dusk = (l.dark > 0 && l.dark < 1) !== !!art["roof~"];
  if (!lack.length && !dusk && !torn && art.roof && tm === TM && fs === FS) return wear(n, have, art);
  const [got, art2] = await Promise.all([Promise.all(lack.map((k) => whole(k, tm, fs))), dress(tm, fs, l)]),
    all = Object.fromEntries(lack.map((k, i) => [k, got[i]]).filter(([, p]) => p));
  if (my !== turn) {
    // the visitor moved on. The next look can use these, when it is the same festival
    if (fs === FS) for (const [k, p] of Object.entries(all)) k === TM || more[k] ? free(p) : (more[k] = p);
    else Object.values(all).forEach(free);
    return;
  }
  // no city picture: keep the old city and try again
  if (!all[tm] && !have[tm]) {
    Object.values(all).forEach(free);
    setTimeout(() => {
      if (my === turn) change();
    }, 3000);
    return;
  }
  // the pictures can have changed while these loaded
  wear(n, { ...(fs === FS ? { ...more, [TM]: base } : {}), ...all }, art2);
}
// puts on a look: all its whole pictures (kind -> picture) and its small pictures
function wear(n, all, art2) {
  if (phone()) all = Object.fromEntries(Object.entries(all).filter(([k]) => k === n[0] || kinds(n[2]).includes(k)));
  const old = Object.values({ ...more, [TM]: base }),
    { [n[0]]: main, ...rest } = all,
    other = n[1] !== FS;
  for (const p of old) if (p && !Object.values(all).includes(p)) free(p);
  base = main;
  more = rest;
  if (other) dropTiles(true);
  const keep = new Set(Object.values(art2));
  for (const p of Object.values(art)) if (!keep.has(p)) free(p.art);
  const roof = art.roof;
  art = art2;
  skin(n);
  if (art.roof && art.roof !== roof) lid.src = art.roof.img.src;
  draw();
  sharp();
}
look.onchange = look.oninput = (e) => {
  if (e.target === hour) PICK.time = +hour.value;
  else PICK.fest = e.target.value;
  picked();
};
$("live").onclick = () => {
  PICK.time = "auto";
  picked();
  hour.focus();
};
function picked() {
  change();
  try {
    sessionStorage.setItem("look", JSON.stringify(PICK));
  } catch {}
  try {
    if (location.search) history.replaceState(null, "", location.pathname + location.hash);
  } catch {}
}
look.onsubmit = (e) => e.preventDefault();
say();
// the first look: the city as soon as it is here, then the rest
(async () => {
  const n = [TM, FS, SUN];
  for (let first = firstBase; !base; first = piece("base", "", n)) {
    const p = await first;
    if (base)
      free(p); // the visitor picked another look, and that one was faster
    else if (p) wear(n, { [n[0]]: p }, {});
  }
  document.body.classList.remove("wait");
  change();
})();
setInterval(change, 20000);
