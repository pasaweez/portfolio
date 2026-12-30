// the project panel, with GitHub switched off: the page must use gh.json. Then one project with the real GitHub
const task = await createTaskSpace("city project test", { profileId: "PROFILE" });
const page = task.page("p1"), U = "DIST/index.html?theme=plain&time=day", bad = [], out = {};
const ok = (n, c, x = "") => { if (!c) bad.push(n + " " + JSON.stringify(x)); };
const offline = () => page.evaluate(() => { localStorage.clear(); const f = window.fetch; window.fetch = (u, o) => (String(u).includes("api.github.com") ? Promise.reject(new Error("off")) : f(u, o)); });
const ready = () => page.waitForFunction(() => document.querySelector("#d-project").open && !document.querySelector("#d-project .text").textContent.startsWith("Loading"), undefined, { timeout: 9000 });
const shut = (h) => page.waitForFunction((h) => !document.querySelector("dialog[open]") && location.hash === h, h, { timeout: 4000 });
const open = async (id) => { await page.evaluate((id) => document.querySelector(`.pin[href="#project/${id}"]`).click(), id); await ready(); };
const IDS = ["pukpui", "react-nestjs-boilerplate", "loam", "skills", "inlay", "secretfill", "zen-garden-banner", "papermile", "onbit", "year-in-a-box"];
for (const [w, h] of [[1440, 900], [390, 844], [320, 568]]) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
  await page.goto("about:blank"); await page.goto(U); await offline();
  for (const id of IDS) {
    await open(id);
    const s = await page.evaluate(() => { const b = document.querySelector("#d-project"), m = b.querySelector(".md"), r = (e) => e.getBoundingClientRect(); b.querySelectorAll("details").forEach((d) => (d.open = true)); m.scrollTop = 300; const v = r(b.querySelector(".ver")), i = r(b.querySelector(".icons")); return { words: b.querySelector(".text").textContent.length, folds: b.querySelectorAll(".fold").length, sideways: m.scrollWidth > m.clientWidth, bar: Math.round(r(m).top - r(b).top), overlap: v.right > i.left, inside: r(b).left >= 0 && r(b).right <= innerWidth, app: !b.querySelector(".app").hidden, relative: [...b.querySelectorAll(".text a,.text img")].filter((e) => !/^(https?:|#|mailto:)/.test(e.getAttribute("href") || e.getAttribute("src"))).length }; });
    ok(`${w} ${id}`, s.words > 400 && s.folds > 2 && !s.sideways && s.bar < 60 && !s.overlap && s.inside && !s.relative && s.app === ["inlay", "secretfill", "zen-garden-banner", "papermile"].includes(id), s);
    if (w === 390 && id === "inlay") await page.screenshot({ path: "SHOTS/project.png" });
    await page.keyboard.press("Escape"); await shut("");
  }
}
// a panel grows out of the clicked label, moves in and out, and a phone gets a sheet from below
const moves = async (w, h, act) => {
  await page.evaluate(() => { const d = document.querySelector("#d-project"), t = performance.now(); window.path = []; (function k() { const c = getComputedStyle(d); if (c.display !== "none") path.push([+c.opacity, new DOMMatrix(c.transform).a, new DOMMatrix(c.transform).f]); if (performance.now() - t < 1500) requestAnimationFrame(k); })(); });
  await act(); await page.waitForTimeout(1600); return page.evaluate(() => path);
};
for (const [w, h] of [[1440, 900], [390, 844]]) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
  await page.goto("about:blank"); await page.goto(U); await offline(); await page.waitForTimeout(300);
  const half = (s) => (w > 700 ? s.some(([o, z]) => o > 0 && o < 1 && z > 0.9 && z < 1) : s.some(([, , y]) => y > 5 && y < h * 0.8)), into = await moves(w, h, () => page.click('.pin[href="#project/skills"]'));
  ok(`${w} motion in`, half(into) && into.at(-1).join() === "1,1,0", into.slice(0, 8));
  const away = await moves(w, h, () => page.keyboard.press("Escape")); ok(`${w} motion out`, half(away), away.slice(-8)); await shut("");
}
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
// a link in the README opens its section
await open("react-nestjs-boilerplate"); ok("version", (await page.evaluate(() => document.querySelector("#d-project .ver").textContent)).startsWith("v"));
out.section = await page.evaluate(() => { const a = document.querySelector('#d-project .text a[href="#quick-start"]'); a.click(); const d = document.getElementById("user-content-quick-start"); return [d.open, location.hash, Math.round(d.getBoundingClientRect().top - document.querySelector("#d-project .md").getBoundingClientRect().top)]; });
ok("section link", out.section[0] && out.section[1] === "#project/react-nestjs-boilerplate" && Math.abs(out.section[2]) < 40, out.section);
// Back closes the panel, and a closed panel does not come back
await page.evaluate(() => history.back()); await shut("");
await open("loam"); await page.click("#d-project button"); await shut(""); await page.evaluate(() => history.back()); await page.waitForTimeout(300); ok("Back opened a closed panel", !(await page.evaluate(() => !!document.querySelector("dialog[open]"))));
// from the board in the office, the visitor stays in the office
await page.goto("about:blank"); await page.goto(U + "#office/projects"); await offline(); await page.waitForFunction(() => document.querySelector("#d-projects").open, undefined, { timeout: 8000 });
await page.click('#d-projects a[href="#project/skills"]'); await ready(); ok("still in the office", await page.evaluate(() => t === 1 && document.body.classList.contains("in"))); await page.keyboard.press("Escape"); await shut("#office"); ok("office after closing", await page.evaluate(() => t === 1));
// a shared link opens the panel, and the real GitHub answers
await page.goto("about:blank"); await page.goto(U + "#project/inlay"); await ready();
out.live = await page.evaluate(() => [document.title, Object.keys(localStorage).filter((k) => k.startsWith("gh:repos/pasaweez/inlay")).length, document.querySelector("#d-project .app").href]);
ok("shared link", out.live[0] === "Inlay | pasaweez" && out.live[2].startsWith("https://"), out.live); if (out.live[1] !== 3) console.log("note: GitHub did not answer, the copy was used");
await page.goto("about:blank"); await page.goto(U + "#project/nothing"); await page.waitForTimeout(500); ok("unknown project", !(await page.evaluate(() => !!document.querySelector("dialog[open]"))));
console.log(JSON.stringify(out)); console.log(bad.length ? "FAIL\n" + bad.join("\n").slice(0, 3000) : "all ok"); await task.finish({ keep: [] });
