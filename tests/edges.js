// phone sizes x themes: after a drag down no empty band stays above the city, and the bottom controls never overlap
const task = await createTaskSpace("city edge MODE", { profileId: "PROFILE" });
const page = task.page("p1"), D = "DIST/", bad = [], rows = [];
await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: true });
const look = () => page.evaluate(() => { const r = (q) => { const e = document.querySelector(q).getBoundingClientRect(); return e.width ? e : null; }, f = r("#fest"), c = r("#ctl"), m = ({ left: cam.x + V.x * cam.s, top: cam.y + V.y * cam.s, right: cam.x + (V.x + V.w) * cam.s, bottom: cam.y + (V.y + V.h) * cam.s }); return { top: Math.round(m.top), under: Math.round(m.bottom - innerHeight), side: Math.round(Math.max(m.left, innerWidth - m.right)), btn: (() => { const b = r("#mode"); return [...document.querySelectorAll("header a,.pin,.tip-home,#home h1")].filter((e) => { const q = e.getBoundingClientRect(), v = getComputedStyle(e); return v.visibility !== "hidden" && q.x < b.right && q.right > b.x && q.y < b.bottom && q.bottom > b.y; }).map((e) => e.textContent).join(); })(), gap: f && c ? Math.round(c.left - f.right) : null, s: +a.s.toFixed(3), moved: document.body.classList.contains("moved") }; });
const touch = (type, pts) => page.cdp("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
for (const [w, h] of [[390, 700], [390, 844], [320, 568], [430, 932]]) for (const th of ["xmas", "loy", "plain"]) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: true });
  await page.goto(D + "index.html?theme=" + th + "&mode=MODE"); await page.waitForTimeout(300);
  const start = await look();
  // the finger starts on the city: a drag that starts on a link of the heading does not move it
  await touch("touchStart", [[w / 2, h * .6]]); for (let i = 1; i < 11; i++) await touch("touchMove", [[w / 2, h * .6 + i * 25]]); await touch("touchEnd", []);
  await page.waitForTimeout(600); const after = await look(), n = `${w}x${h} ${th}`;
  if (th === "xmas" && w === 390 && h === 700) await page.screenshot({ path: "SHOTS/" + `edge-MODE-${w}x${h}.png` });
  await page.evaluate(() => document.getElementById("reset").click()); await page.waitForTimeout(400); const back = await look();
  if (!after.moved) bad.push(n + " did not move"); if (after.top > 0) bad.push(`${n} empty band ${after.top}px`); if (after.under < 0 || after.side > 0) bad.push(n + " empty edge");
  for (const [k, v] of Object.entries({ start, after })) { if (k === "start" && v.btn) bad.push(`${n} mode button covers ${v.btn}`); if (v.gap !== null && v.gap < 6) bad.push(`${n} ${k} controls gap ${v.gap}px`); }
  if (JSON.stringify(back) !== JSON.stringify(start)) bad.push(n + " Back to start differs");
  rows.push([n, start.top, after.top, start.gap, after.gap, start.s, after.s].join(" "));
}
console.log(rows.join("\n")); console.log(bad.length ? "FAIL\n" + bad.join("\n") : "edges ok");
await task.finish({ keep: [] });
