// ---------- the lights of the city at night ----------
// A second picture of the same city: everything is black, and only what shines has a colour. What stands in front of a lamp hides it there too.
// pictures.py adds this picture to the dark city, with a soft glow around it
const STREET = (() => {
  const gaps = (l) => { const s = [...l].sort((a, b) => a[0] - b[0]); return s.slice(1).map(([b], i) => [s[i][1], b]); }, heads = []; let s = "";
  const pool = (x, y, r, o) => { const [a, b] = pt(x, y), k = (1 - far(x, y) * 0.55) * o; return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${r * 15}" ry="${r * 8}" fill="url(#gl-warm)" opacity="${k.toFixed(2)}"/>`; };
  const post = (x, y, busy) => { if (inLong(x, y - 1) || !seenW(x, y, 5) || (y > 53 && y < 85)) return; s += pool(x, y, busy ? 7 : 5.5, busy ? 0.95 : 0.8); heads.push([x, y]); };
  // the streets are orange, the main road most of all
  const street = (x0, x1, y0, y1, o) => inLong((x0 + x1) / 2, (y0 + y1) / 2) || (s += T(0, x0, x1, y0, y1, "#ff9a3c").replace("/>", ` opacity="${(o * (1 - far((x0 + x1) / 2, (y0 + y1) / 2) * 0.5)).toFixed(3)}"/>`));
  for (const [a, b] of gaps(XS)) for (let y = -560; y < 390; y += 20) street(a, b, y, y + 20, 0.17);
  for (const [a, b] of gaps(YS)) if (a !== 43) for (let x = -500; x < 410; x += 20) street(x, x + 20, a, b === 54 ? 54 : b, a === 2 ? 0.3 : 0.17);
  for (const [a, b] of gaps(XS)) for (let y = -560, i = 0; y < 390; y += 11, i++) post(i % 2 ? a + 0.9 : b - 0.9, y, false);
  for (const [a, b] of gaps(YS)) { if (b === 54 || a === 43) continue; const busy = a === 2; for (let x = -500, i = 0; x < 410; x += busy ? 7 : 11, i++) post(x, i % 2 ? a + 0.9 : b - 0.9, busy); }
  for (let x = -230; x < 345; x += 11) post(x, 52.6, false);
  for (const [x, y] of LAMPS) s += pool(x, y, 5.5, 0.8); // the park. The browser draws its lamps
  for (const w of WALKS) { let left = 0; w.at.slice(1).forEach((q, i) => { const p = w.at[i], n = Math.hypot(q[0] - p[0], q[1] - p[1]); for (; left < n; left += 7) s += pool(p[0] + ((q[0] - p[0]) * left) / n, p[1] + ((q[1] - p[1]) * left) / n, 4, 0.7); left -= n; }); } // where people walk
  // light from the banks lies on the water
  for (let x = -225; x < 340; x += 5) if (!onBridge(x, 2)) for (const [y, c] of [[bankA(x) + 3.4, "#ffc56a"], [bankB(x) - 1.2, "#ffb964"]]) { const [a, b] = pt(x, y, WZ); s += `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="3" ry="19" fill="${c}" opacity="${(0.34 * (1 - far(x, y) * 0.6)).toFixed(2)}"/>`; }
  const lampAt = (p, r, c) => dot(p, r * 5, "url(#gl-warm)") + dot(p, r, c);
  let rail = ""; for (let x = -290; x < 300; x += 3.4) if (seenW(x, 11, 5) && vis(x, 11.1, 7.3) && !hid(pt(x, 11.1, 7.3), x, 11.1)) rail += lampAt(pt(x, 11, 7.2), 2.2, "#fff1cf"); // along the train line
  return [s, heads.filter(([x, y]) => vis(x, y, 6) && !hid(pt(x, y, 6), x, y)).map(([x, y]) => lampAt(pt(x, y, 6), 3, "#ffedc4")).join("") + rail];
})();
const black = (s) => s.replace(/<image[^>]*>/g, "").replace(/<[^>]+>/g, (t) => { const c = t.match(/data-l="([^"]+)"/); return c ? t.replace(/ fill="[^"]*"/, ` fill="${c[1]}"`).replace(/ stroke="[^"]*"/, "") : t.replace(/fill="url[^"]*"/g, 'fill="#000000"').replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, "#000000"); });
const LIGHTS = `<rect x="${VX}" y="${VY}" width="${W}" height="${H}" fill="#000000"/>${STREET[0]}${black(above)}${STREET[1]}`;
