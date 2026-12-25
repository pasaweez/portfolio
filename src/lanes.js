// ---------- what moves. A lane is an empty box in the scene, so everything sorted after it stands in front of it ----------
const VEH = {}, LANES = []; // VEH: name -> [svg, screen box]. LANES: name, start, way, seconds, list of [vehicle, place 0..1]
const grab = (n, f) => { const k = items.length, keep = seed; f(); seed = keep; const mine = items.splice(k), c = mine.flatMap(({ b }) => [b[0] - 0.4, b[1] + 0.5].flatMap((x) => [b[2] - 0.4, b[3] + 0.5].flatMap((y) => [b[4], b[5] + 0.3].map((z) => pt(x, y, z))))), x = Math.min(...c.map((p) => p[0])) - 2, y = Math.min(...c.map((p) => p[1])) - 2; VEH[n] = [mine.map((i) => i.svg).join(""), [x, y, Math.max(...c.map((p) => p[0])) + 2 - x, Math.max(...c.map((p) => p[1])) + 2 - y].map((v) => +v.toFixed(1))]; };
const back = (n) => { VEH[n + "-b"] = [VEH[n][0].replaceAll("#ffefb8", "#d8463c"), VEH[n][1]]; }; // seen from behind: red lights
for (const [n, m, o] of [["pink", "tpink", { taxi: true, top: MAT.tpink }], ["green", "yel", { taxi: true, top: MAT.tgreen }], ["white", "white", {}], ["blue", "blue", {}]]) { grab(n, () => car(0, 0, "x", m, o)); back(n); }
grab("tuk", () => tuktuk(0, 0)); grab("bus", () => bus(0, -0.3)); VEH.bus[0] = VEH.bus[0].replace(/<path[^>]*fill="#4a606d"[^>]*\/>/, (s) => s + R(9.5, -0.05, 0.35, 0.7, 0.95, "#ffefb8") + R(9.5, 1.45, 1.85, 0.7, 0.95, "#ffefb8")); back("bus");
grab("boatA", () => boat(0, 0, 11, "#b9683f", "#f0c36a", 0.62)); grab("boatB", () => boat(0, 0, 13, "#f2efe7", "#7fb0a4", 0.62));
const mix1 = ["pink", "white", "green", "bus", "pink", "tuk", "blue", "green", "white", "pink"];
function lane(n, y, w, x0, x1, way, speed, count, kinds, z0 = 0, z1 = 3.3) { const list = [...Array(count)].map((_, i) => { const k = kinds[i % kinds.length]; return [way < 0 ? (k === "tuk" ? "green-b" : k.startsWith("boat") ? k : k + "-b") : k, (i + 0.62 * ((i * 0.618) % 1)) / count]; });
  LANES.push({ n, y, w, x0, x1, way, z0, z1, secs: Math.round((x1 - x0) / speed), list }); add("lane-" + n, x0, x1 + 13, y, y + w, z0, z1, ""); }
lane("back1", -38.6, 2.5, -300, 240, 1, 9, 5, ["white", "pink", "blue"]); lane("back2", -34.6, 2.5, -300, 240, -1, 8, 5, ["green", "white", "pink"]);
lane("main1", 5.1, 2.5, -300, 295, 1, 10, 19, mix1); lane("main2", 12.4, 2.5, -300, 295, -1, 9, 18, [...mix1].reverse());
lane("south1", 45.4, 2.5, 15, 350, 1, 8, 5, ["green", "blue", "pink"]); lane("south2", 50, 2.5, 15, 350, -1, 7, 4, ["white", "pink", "green"]);
lane("river", 62.6, 3.2, -235, 345, 1, 3.2, 6, ["boatA", "boatB"], WZ, 0);
