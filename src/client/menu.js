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
  const ok = await Promise.all(
    [...new Set(art(...n).map(([, u]) => u))].map((u) => {
      const i = new Image();
      i.src = u;
      return i.decode().then(
        () => true,
        () => !u.startsWith("city"),
      );
    }),
  );
  if (my !== turn) return;
  if (ok.includes(false)) {
    setTimeout(() => {
      if (my === turn) change();
    }, 3000);
    return;
  } // no city picture: keep the old city and try again
  const old = [TM, ART].join();
  skin(n);
  if (old !== [TM, ART].join()) {
    for (const e of tiles.values()) e.remove();
    tiles.clear();
    sharp();
  }
  draw();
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
setInterval(change, 60000);
