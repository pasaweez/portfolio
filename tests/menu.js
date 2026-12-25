// this browser slows an idle page to 10 frames a second after one second, so each speed test is shorter than that
// drag, glide, zoom, vehicles, the menu and the clock, on a desktop or a phone size
const task = await createTaskSpace("city menu test", { profileId: "PROFILE" });
const page = task.page("p1"), D = "DIST/", U = D + "index.html", bad = [], out = {};
const ok = (n, c, x = "") => { if (!c) bad.push(n + " " + JSON.stringify(x)); };
const cam = () => page.evaluate(() => [a.s, a.x, a.y].map((v) => +v.toFixed(3)));
const rec = () => page.evaluate(() => { window.fr = []; let l = performance.now(); window.on = true; (function f(n) { fr.push(n - l); l = n; if (on) requestAnimationFrame(f); })(l); });
const stat = () => page.evaluate(() => { on = false; const q = fr.slice(2).sort((x, y) => x - y); return { n: q.length, med: +q[q.length >> 1].toFixed(1), p95: +q[Math.floor(q.length * .95)].toFixed(1), max: +q.at(-1).toFixed(1) }; });
const touch = (type, pts) => page.cdp("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
// the menu: every choice shows whole pictures, stays in place, and is kept on reload
await page.goto(U); await page.evaluate(() => sessionStorage.clear()); await page.goto(U); await page.click("#mode"); await page.waitForTimeout(200); await page.screenshot({ path: "SHOTS/" + "s-menu.png" }); const c0 = await cam();
const st = () => page.evaluate(() => ({ tm: TM, fs: FS, broken: [...document.querySelectorAll("#city img,#move img,#lid,#cars img")].filter((e) => !e.hidden && !(e.complete && e.naturalWidth)).map((e) => e.getAttribute("src")), chip: document.querySelector("#fest").hidden ? "" : document.querySelector("#fest b").textContent }));
for (const [k, l] of [["time", ["am", "day", "pm", "night"]], ["fest", ["ny", "cny", "sk", "hw", "loy", "xmas", "plain"]], ["time", ["day"]], ["fest", ["ny", "cny", "sk", "hw", "loy", "xmas", "plain"]]]) for (const v of l) { await page.click(`#look input[name=${k}][value=${v}]`); await page.waitForFunction(([k, v]) => (k === "time" ? TM : FS || "plain") === v && [...document.querySelectorAll("#city img,#move img,#lid,#cars img")].every((e) => e.hidden || e.complete), [k, v], { timeout: 9000 }); const s = await st(); ok("menu " + v, !s.broken.length && (k !== "fest" || !!s.chip === (v !== "plain")), s); ok("camera " + v, (await cam()).join() === c0.join()); }
await page.reload(); ok("kept on reload", (await st()).tm === "day" && (await st()).fs === "", await st());
out.clock = await page.evaluate(() => [...Array(24)].map((_, h) => clock(new Date(2026, 5, 1, h))).join());
out.dates = await page.evaluate(() => Object.fromEntries(["2026-12-17", "2026-12-18", "2026-12-26", "2026-12-27", "2027-01-03", "2027-01-04", "2027-02-06", "2027-02-10", "2027-04-13", "2027-10-31", "2027-11-13", "2027-11-15"].map((d) => [d, today(new Date(d + "T12:00:00+07:00"))])));
ok("clock", out.clock === [...Array(24)].map((_, h) => h < 5 || h > 18 ? "night" : h < 9 ? "am" : h < 16 ? "day" : "pm").join(), out.clock);
ok("dates", Object.values(out.dates).join() === ",xmas,xmas,ny,ny,,cny,,sk,hw,loy,", out.dates);
// a pick wins over the look in the link
await page.goto(U + "?theme=xmas&time=day"); await page.click("#mode"); await page.click("#look input[value=night]"); await page.waitForFunction(() => TM === "night", undefined, { timeout: 5000 }); await page.reload(); ok("pick beats the link", (await st()).tm === "night", await st());
// inside the office the light changes too, and the room stays open
await page.goto("about:blank"); await page.goto(U + "?theme=plain&time=day#office"); await page.waitForFunction(() => t === 1, undefined, { timeout: 5000 }); const lamp = () => page.evaluate(() => [getComputedStyle(document.querySelector("#room .nt")).display !== "none", t, location.hash].join());
ok("office day", (await lamp()) === "false,1,#office", await lamp()); await page.click("#mode"); await page.click("#look input[value=night]"); await page.waitForFunction(() => TM === "night", undefined, { timeout: 5000 }); ok("office night", (await lamp()) === "true,1,#office", await lamp()); await page.keyboard.press("Escape"); await page.waitForTimeout(200); ok("Escape only closes the menu", (await lamp()) === "true,1,#office", await lamp());
await page.goto("about:blank"); console.log(JSON.stringify(out, null, 0)); console.log(bad.length ? "FAIL\n" + bad.join("\n").slice(0, 3000) : "all ok"); await task.finish({ keep: [] });
