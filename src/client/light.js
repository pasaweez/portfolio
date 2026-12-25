// Where the sun is over Bangkok, and what that does to the city. In the city, +x is east and +y is south.
// The formulas are the short ones from the Astronomical Almanac: less than 0.1 degree wrong, and no outside service.
const RAD = Math.PI / 180,
  LAT = 13.756 * RAD,
  LON = 100.502;
function sunAt(d) {
  const n = d / 864e5 - 10957.5, // days since noon on 1 January 2000
    g = (357.528 + 0.9856003 * n) * RAD,
    l = (280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD,
    tilt = 23.439 * RAD,
    dec = Math.asin(Math.sin(tilt) * Math.sin(l)),
    ra = Math.atan2(Math.cos(tilt) * Math.sin(l), Math.cos(l)),
    h = (280.46062 + 360.98564737 * n + LON) * RAD - ra; // how far the sun is past the south
  return {
    up: Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(h)) / RAD, // degrees over the horizon
    east: -Math.cos(dec) * Math.sin(h),
    south: Math.sin(LAT) * Math.cos(dec) * Math.cos(h) - Math.cos(LAT) * Math.sin(dec),
  };
}
const ramp = (v, p, q) => Math.min(1, Math.max(0, (v - p) / (q - p))),
  soft = (v) => v * v * (3 - 2 * v),
  blend = (a, b, k) =>
    "rgb(" +
    [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)) +
    ")";
// the light at one moment
function lightAt(d) {
  const { up, east, south } = sunAt(d),
    flat = Math.hypot(east, south),
    long = Math.min((0.7 * flat) / Math.max(Math.sin(up * RAD), 0.01), 1.1) / flat; // shorter than real: a low sun would put the whole city in the shade
  return {
    up,
    dark: soft(ramp(-up, -1, 7)), // 0 by day, 1 at night. The street lights come on as the sky gets dark
    warm: 1 - soft(ramp(up, 3, 30)), // low sun is yellow
    am: east > 0,
    walls: soft(ramp(east - south, -0.35, 0.35)), // 1 when the sun shines on the walls to the east
    shadow: [-east * long, -south * long],
    depth: 0.27 * ramp(up, -0.5, 9),
  };
}
// Bangkok has the same clock all year: 7 hours before London
const bkk = (d) => new Date(+d + 252e5).toISOString(),
  momentOf = (min, d = new Date()) => new Date(+new Date(bkk(d).slice(0, 10) + "T00:00:00+07:00") + min * 6e4),
  hourOf = (d) => bkk(d).slice(11, 16),
  minuteOf = (d) => +bkk(d).slice(11, 13) * 60 + +bkk(d).slice(14, 16);
// the first and the last minute with the sun over the horizon today
const sunTimes = (d = new Date()) => {
  const day = [...Array(1440).keys()].filter((m) => sunAt(momentOf(m, d)).up > -0.833);
  return [day[0], day.at(-1)];
};
// the shadows on the ground for one place of the sun: a shape for each colour, because far away is paler
function shadowsAt([sx, sy]) {
  const [ox, oy, ax, ay] = CITY.iso,
    out = new Map();
  for (const e of CITY.casts) {
    const c = CITY.tints[e.at(-1)],
      q = [],
      add = (x, y, z) => q.push([ox + (x + sx * z - y - sy * z) * ax, oy + (x + sx * z + y + sy * z) * ay]);
    if (e.length === 5) {
      const [x, y, r, h] = e; // the crown of a tree, without the stem
      for (const z of [h * 0.4, h * 0.8])
        for (let a = 0; a < 6.2; a += Math.PI / 4) add(x + r * 0.85 * Math.cos(a), y + r * 0.85 * Math.sin(a), z);
    } else
      for (const z of new Set(e.slice(4, 6)))
        for (const x of e.slice(0, 2)) for (const y of e.slice(2, 4)) add(x, y, z);
    if (!out.has(c)) out.set(c, new Path2D());
    const s = out.get(c);
    hull(q).forEach((v, i) => (i ? s.lineTo(...v) : s.moveTo(...v)));
    s.closePath();
  }
  return out;
}
// the line around a group of points, always in the same direction, so shapes on top of each other stay full
function hull(p) {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (q) => {
    const o = [];
    for (const v of q) {
      while (
        o.length > 1 &&
        (o.at(-1)[0] - o.at(-2)[0]) * (v[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (v[0] - o.at(-2)[0]) <= 0
      )
        o.pop();
      o.push(v);
    }
    o.pop();
    return o;
  };
  return [...half(p), ...half([...p].reverse())];
}
