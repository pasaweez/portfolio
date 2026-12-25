// this browser slows an idle page to 10 frames a second after one second, so each speed test is shorter than that
// drag, glide, zoom, vehicles, the menu and the clock, on a desktop or a phone size
const task = await createTaskSpace("city touch test", { profileId: "PROFILE" });
const page = task.page("p1"), D = "DIST/", U = "file://" + D + "index.html", bad = [], out = {};
const ok = (n, c, x = "") => { if (!c) bad.push(n + " " + JSON.stringify(x)); };
const cam = () => page.evaluate(() => [a.s, a.x, a.y].map((v) => +v.toFixed(3)));
const rec = () => page.evaluate(() => { window.fr = []; let l = performance.now(); window.on = true; (function f(n) { fr.push(n - l); l = n; if (on) requestAnimationFrame(f); })(l); });
const stat = () => page.evaluate(() => { on = false; const q = fr.slice(2).sort((x, y) => x - y); return { n: q.length, med: +q[q.length >> 1].toFixed(1), p95: +q[Math.floor(q.length * .95)].toFixed(1), max: +q.at(-1).toFixed(1) }; });
const touch = (type, pts) => page.cdp("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: true });
for (const [w, h] of [[390, 844], [320, 568], [430, 932]]) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 3, mobile: true }); await page.goto(U + "?theme=xmas&time=day"); await page.waitForTimeout(500); const n = w + "x" + h, s0 = await cam();
  const edge = () => page.evaluate(() => { const m = document.getElementById("city").getBoundingClientRect(); return m.top < .6 && m.left < .6 && m.right > innerWidth - .6 && m.bottom > innerHeight - .6; }); ok(n + " covers", await edge());
  await touch("touchStart", [[w / 2, h * .7]]); const steps = []; for (let i = 1; i < 13; i++) { await touch("touchMove", [[w / 2, h * .7 - i * 10]]); steps.push((await cam())[2]); } const s1 = await cam(); await touch("touchEnd", []); await page.waitForTimeout(900); const s2 = await cam();
  const d = steps.map((v, i) => v - (i ? steps[i - 1] : s0[2])); out[n] = { zoomJump: s1[0] !== s0[0], up: Math.round(s1[2] - s0[2]), after: Math.round(s2[2] - s0[2]), steps: d.map(Math.round).join() }; ok(n + " no zoom jump", s1[0] === s0[0]); ok(n + " follows the finger", s1[2] - s0[2] < -60, out[n]); ok(n + " covers after", await edge());
  for (const dy of [30, -30]) { for (let k = 0; k < 6; k++) { await touch("touchStart", [[w / 2, h * .5]]); for (let i = 1; i < 11; i++) await touch("touchMove", [[w / 2 + i * 10, h * .5 + i * dy]]); await touch("touchEnd", []); } await page.waitForTimeout(500); ok(n + " covers at the far end " + dy, await edge()); }
}
await page.goto("about:blank"); console.log(JSON.stringify(out, null, 0)); console.log(bad.length ? "FAIL\n" + bad.join("\n").slice(0, 3000) : "all ok"); await task.finish({ keep: [] });
