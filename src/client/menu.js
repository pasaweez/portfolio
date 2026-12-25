// the menu. New pictures load first, then everything changes at once. The camera stays where it is
const look = $("look");
let turn = 0;
function say() {
  const n = want();
  for (const k of ["time", "fest"]) for (const i of look.elements[k]) i.checked = i.value === PICK[k];
  $("now-time").textContent = "now " + TN[clock()].toLowerCase();
  $("now-fest").textContent = today()
    ? "now " + look.querySelector('[value="' + today() + '"]').parentNode.textContent
    : "none today";
  $("fest").hidden = !n[1];
  $("fest").firstChild.textContent = FN[n[1]] || "";
}
async function change() {
  const n = want(),
    my = ++turn;
  say();
  if (n[0] === TM && n[1] === FS) return;
  const [city2, art2] = await Promise.all([piece("base", "", n), dress(...n)]);
  if (my !== turn || !city2) {
    free(city2);
    // no city picture: keep the old city and try again
    if (my === turn)
      setTimeout(() => {
        if (my === turn) change();
      }, 3000);
    return;
  }
  wear(n, city2, art2);
}
function wear(n, city2, art2) {
  if (base !== city2) {
    free(base);
    base = city2;
    dropTiles(true);
  }
  for (const [k, p] of Object.entries(art)) if (art2[k] !== p) free(p.art);
  art = art2;
  skin(n);
  if (art.roof) lid.src = art.roof.u;
  draw();
  sharp();
}
look.onchange = (e) => {
  PICK[e.target.name] = e.target.value;
  try {
    sessionStorage.setItem("look", JSON.stringify(PICK));
  } catch {}
  try {
    history.replaceState(null, "", location.pathname + location.hash);
  } catch {}
  change();
};
look.onsubmit = (e) => e.preventDefault();
say();
// the first look: the city as soon as it is here, then the rest
(async () => {
  const n = [TM, FS];
  for (let first = firstBase; !base; first = piece("base", "", n)) {
    const p = await first;
    if (base) free(p); // the visitor picked another look, and that one was faster
    else if (p) wear(n, p, {});
  }
  document.body.classList.remove("wait");
  const my = turn,
    more = await dress(...n);
  if (my === turn && TM === n[0] && FS === n[1]) wear(n, base, more);
})();
setInterval(change, 60000);
