// The project panel (#project/inlay). The README, the version and the app link come from GitHub when a visitor opens it,
// so they are never old. The browser keeps each answer for an hour, because GitHub allows 60 questions an hour.
// When GitHub does not answer, the panel uses gh.json, the copy from the day of the build.
const REPO = (id) => "https://github.com/pasaweez/" + id;
let copy;
async function ask(path, html) {
  const key = "gh:" + path;
  let kept;
  try {
    kept = JSON.parse(localStorage.getItem(key));
  } catch {}
  if (kept && Date.now() - kept.at < 36e5) return kept.v;
  try {
    const r = await fetch("https://api.github.com/" + path, {
      headers: { Accept: html ? "application/vnd.github.html" : "application/vnd.github+json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) throw new Error(r.status);
    const v = html ? await r.text() : await r.json();
    try {
      localStorage.setItem(key, JSON.stringify({ at: Date.now(), v }));
    } catch {}
    return v;
  } catch {
    if (kept) return kept.v;
    copy ||= fetch("gh.json").then((r) => r.json());
    return copy.then(
      (c) => c[path],
      () => (copy = null),
    );
  }
}
// GitHub's HTML, made ready for the panel: full addresses, no badges, and each section folded
function tidy(html, id, branch) {
  const d = new DOMParser().parseFromString(html, "text/html"),
    box = d.querySelector("article") || d.body,
    all = (q, f) => box.querySelectorAll(q).forEach(f),
    raw = `https://raw.githubusercontent.com/pasaweez/${id}/${branch}/`;
  all(".markdown-heading > .anchor", (e) => (e.parentNode.id = e.id));
  all("script,style,iframe,form,.anchor,h1,picture source", (e) => e.remove());
  all('img[src*="camo.githubusercontent"],img[src*="badge.svg"]', (e) => (e.closest("a") || e).remove());
  all(".js-render-needs-enrichment", (e) => {
    const a = d.createElement("a");
    a.href = REPO(id) + "#readme";
    a.textContent = "See the diagram on GitHub";
    e.replaceWith(a);
  });
  all("img", (e) => {
    e.src = new URL(e.getAttribute("src"), raw).href;
    e.loading = "lazy";
  });
  all("a[href]", (e) => {
    const u = e.getAttribute("href");
    if (u[0] !== "#") e.href = new URL(u, `${REPO(id)}/blob/${branch}/`).href;
  });
  all("p", (e) => {
    if (!e.textContent.trim() && !e.querySelector("img,video")) e.remove();
  });
  all("table", (e) => {
    const w = d.createElement("div");
    w.className = "wide";
    e.replaceWith(w);
    w.append(e);
  });
  all("h2", (h) => {
    const top = h.closest(".markdown-heading") || h,
      fold = d.createElement("details"),
      name = d.createElement("summary");
    fold.className = "fold";
    fold.id = top.id;
    name.textContent = h.textContent;
    fold.append(name);
    for (let n = top.nextSibling; n && !(n.matches?.("h2") || n.querySelector?.(":scope > h2")); n = top.nextSibling)
      fold.append(n);
    top.replaceWith(fold);
  });
  return box.childNodes;
}
let opened = 0;
async function project(id) {
  const box = $("d-project"),
    q = (s) => box.querySelector(s),
    my = ++opened,
    text = q(".text"),
    app = q(".app");
  [$("t-project").textContent, q(".about").textContent] = CITY.projects[id];
  q(".ver").textContent = "";
  q(".code").href = REPO(id);
  app.hidden = true;
  text.textContent = "Loading the README from GitHub…";
  box.classList.remove("late");
  box.classList.add("wait");
  const since = performance.now();
  if (!box.open) unfold(box);
  q(".md").scrollTop = 0;
  const [repo, releases, readme] = await Promise.all([
    ask("repos/pasaweez/" + id),
    ask(`repos/pasaweez/${id}/releases?per_page=1`),
    ask(`repos/pasaweez/${id}/readme`, true),
  ]);
  if (my !== opened) return;
  box.classList.remove("wait");
  box.classList.toggle("late", performance.now() - since > 50); // an answer that was kept is there at once
  q(".ver").textContent = releases?.[0]?.tag_name || "";
  if (repo?.homepage?.startsWith("https://")) {
    app.href = repo.homepage;
    app.hidden = false;
  }
  if (readme) text.replaceChildren(...tidy(readme, id, repo?.default_branch || "main"));
  else text.textContent = "GitHub did not answer. The button with the cat opens the project there.";
}
// a link inside the README opens its section here
$("d-project").addEventListener("click", (e) => {
  const a = e.target.closest('.text a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  const to = document.getElementById("user-content-" + decodeURIComponent(a.getAttribute("href").slice(1)));
  if (!to) return;
  if (to.closest("details")) to.closest("details").open = true;
  to.scrollIntoView();
});
