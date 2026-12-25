// this browser slows an idle page to 10 frames a second after one second, so each speed test is shorter than that
// the menu, the sun and the dates, on a phone size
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
const st = () => page.evaluate(() => ({ tm: TM, fs: FS, broken: [base ? "" : "city", ...["mask-a", "mask-b", "mask-w0", "mask-w1", "mask-w2", "roof", "station", "train", ...(FS || TM === "night" ? ["mask-fest"] : []), ...Object.keys(CITY.vehicles).map((v) => "v-" + v)].filter((k) => !art[k]?.img.naturalWidth)].filter(Boolean), chip: document.querySelector("#fest").hidden ? "" : document.querySelector("#fest b").textContent }));
// times in minutes: morning, day, dusk (both cities), night
const slide = (m) => page.evaluate((m) => { const e = look.elements.time; e.value = m; e.dispatchEvent(new Event("input", { bubbles: true })); }, m);
for (const [k, l] of [["time", [450, 780, 1085, 1260]], ["fest", ["ny", "cny", "sk", "hw", "loy", "xmas", "plain"]], ["time", [780]], ["fest", ["ny", "cny", "sk", "hw", "loy", "xmas", "plain"]]]) for (const v of l) { if (k === "time") await slide(v); else await page.click(`#look input[name=fest][value=${v}]`); await page.waitForFunction(([k, v]) => (k === "time" ? SUN.up === want()[2].up && kinds(SUN).every((n) => n === TM || more[n]) : (FS || "plain") === v) && art.roof, [k, v], { timeout: 9000 }); const s = await st(); ok("menu " + v, !s.broken.length && (k !== "fest" || !!s.chip === (v !== "plain")), s); ok("camera " + v, (await cam()).join() === c0.join()); }
await page.reload(); ok("kept on reload", (await st()).tm === "day" && (await st()).fs === "", await st());
// the sun over Bangkok. Sunrise and sunset from sunrise-sunset.org, in minutes of the day
out.sun = await page.evaluate(() => ["2026-12-25", "2026-06-21"].map((d) => sunTimes(new Date(d + "T12:00:00+07:00"))));
out.light = await page.evaluate(() => [420, 780, 1035, 1085, 1260].map((m) => { const l = lightAt(momentOf(m, new Date("2026-12-25T12:00:00+07:00"))); return [l.dark, l.walls, l.shadow[0], l.warm].map((v) => +v.toFixed(2)); }));
// the shadows start at the buildings: the shadow of the office tower covers the foot of the tower
ok("shadow under the tower", await page.evaluate(() => { const all = [...shadowsAt([0, 0]).values()], [x, y] = CITY.tower; return all.some((s) => ink.isPointInPath(s, x, y)) && !all.some((s) => ink.isPointInPath(s, x, y + 300)); }));
// a drag over the whole day, faster than the pictures load, ends with the light of the last place
await page.evaluate(async () => { for (let m = 300; m <= 1100; m += 20) { const e = look.elements.time; e.value = m; e.dispatchEvent(new Event("input", { bubbles: true })); await new Promise((r) => setTimeout(r, 12)); } }); await page.waitForFunction(() => PICK.time === 1100 && SUN.up === want()[2].up && kinds(SUN).every((n) => n === TM || more[n]), undefined, { timeout: 9000 }); ok("fast drag", !(await st()).broken.length, await st());
await page.evaluate(() => $("live").click()); ok("back to now", (await page.evaluate(() => PICK.time)) === "auto");
out.dates = await page.evaluate(() => Object.fromEntries(["2026-12-17", "2026-12-18", "2026-12-26", "2026-12-27", "2027-01-03", "2027-01-04", "2027-02-06", "2027-02-10", "2027-04-13", "2027-10-31", "2027-11-13", "2027-11-15"].map((d) => [d, today(new Date(d + "T12:00:00+07:00"))])));
ok("sunrise and sunset", out.sun.flat().every((m, i) => Math.abs(m - [398, 1077, 352, 1127][i]) <= 2), out.sun);
{ const [am, day, pm, dusk, night] = out.light; ok("light", am[1] === 1 && am[2] < 0 && pm[1] === 0 && pm[2] > 0 && day[3] === 0 && pm[3] > 0.5 && day[0] === 0 && dusk[0] > 0.05 && dusk[0] < 0.95 && night[0] === 1, out.light); }
ok("dates", Object.values(out.dates).join() === ",xmas,xmas,ny,ny,,cny,,sk,hw,loy,", out.dates);
// a pick wins over the look in the link
await page.goto(U + "?theme=xmas&time=day"); await page.click("#mode"); await slide(1260); await page.waitForFunction(() => TM === "night", undefined, { timeout: 5000 }); await page.reload(); ok("pick beats the link", (await st()).tm === "night", await st());
// inside the office the light changes too, and the room stays open
await page.goto("about:blank"); await page.goto(U + "?theme=plain&time=day#office"); await page.waitForFunction(() => t === 1, undefined, { timeout: 5000 }); const lamp = () => page.evaluate(() => [getComputedStyle(document.querySelector("#room .nt")).display !== "none", t, location.hash].join());
for (const [w, h] of [[390, 844], [320, 568], [1440, 900], [2560, 1080]]) { await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 }); await page.waitForTimeout(250); const c = await page.evaluate(() => { const r = ({ left: cam.x + V.x * cam.s, top: cam.y + V.y * cam.s, right: cam.x + (V.x + V.w) * cam.s, bottom: cam.y + (V.y + V.h) * cam.s }); return [r.left < 1, r.top < 1, r.right > innerWidth - 1, r.bottom > innerHeight - 1, getComputedStyle(document.querySelector("#city")).visibility === "visible", +getComputedStyle(document.querySelector("#back")).opacity === 1, +$("base").style.opacity === 1, $("base").getBoundingClientRect().bottom >= innerHeight]; }); ok(`city around the office ${w}x${h}`, !c.includes(false), c); }
ok("office day", (await lamp()) === "false,1,#office", await lamp()); await page.click("#mode"); await slide(1260); await page.waitForFunction(() => TM === "night", undefined, { timeout: 5000 }); ok("office night", (await lamp()) === "true,1,#office", await lamp()); await page.keyboard.press("Escape"); await page.waitForTimeout(200); ok("Escape only closes the menu", (await lamp()) === "true,1,#office", await lamp());
await page.goto("about:blank"); console.log(JSON.stringify(out, null, 0)); console.log(bad.length ? "FAIL\n" + bad.join("\n").slice(0, 3000) : "all ok"); await task.finish({ keep: [] });
