const task = await createTaskSpace("city drag MODE", { profileId: "PROFILE" });
const page = task.page("p1"), out = {}, D = "DIST/";
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }); // in a narrow window the heading covers a label
await page.goto(D + "index.html?theme=xmas&mode=MODE");
const cam = () => page.evaluate(() => ({ s: +a.s.toFixed(3), x: Math.round(a.x), y: Math.round(a.y), moved: document.body.classList.contains("moved"), hash: location.hash, url: location.href.slice(0, 40) }));
const rec = () => page.evaluate(() => { window.fr = []; let l = performance.now(); window.on = true; (function f(n) { fr.push(n - l); l = n; if (on) requestAnimationFrame(f); })(l); });
const stat = () => page.evaluate(() => { on = false; const q = fr.slice(2).sort((x, y) => x - y); return { n: q.length, med: +q[q.length >> 1].toFixed(1), p95: +q[Math.floor(q.length * .95)].toFixed(1), max: +q.at(-1).toFixed(1) }; });
out.start = await cam(); out.trees = await page.waitForFunction(() => TREES.length > 0 && born, undefined, { timeout: 9000 }).then(() => page.evaluate(() => TREES.length)).catch(() => 0);
out.trainMoves = await page.evaluate(async () => { const x = trains()[0][1]; await new Promise((r) => setTimeout(r, 700)); return Math.round(trains()[0][1] - x); });
out.links = await page.evaluate(() => [...document.querySelectorAll(".pin,.tip-home")].map((p) => { const r = p.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [p.textContent, p.getAttribute("href"), e === p, r.x > 0 && r.right < innerWidth && r.y > 0 && r.bottom < innerHeight]; }));
await rec(); await page.mouse.move(700, 480); await page.mouse.down(); for (let i = 1; i <= 25; i++) await page.mouse.move(700 - i * 9, 480 - i * 4); await page.mouse.up(); out.dragFrames = await stat(); out.afterDrag = await cam();

const home = () => page.evaluate(() => getComputedStyle(document.getElementById("home")).visibility);
out.home = [await home()]; await page.waitForFunction(() => getComputedStyle(document.getElementById("home")).visibility === "visible", undefined, { timeout: 9000 }).catch(() => {}); out.home.push(await home()); // away during the drag, back after it
out.people = await page.evaluate(async () => { const now = () => CITY.walks.flatMap((w) => w.list.map(([p, v]) => step(w, p, v))), q = now(); await new Promise((r) => setTimeout(r, 700)); const n = now(); return [n.length, n.filter((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1]) > 3).length, n.filter((p) => seen(p[0], p[1], 1, 1)).length]; });
await rec(); for (let i = 0; i < 4; i++) await page.mouse.wheel(0, -80); await page.waitForTimeout(600); out.zoomFrames = await stat(); out.afterWheel = await cam(); await page.screenshot({ path: "SHOTS/" + "zoomed.png" });
await page.click("#zo"); out.afterMinus = await cam(); await page.keyboard.press("ArrowLeft"); out.afterArrow = await cam();
await page.click("#reset"); out.afterReset = await cam();
const p = await page.evaluate(async () => { for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); /* the city moves in the next frame */ const r = document.getElementById("tower").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height * .5]; });
await rec(); await page.mouse.click(p[0], p[1]); await page.waitForFunction(() => t === 1 && location.hash === "#office" && room.style.pointerEvents === "", undefined, { timeout: 8000 }); out.roomFrames = await stat();
out.things = "";
for (const id of ["me","projects","process","tools","pukpui","inlay","zen","books","window","talk"]) {
  const q = await page.evaluate((id) => { const h = document.querySelector('.hit[data-id="' + id + '"]'), r = h.getBoundingClientRect(); for (let i = 1; i < 20; i++) for (let j = 1; j < 20; j++) { const x = r.x + r.width * i / 20, y = r.y + r.height * j / 20; if (document.elementFromPoint(x, y)?.closest(".hit") === h) return [x, y]; } }, id);
  await page.mouse.click(q[0], q[1]); await page.waitForFunction((id) => document.getElementById("d-" + id).open, id, { timeout: 3000 }); await page.keyboard.press("Escape"); await page.waitForFunction(() => !document.querySelector("dialog[open]") && location.hash === "#office", undefined, { timeout: 3000 }); out.things += id + " ok, "; }
await page.keyboard.press("Escape"); await page.waitForFunction(() => t === 0, undefined, { timeout: 6000 }); out.back = await cam();
await page.evaluate(() => { location.hash = "#office"; }); await page.waitForFunction(() => t === 1 && room.style.pointerEvents === "", undefined, { timeout: 8000 }); await page.mouse.click(60, 700); await page.waitForFunction(() => t === 0 && !location.hash, undefined, { timeout: 6000 }).catch(() => { out.beside = "stays in the office"; });
await page.evaluate(() => history.back()); await page.waitForTimeout(300); const reopened = await page.evaluate(() => !!document.querySelector("dialog[open]"));
const wrong = out.links.filter((l) => !l[1] || !l[2] || !l[3] || l[0] === "undefined"); if (out.links.length !== 11) wrong.push("labels: " + out.links.length); if (out.beside) wrong.push(out.beside); if (out.home.join() !== "hidden,visible") wrong.push("heading: " + out.home); if (out.people[1] < out.people[0] * 0.8 || out.people[2] < 20) wrong.push("people: " + out.people); if (!out.trees) wrong.push("no trees in the park"); if (reopened) wrong.push("Back opened a closed dialog");
console.log(JSON.stringify(out)); console.log(wrong.length ? "FAIL " + JSON.stringify(wrong) : "all ok");
await task.finish({ keep: [] });
