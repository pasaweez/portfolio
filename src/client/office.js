// The flight into the office, the address (#office/me), the dialogs, and the name under the mouse.
function to(v, jump) {
  halt();
  cancelAnimationFrame(raf);
  if (jump || matchMedia("(prefers-reduced-motion:reduce)").matches) {
    t = v;
    document.body.classList.remove("busy");
    draw();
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
        ok();
      }
    })(n);
  });
}
let last = null;
async function route(first) {
  const [p, id] = location.hash.slice(1).split("/"),
    inn = p === "office",
    dlg = id && $("d-" + id);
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
  document.title = inn ? "My office | pasaweez" : "pasaweez";
  tip.style.opacity = 0;
  if (t !== (inn ? 1 : 0)) await to(inn ? 1 : 0, first === true);
  if (inn && !first && !dlg && [document.body, tipH, $("tower").parentNode].includes(document.activeElement))
    document.querySelector("#off h2").focus({ preventScroll: true });
  if (dlg && !dlg.open && location.hash === "#office/" + id) dlg.showModal();
}
document.querySelectorAll("dialog").forEach((d) => {
  d.addEventListener("close", () => {
    if (d.quiet) {
      d.quiet = false;
      return;
    }
    location.replace("#office");
  });
  d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  });
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.querySelector("dialog[open],#look:popover-open") && location.hash)
    location.hash = "";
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
