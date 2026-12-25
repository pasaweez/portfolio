
// skytrain line, and the train as its own picture so it can move
{
  const A0 = -310, B0 = 310; let s = ""; for (let x = -300; x <= 300; x += 10) s += box("via", x - 0.6, x + 0.6, 8.9, 10.1, 0, 5) + poly([pt(x - 0.6, 8, 6.2), pt(x - 0.6, 11, 6.2), pt(x - 0.6, 10.1, 5), pt(x - 0.6, 8.9, 5)], "#a8a59d") + box("via", x - 0.7, x + 0.7, 8.2, 10.8, 5, 6.1);
  s += box("via", A0, B0, 8, 11, 6, 7, { tone: "hi" }) + line([pt(A0, 9.1, 7.05), pt(B0, 9.1, 7.05)], "#8b8881", 1.4) + line([pt(A0, 10, 7.05), pt(B0, 10, 7.05)], "#8b8881", 1.4) + poly([pt(A0, 11, 7), pt(B0, 11, 7), pt(B0, 11, 7.5), pt(A0, 11, 7.5)], "#e6e3da", "#a9a498", 0.6);
  if (XM) s += swag("y", 11, -300, 300, 7.1, 120, 0.75, 4);
  add("v", A0, B0, 8, 11, 0, 7.6, s);
}
const CARS = 4, TL = CARS * 8.2; let trainBody = "";
for (let c = 0; c < CARS; c++) { const a = c * 8.2, b = a + 7.9, y = 10.3; trainBody += box("mallw", a, b, 8.5, y, 7.2, 10, { r: 0.35, tone: "hi" }) + L(y, a + 0.3, b - 0.3, 7.5, 7.95, "#d2604f") + L(y, a + 0.3, b - 0.3, 7.95, 8.15, "#33507e"); for (const u of [0.7, 3, 5.4]) trainBody += L(y, a + u, a + u + 1.6, 8.45, 9.5, "#4d6a7c", "#33475a", 0.5); for (const u of [2.4, 4.75]) trainBody += L(y, a + u, a + u + 0.5, 7.6, 9.6, "#c9d4d8", "#7e8d96", 0.5); }
trainBody += R(TL - 0.3, 8.9, 9.95, 8.4, 9.6, "#33475a", "#24323f", 0.6) + ball(TL - 0.3, 9.8, 7.8, 0.14, "#fff3c4") + ball(TL - 0.3, 8.95, 7.8, 0.14, "#fff3c4");
if (XM) trainBody += swag("y", 10.3, 0.2, TL - 0.4, 9.98, 16, 0.4, 3.2, false) + ball(TL - 0.2, 9.4, 8.15, 0.3, XR);
const tc = [[0, 8.5, 7.2], [0, 10.3, 7.2], [TL, 8.5, 7.2], [TL, 10.3, 7.2], [0, 8.5, 10], [0, 10.3, 10], [TL, 8.5, 10], [TL, 10.3, 10]].map((p) => pt(...p)), TB = [Math.min(...tc.map((p) => p[0])) - 3, Math.min(...tc.map((p) => p[1])) - 3, 0, 0]; TB[2] = Math.max(...tc.map((p) => p[0])) + 3 - TB[0]; TB[3] = Math.max(...tc.map((p) => p[1])) + 3 - TB[1];
const RUN = [pt(-335, 0), pt(300, 0)].map((p) => [p[0] - pt(0, 0)[0], p[1] - pt(0, 0)[1]]), REST = [pt(-46, 0)[0] - pt(0, 0)[0], pt(-46, 0)[1] - pt(0, 0)[1]];

// the station: its front half and roof lie over the train, as one more picture
const ST = [58, 82]; let stationBody = "";
{ const [a, b] = ST, w = "#f2efe7", g = "#dfe6e4";
  let s = box("via", a, b, 5.2, 8, 6, 7.4, { tone: "hi" }); for (let x = a + 2; x < b; x += 7) s += box("steel", x, x + 0.4, 5.6, 6, 7.4, 12, { tone: "hi", crease: "none" }); add("station", a, b, 5, 7.95, 5.9, 7.4, s);
  stationBody = box("via", a, b, 11, 13.8, 6, 7.4, { tone: "hi" }) + L(13.8, a, b, 7.4, 8.5, "#cfe0e4", "#9fb4ba", 0.6); for (let x = a + 2; x < b; x += 7) stationBody += box("steel", x, x + 0.4, 13, 13.4, 7.4, 12, { tone: "hi", crease: "none" });
  stationBody += L(14.2, a + 10, a + 18, 9.2, 10.5, "#3f7a62") + box(mm("#e3dfd3"), a - 1, b + 1, 4.8, 14.2, 12, 12.9, { tone: "hi", crease: "none" }) + T(12.9, a, b, 8.6, 10.4, "#bcd3d6");
  for (let x = a + 5; x < b; x += 6) stationBody += line([pt(x, 5, 12.9), pt(x, 14, 12.9)], "#d3d0c6", 0.8);
  if (XM) stationBody += swag("y", 14.2, a - 1, b + 1, 12.1, 8, 0.9, 5) + swag("x", b + 1, 4.8, 14.2, 12.1, 3, 0.9, 5) + str([pt(a - 1, 14.2, 12.9), pt(b + 1, 14.2, 12.9), pt(b + 1, 4.8, 12.9)], 9);
  // stairs down to the pavement
  const e = b + 12, y0 = 13.8, y1 = 15.6; stationBody += poly([pt(b, y0, 7.2), pt(e, y0, 0), pt(e, y1, 0), pt(b, y1, 7.2)], "#dcd8cc", "#a9a498", 0.6); for (let i = 1; i < 12; i++) stationBody += line([pt(b + i, y0, 7.2 - i * 0.6), pt(b + i, y1, 7.2 - i * 0.6)], "#bdb8ab", 0.8); stationBody += poly([pt(b, y1, 7.2), pt(e, y1, 0), pt(e - 1.4, y1, 0), pt(b, y1, 6.3)], "#c3beb1") + line([pt(b, y1, 8.2), pt(e, y1, 1)], "#8fa3a8", 1.4); }
const sb = [[ST[0] - 1, 4.8, 0], [ST[0] - 1, 15.6, 0], [ST[1] + 13, 4.8, 0], [ST[1] + 13, 15.6, 0], [ST[0] - 1, 4.8, 13], [ST[1] + 1, 4.8, 13], [ST[0] - 1, 14.2, 13]].map((q) => pt(...q)), SB = [Math.min(...sb.map((q) => q[0])) - 4, Math.min(...sb.map((q) => q[1])) - 4, 0, 0]; SB[2] = Math.max(...sb.map((q) => q[0])) + 4 - SB[0]; SB[3] = Math.max(...sb.map((q) => q[1])) + 4 - SB[1];
