// this browser slows an idle page to 10 frames a second after one second, so each speed test is shorter than that
// at 18:05 the day and the night city are both on the screen, which is the most work
// drag, glide, zoom, vehicles, the menu and the clock, on a desktop or a phone size
const task = await createTaskSpace("city speed test", { profileId: "PROFILE" });
const page = task.page("p1"), D = "DIST/", U = D + "index.html", bad = [], out = {};
const ok = (n, c, x = "") => { if (!c) bad.push(n + " " + JSON.stringify(x)); };
const cam = () => page.evaluate(() => [a.s, a.x, a.y].map((v) => +v.toFixed(3)));
const rec = () => page.evaluate(() => { window.fr = []; let l = performance.now(); window.on = true; (function f(n) { fr.push(n - l); l = n; if (on) requestAnimationFrame(f); })(l); });
const stat = () => page.evaluate(() => { on = false; const q = fr.slice(2).sort((x, y) => x - y); return { n: q.length, med: +q[q.length >> 1].toFixed(1), p95: +q[Math.floor(q.length * .95)].toFixed(1), max: +q.at(-1).toFixed(1) }; });
const touch = (type, pts) => page.cdp("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
for (const [th, tm] of [["plain", "day"], ["xmas", "night"], ["plain", "18:05"]]) {
  await page.goto("about:blank"); await page.goto(U + `?theme=${th}&time=${tm}`); await page.waitForTimeout(1500); const n = th + " " + tm;
  await page.mouse.move(800, 400); await rec(); await page.waitForTimeout(800); out[n + " still"] = await stat();
  out[n + " cars"] = await page.evaluate(async () => { const now = () => CITY.lanes.flatMap(ride).map((v) => v[1]), x = now(); await new Promise((r) => setTimeout(r, 1000)); return [x.length, now().filter((v, i) => Math.abs(v - x[i]) * a.s > 1).length]; }); ok(n + " all vehicles move", out[n + " cars"][0] === out[n + " cars"][1], out[n + " cars"]);
  await rec(); await page.mouse.move(900, 480); await page.mouse.down(); for (let i = 1; i <= 25; i++) await page.mouse.move(900 - i * 9, 480 - i * 4); await page.mouse.up(); const c1 = await cam(); await page.waitForTimeout(400); out[n + " drag"] = await stat(); await page.waitForTimeout(900); const c2 = await cam(); out[n + " glide px"] = Math.round(Math.hypot(c2[1] - c1[1], c2[2] - c1[2])); ok(n + " glides", out[n + " glide px"] > 5);
  await rec(); for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, -80); await page.waitForTimeout(60); } await page.waitForTimeout(400); out[n + " zoom"] = await stat(); await page.screenshot({ path: "SHOTS/" + `s-zoom-${th}-${tm.replace(":", "")}.png` });
}
await page.goto("about:blank"); console.log(JSON.stringify(out, null, 0)); console.log(bad.length ? "FAIL\n" + bad.join("\n").slice(0, 3000) : "all ok"); await task.finish({ keep: [] });
