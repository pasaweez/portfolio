// this browser slows an idle page to 10 frames a second after one second, so each speed test is shorter than that
// drag, glide, zoom, vehicles, the menu and the clock, on a desktop or a phone size
const task = await createTaskSpace("city touch test", { profileId: "PROFILE" });
const page = task.page("p1"), D = "DIST/", U = D + "index.html", bad = [], out = {};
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
// on the first view of a phone no label is covered or cut
for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 664], [390, 844], [430, 932]]) for (const th of ["xmas", "plain"]) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await page.goto(U + `?theme=${th}&time=day`); await page.waitForTimeout(200);
  const hit = await page.evaluate(() => { const box = (e) => e.getBoundingClientRect(), out = [], P = [...document.querySelectorAll(".pin,.tip-home")]; for (const p of P) { const r = box(p); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(p.textContent + " is cut"); for (const q of [...document.querySelectorAll("#ctl button,#fest,#mode,#home"), ...P.filter((q) => q !== p)]) { const s = box(q); if (s.width && r.left < s.right && s.left < r.right && r.top < s.bottom && s.top < r.bottom) out.push(p.textContent + " and " + (q.id || q.textContent)); } } return out; }); ok(`labels ${w}x${h} ${th}`, !hit.length, hit); }
// the first tap after a drag works
await page.goto(U + "?theme=plain&time=day"); await page.waitForTimeout(300); await touch("touchStart", [[200, 700]]); for (let i = 1; i < 9; i++) await touch("touchMove", [[200, 700 - i * 10]]); await touch("touchEnd", []); await page.waitForTimeout(900);
const before = await cam(), at = await page.evaluate(() => { const r = document.getElementById("zi").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await touch("touchStart", [at]); await touch("touchEnd", []); await page.waitForTimeout(400); ok("first tap after a drag", (await cam())[0] > before[0], [before, await cam()]);
// wide and low windows show the office label. Tab moves the camera, not the page
await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
for (const [w, h] of [[844, 390], [2560, 1080], [1440, 900]]) { await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await page.goto(U + "?theme=plain&time=day"); await page.waitForTimeout(300); const top = await page.evaluate(() => document.querySelector(".tip-home").getBoundingClientRect().top); ok("office label at " + w, top > 0, top); }
for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowUp"); for (let i = 0; i < 8; i++) await page.keyboard.press("Tab"); await page.waitForTimeout(300); const sc = await page.evaluate(() => { const m = document.querySelector("main"), r = document.activeElement.getBoundingClientRect(); return [m.scrollTop, m.scrollLeft, r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, document.activeElement.textContent.slice(0, 20)]; }); ok("Tab keeps the page in place", !sc[0] && !sc[1] && sc[2], sc);
await page.goto("about:blank"); console.log(JSON.stringify(out, null, 0)); console.log(bad.length ? "FAIL\n" + bad.join("\n").slice(0, 3000) : "all ok"); await task.finish({ keep: [] });
