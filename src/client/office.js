// The flight into the office, the address (#office/me, #project/inlay), the dialogs, and the name under the mouse.
function to(v, jump) {
  halt();
  cancelAnimationFrame(raf);
  if (jump || matchMedia("(prefers-reduced-motion:reduce)").matches) {
    t = v;
    document.body.classList.remove("busy");
    draw();
    sharp();
    return Promise.resolve();
  }
  document.body.classList.add("busy");
  const from = t,
    n = performance.now(),
    d = 1700 * Math.abs(v - from);
  return new Promise((ok) => {
    (function step(q) {
      t = d ? from + (v - from) * Math.min(1, Math.max(0, (q - n) / d)) : v;
      draw();
      if (t !== v) raf = requestAnimationFrame(step);
      else {
        document.body.classList.remove("busy");
        sharp();
        ok();
      }
    })(n);
  });
}
let last = null;
// A panel grows out of the thing that a mouse or a finger clicked. The keyboard, Back and a shared link have no such place
let clicked = null;
mainEl.addEventListener("click", (e) => (clicked = e.detail && e.target.closest("a") ? e : null), true);
function unfold(d) {
  const e = clicked,
    grow = e && innerWidth > 700 && performance.now() - e.timeStamp < 1000;
  clicked = null;
  d.toggleAttribute("data-grow", !!grow);
  d.showModal();
  d.style.transformOrigin = grow ? `${e.clientX - d.offsetLeft}px ${e.clientY - d.offsetTop}px` : "";
}
async function route(first) {
  const hash = location.hash,
    [p, id] = hash.slice(1).split("/"),
    show = p === "project" && Object.hasOwn(CITY.projects, id),
    inn = p === "office" || (show && document.body.classList.contains("in")), // a project opens where the visitor is
    dlg = show ? $("d-project") : inn && id && $("d-" + id);
  // one panel takes the place of another: the dim behind them stays as it is
  if (dlg && !dlg.open && t === (inn ? 1 : 0) && document.querySelector("dialog[open]")) {
    document.body.classList.add("swap");
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("swap")));
  }
  document.querySelectorAll("dialog[open]").forEach((d) => {
    if (d !== dlg) {
      d.quiet = true;
      d.close();
    }
  });
  document.body.classList.toggle("in", inn);
  document
    .querySelectorAll("[data-nav]")
    .forEach((n) =>
      n.dataset.nav === (inn ? "office" : "home")
        ? n.setAttribute("aria-current", "page")
        : n.removeAttribute("aria-current"),
    );
  document.title = show ? CITY.projects[id][0] + " | pasaweez" : inn ? "My office | pasaweez" : "pasaweez";
  tip.style.opacity = 0;
  if (t !== (inn ? 1 : 0)) await to(inn ? 1 : 0, first === true);
  if (inn && !first && !dlg && [document.body, tipH, $("tower").parentNode].includes(document.activeElement))
    document.querySelector("#off h2").focus({ preventScroll: true });
  if (location.hash !== hash) return;
  if (show) project(id);
  else if (dlg && !dlg.open) unfold(dlg);
}
document.querySelectorAll("dialog").forEach((d) => {
  d.addEventListener("close", () => {
    if (d.quiet) {
      d.quiet = false;
      return;
    }
    location.replace(document.body.classList.contains("in") ? "#office" : "#");
  });
  d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  });
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.querySelector("dialog[open],#look:popover-open") && location.hash)
    location.hash = "";
});
// a click beside the room goes back to the city
mainEl.addEventListener("click", (e) => {
  if (t === 1 && (e.target === mainEl || e.target === room)) location.hash = "";
});
room.addEventListener("pointermove", (e) => {
  const h = e.target.closest(".hit");
  tip.style.opacity = h && e.pointerType === "mouse" ? 1 : 0;
  if (h) {
    tip.textContent = h.getAttribute("aria-label");
    tip.style.left = e.clientX + "px";
    tip.style.top = e.clientY + "px";
  }
});
room.addEventListener("pointerleave", () => (tip.style.opacity = 0));
