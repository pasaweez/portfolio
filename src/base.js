// ---------- the tower under the open room: glass floors go down from the edge of the room, so the room does not float ----------
// the walls lean in a little on the way down, as they do when you look from above. It also leaves the city in view on both sides
const LEAN = 0.014, FLOORS = 8, FH = 3.6, BAYS = 6;
const down = (x, y, z) => { const k = 1 + z * LEAN; return pt(rw / 2 + (x - rw / 2) * k, rd / 2 + (y - rd / 2) * k, z); };
function towerBase(lit) { // lit: only what glows at night
  const LEFT = { at: (u, z, i = 0) => down(u * rw, rd - i, z), glass: ["#7fa6b8", "#a9c8d2"], warm: "#f6dc9c", white: "#f6f3ea", side: "#d9b56c" }, RIGHT = { at: (u, z, i = 0) => down(rw - i, rd - u * rd, z), glass: ["#56798a", "#7b9dab"], warm: "#dcb96f", white: "#d3cec2", side: "#b99552" };
  let s = "";
  for (const f of [LEFT, RIGHT]) {
    const q = (u0, u1, z0, z1, c, st = "none", w = 0.8, i = 0) => poly([f.at(u0, z1, i), f.at(u1, z1, i), f.at(u1, z0, i), f.at(u0, z0, i)], c, st, w);
    for (let k = FLOORS - 1; k >= 0; k--) { // from the lowest floor up
      const top = -0.42 - k * FH, z1 = top - 0.5, z0 = top - FH;
      for (let b = 0; b < BAYS; b++) {
        const u0 = b / BAYS, u1 = (b + 1) / BAYS, m = (u0 + u1) / 2, n = (b * 7 + k * 5 + (f === LEFT ? 0 : 3)) % 11;
        // the stair of open terraces from the tower in the city goes around the corner here too
        const step = f === LEFT ? b - 5 + k : k - 1 - b, open = k > 0 && (step === 0 || step === 1);
        if (open) {
          // an open corner: we look into it from above, so we see its floor, its back wall and one side
          const d = 1.5, w = f === LEFT ? u0 : u1, id = `open${lit ? "n" : ""}${f === LEFT ? "l" : "r"}${k}${b}`, hole = K.pathOf([f.at(u0, z1), f.at(u1, z1), f.at(u1, z0), f.at(u0, z0)], true);
          s += `<clipPath id="${id}"><path d="${hole}"/></clipPath><g clip-path="url(#${id})">` + q(u0, u1, z0, z1, f.warm, "none", 0, d) + q(u0 + 0.05, u0 + 0.085, z0, z1 - 0.7, lt(f.warm, 0.55), f.side, 1, d) + poly([f.at(w, z0), f.at(w, z0, d), f.at(w, z1, d), f.at(w, z1)], f.side) + poly([f.at(u0, z0), f.at(u1, z0), f.at(u1, z0, d), f.at(u0, z0, d)], "#e8dcc2") + "</g>";
          if (!lit) { for (const [g, r, c] of [[0.2, 0.5, "#5f8449"], [0.42, 0.42, "#84a765"], [0.64, 0.5, "#6f9455"], [0.84, 0.38, "#7f9f64"]]) { const [x, y] = f.at(u0 + (u1 - u0) * g, z0 + 0.45); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 44).toFixed(1)}" fill="${c}" stroke="#46633c" stroke-width=".8"/>`; } s += q(u0, u1, z0, z0 + 0.3, f.white, "#a89d89", 0.7); }
        } else {
          const on = n === 2 || n === 9; if (lit && !on) continue;
          const c = on ? f.warm : mix(...f.glass, (1 - k / FLOORS) * 0.6 + (n % 5) * 0.08);
          s += q(u0, u1, z0, z1, c);
          if (!lit) s += q(m, u1, z0, z1, lt(c, 0.09)) + line([f.at(m, z0), f.at(m, z1)], f.white, 1.6) + line([f.at(u0, z0 + 0.8), f.at(u1, z0 + 0.8)], lt(c, 0.35), 1.2);
        }
        if (!lit) s += line([f.at(u0, z0), f.at(u0, z1)], f.white, 3);
      }
      if (!lit) s += q(0, 1, z1, top, f.white, "#a89d89", 0.7) + q(0, 1, z1 - 0.28, z1, "#2f4550") .replace("/>", ' opacity=".22"/>');
    }
    if (!lit) s += line([f.at(0, -0.42), f.at(0, -FLOORS * FH)], f.white, 3) + line([f.at(1, -0.42), f.at(1, -FLOORS * FH)], f.white, 3) + q(0, 1, -1.5, -0.42, "#4b3a2b").replace("/>", ' opacity=".2"/>'); // shade under the floor of the room
  }
  return s;
}
const [, hazeTop] = pt(0, rd, -4), [, hazeLow] = down(rw, rd, -FLOORS * FH);
const baseShape = K.pathOf([down(0, rd, -0.42), down(rw, rd, -0.42), down(rw, 0, -0.42), down(rw, 0, -FLOORS * FH), down(rw, rd, -FLOORS * FH), down(0, rd, -FLOORS * FH)], true);
const baseDefs = `<linearGradient id="deep" gradientUnits="userSpaceOnUse" x1="0" y1="${hazeTop.toFixed(0)}" x2="0" y2="${hazeLow.toFixed(0)}"><stop offset="0" stop-color="var(--room)" stop-opacity="0"/><stop offset="1" stop-color="var(--room)" stop-opacity=".85"/></linearGradient>`;
const roomBase = `<g id="base" pointer-events="none"><g class="walls">${towerBase()}</g><g class="nt"><path d="${baseShape}" fill="#141d3d" opacity=".66"/>${towerBase(true)}</g><path d="${baseShape}" fill="url(#deep)"/></g>`;
