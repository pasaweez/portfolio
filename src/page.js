// ---------- output ----------
const css2 = extra.map((n) => { const c = MAT[n]; return `.m-${n}{--anatomy-paper:${c};--anatomy-face:${c};--anatomy-top:${lt(c, 0.22)};--anatomy-shade-3:${c};--anatomy-shade-2:${dk(c, 0.1)};--anatomy-shade-1:${dk(c, 0.2)};--anatomy-shade-0:${dk(c, 0.31)};--anatomy-hi:${dk(c, 0.66)};--anatomy-mid:${dk(c, 0.5)};--anatomy-lo:${dk(c, 0.4)};--anatomy-faint:${lt(c, 0.4)}}`; }).join("");
const css = K.ISO_CSS + matCss + css2 + `svg text{font-family:"Avenir Next",Avenir,"Helvetica Neue",Arial,sans-serif}.iso-line{stroke-width:.65px}.moto *{vector-effect:non-scaling-stroke}`;
const cold = `<linearGradient id="cold1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfdf6"/><stop offset="1" stop-color="#d9e8e8"/></linearGradient>`;
const file = (b) => `<svg xmlns="http://www.w3.org/2000/svg" class="iso" viewBox="${VX} ${VY} ${W} ${H}" width="${W}" height="${H}"><style>${css.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</style><defs>${cold}${[...defs.values()].map((d) => d.split("|")[0]).join("")}</defs>${b}</svg>`;
const out = (n, s) => { writeFileSync(new URL(n, import.meta.url), s); console.log(n, Math.round(s.length / 1024), "KB"); };
const VS = XM ? "-xmas" : ""; // the Christmas run writes its own pictures and stops there
for (const [t, n] of process.env.FAST ? [["day", ""]] : [["am", "-am"], ["day", ""], ["pm", "-pm"]]) out(`city${VS}${n}.svg`, file(CITY[t]));
out(`lid${VS}.svg`, file(lidBody));
// small pictures carry only the colours they use
const CLS = (css2 + matCss).match(/\.m-[^{]+\{[^}]*\}/g), slim = (b, x, d = "") => `<svg xmlns="http://www.w3.org/2000/svg" class="iso" viewBox="${x.join(" ")}" width="${x[2]}" height="${x[3]}"><style>${(K.ISO_CSS + CLS.filter((c) => b.includes(c.slice(1, c.indexOf("{")) + '"') || b.includes(c.slice(1, c.indexOf("{")) + " ")).join("") + ".iso-line{stroke-width:.65px}.moto *{vector-effect:non-scaling-stroke}").replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</style>${d}${b}</svg>`;
const gradDefs = `<defs>${cold}${[...defs.values()].map((d) => d.split("|")[0]).join("")}</defs>`, FULL = [VX, VY, W, H], pair = (n, t) => { writeFileSync(new URL(n + VS + ".svg", import.meta.url), t); writeFileSync(new URL(n + VS + "-night.svg", import.meta.url), nightSvg(t)); return Math.round(t.length / 1024); };
for (const [n, [b, x]] of Object.entries(VEH)) pair("v-" + n, slim(b, x));
console.log("fronts", pair("front-a", slim(FRONT_A, FULL, gradDefs)), pair("front-b", slim(FRONT_B, FULL, gradDefs)), "KB");
out(`station${VS}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" class="iso" viewBox="${SB.join(" ")}" width="${SB[2]}" height="${SB[3]}"><style>${css.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</style>${stationBody}</svg>`);
out(`train${VS}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" class="iso" viewBox="${TB.join(" ")}" width="${TB[2]}" height="${TB[3]}"><style>${css.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</style>${trainBody}</svg>`);
for (const n of ["lid", "station", "train"]) out(n + VS + "-night.svg", nightSvg(readFileSync(new URL(n + VS + ".svg", import.meta.url), "utf8")));
if (XM) process.exit(0);
for (const [n, b] of Object.entries(FESTS)) out(`fest-${n}.svg`, file(b).replace("<defs>", "<defs>" + GL));
// the room at night: a dark window with lit homes, a cool shade over the room, warm light from the lamp and the screens
const rp = (l) => poly(l, "url(#nroom)", "none", 0, ' style="mix-blend-mode:multiply"'), at = (p, r, id) => `<circle cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}" r="${r}" fill="url(#${id})"/>`, LAMP = pt(8.15, 4.95, 1.5), DESK = pt(5.6, 0.7, 1.2);
let pane = V(0, rd, 0.5, rh, "#1f2a4a", ' opacity=".8"'); for (let i = 0; i < 95; i++) { const y = 0.1 + ((i * 0.61803) % 1) * (rd - 0.25), z = 1 + ((i * 0.75488) % 1) * 0.95; pane += V(y, y + 0.06, z, z + 0.07, i % 5 ? "#ffd98a" : "#fff0c4", ` opacity="${0.55 + (i % 4) * 0.13}"`); }
const nightRoom = `<g class="nt" pointer-events="none">${rp([[-0.16, -0.16, rh], [rw, -0.16, rh], [rw, -0.16, 0], [rw, rd, 0], [-0.16, rd, 0], [-0.16, rd, rh]].map((p) => pt(...p)))}${at(LAMP, 260, "nlamp")}${at(DESK, 130, "nscreen")}</g>`;
// Christmas in the office: garlands on both walls, a tree and presents
const xmRoom = swag("y", 0, 0.2, 12.4, 3.42, 7, 0.3, 8) + swag("x", 0, 0.2, rd - 0.2, 3.42, 5, 0.3, 8) + shadow(8.1, 10.1, 6.6, 8.4, 0.2) + fir(9.1, 7.4, 0.15, 0.95, 2.7, 2.2) + [[8.1, 8, 0.5, "#c8423a"], [8.9, 8.35, 0.42, "#d9b04a"], [9.8, 7.9, 0.46, "#4d86a8"]].map(([x, y, w, c]) => { return T(0.001, x, x + w, y, y + w, c) + L(y + w, x, x + w, 0, w * 0.8, c) + R(x + w, y, y + w, 0, w * 0.8, dk(c, 0.2)) + T(w * 0.8, x, x + w, y, y + w, lt(c, 0.2)) + L(y + w + 0.001, x + w * 0.4, x + w * 0.6, 0, w * 0.8, "#fff3d8") + T(w * 0.8 + 0.001, x + w * 0.4, x + w * 0.6, y, y + w, "#fff3d8"); }).join("");
const roomNight = roomBody.replace(/(<g clip-path="url\(#pane\)">[\s\S]*?)(<\/g><\/a>)/, (_, a, b) => a + `<g class="nt">${pane}</g>` + b) + `<g class="xm" pointer-events="none">${xmRoom}</g>` + nightRoom; if (!roomNight.includes('class="nt"><path')) throw new Error("no night window");
const nroomDefs = `<radialGradient id="nroom" gradientUnits="userSpaceOnUse" cx="${LAMP[0].toFixed(0)}" cy="${(LAMP[1] + 40).toFixed(0)}" r="620"><stop offset="0" stop-color="#fff0d2"/><stop offset=".3" stop-color="#d9c6b4"/><stop offset=".65" stop-color="#9593ae"/><stop offset="1" stop-color="#737a9e"/></radialGradient><radialGradient id="nlamp"><stop offset="0" stop-color="#ffdf96" stop-opacity=".62"/><stop offset=".3" stop-color="#ffd27d" stop-opacity=".24"/><stop offset="1" stop-color="#ffd27d" stop-opacity="0"/></radialGradient><radialGradient id="nscreen"><stop offset="0" stop-color="#cfe4ff" stop-opacity=".34"/><stop offset="1" stop-color="#cfe4ff" stop-opacity="0"/></radialGradient>`;
const pc = (v, n) => ((v / n) * 100).toFixed(3) + "%";
// one line for each project: the label, the text on the cork board, and how far to move the label for the Christmas decoration (left, up)
const PROJECTS = {
  pukpui: ["Pukpui", "LINE bot that reads food labels and reminds you before food expires", [0, 14]],
  "react-nestjs-boilerplate": ["Boilerplate", "NestJS and React starter with auth, queues and an MCP server", [46, 58]],
  loam: ["loam", "Turns Claude Code sessions into a linked markdown wiki", [0, 0]],
  skills: ["Skills", "Claude Code skills for software engineers", [0, 14]],
  inlay: ["Inlay", "Photo collage web app that exports at print size", [0, 0]],
};
for (const [id] of PINS) if (!PROJECTS[id]) throw new Error(`the building "${id}" has no line in PROJECTS`);
// Chinese New Year and Loy Krathong follow the moon, so their days are a list: add a line for each new year
const MOON = [["cny", "2027-02-04", "2027-02-09"], ["cny", "2028-01-24", "2028-01-29"], ["loy", "2027-11-10", "2027-11-14"]];
const YEARLY = [["ny", "12-27", "12-31"], ["ny", "01-01", "01-03"], ["sk", "04-12", "04-16"], ["hw", "10-25", "10-31"], ["xmas", "12-18", "12-26"]];
for (const [id, from, to] of [...MOON, ...YEARLY]) if (!FNAMES[id] || from > to) throw new Error(`wrong festival line: ${id} ${from} ${to}`);
const SITE = "https://pasaweez.helix-code-labs.com/", ABOUT = "A software engineer's portfolio as a small city. Every building with a label is something I made.";
const ICON = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#2f6b52"/><path d="M16 5l8 4.500v14L16 28l-8-4.500v-14z" fill="#fbf9f3"/><path d="M16 14v14l8-4.500v-14z" fill="#c9d8d0"/><path d="M8 9.500l8 4.500 8-4.500L16 5z" fill="#e8c56a"/></svg>');
const gh = (r) => `https://github.com/pasaweez/${r}`;
const go = (r, t, d) => `<li><a href="${gh(r)}"><b>${t}</b><span>${d}</span></a></li>`;
const PANELS = {
  me: ["At the desk", "Hi, I'm pasaweez", `<p>I'm a software engineer. I turn business needs into working software.</p><p>I work in public, so the notes and the wrong turns are in the repos.</p><ul class="go"><li><a href="#office/projects"><b>My projects</b><span>The board on the wall</span></a></li><li><a href="#office/process"><b>How I work</b><span>The whiteboard</span></a></li><li><a href="#office/talk"><b>Talk to me</b><span>The table for two</span></a></li></ul>`],
  projects: ["Cork board", "My public projects", `<ul class="go">${Object.entries(PROJECTS).map(([id, [name, text]]) => go(id, name, text)).join("")}${go("pasaweez", "Profile", "An animated pixel art zen garden")}</ul>`],
  process: ["Whiteboard", "From a need to software", `<ol><li><b>Listen.</b> Find the real problem, and who has it.</li><li><b>Look.</b> See how others solved it, and what failed.</li><li><b>Try small.</b> Build the smallest version that can answer the question.</li><li><b>Measure.</b> Use numbers, not opinions.</li><li><b>Ship.</b> Put it in front of people.</li><li><b>Write it down.</b> Keep the decision and the reason.</li></ol>`],
  tools: ["Tool cabinet", "What I build with", `<dl><dt>TypeScript</dt><dd>Most of my code</dd><dt>React, Tailwind CSS</dt><dd>What people see</dd><dt>NestJS, Prisma</dt><dd>APIs and data</dd><dt>Docker</dt><dd>Running it anywhere</dd><dt>Python</dt><dd>Scripts and small tools</dd></dl>`],
  pukpui: ["On the fridge", "Pukpui", `<p>A LINE bot that reads food labels and reminds you before food expires.</p><p>Pukpui also has the corner shop across the street.</p><ul class="go">${go("pukpui", "See the code", "github.com/pasaweez/pukpui")}</ul>`],
  inlay: ["On the wall", "Inlay", `<p>A free photo collage web app. Place each photo exactly and export at print size. No account, no watermark.</p><ul class="go">${go("inlay", "See the code", "github.com/pasaweez/inlay")}</ul>`],
  zen: ["Coffee table", "One small drop", `<p>I like art, philosophy, and the way one small drop moves the whole pond.</p><p>The stones are planets. The full garden is on my GitHub profile.</p><ul class="go"><li><a href="https://github.com/pasaweez"><b>See the garden</b><span>github.com/pasaweez</span></a></li></ul>`],
  books: ["Bookcase", "On the shelf", `<blockquote>We shape clay into a pot, but the empty space inside is what makes it useful.<cite>Lao Tzu</cite></blockquote>`],
  window: ["Window", "The city outside", `<p>Nothing here is a photo or a 3D model. Code draws every wall, tree and train.</p><p>The camera and shading come from <a href="https://github.com/wheresryan22/anatomy">anatomy</a>, an open-source kit (MIT).</p>`],
  talk: ["Table for two", "Tell me what you need", `<p>Tell me about the problem. I will tell you if software can fix it.</p><ul class="go"><li><a href="https://www.linkedin.com/in/pasaweez/"><b>LinkedIn</b><span>in/pasaweez</span></a></li><li><a href="https://x.com/pasaweez"><b>X</b><span>@pasaweez</span></a></li><li><a href="https://github.com/pasaweez"><b>GitHub</b><span>pasaweez</span></a></li></ul>`],
};
const links = `<a href="https://github.com/pasaweez">GitHub</a><a href="https://www.linkedin.com/in/pasaweez/">LinkedIn</a><a href="https://x.com/pasaweez">X</a>`;
// what the browser needs to know about the drawing
const client = (f) => readFileSync(new URL("../src/client/" + f, import.meta.url), "utf8"), num = (v) => +v.toFixed(2);
const CITY_DATA = { festivals: FNAMES, moon: MOON, yearly: YEARLY, view: { x: VX, y: VY, w: W, h: H }, tower: HQAT.map(Number), officeAt: roomAt.map(num), roomAt: roomO.map(num), roomSize: [RW, RH], labels: PINS.map(([id, x, y]) => [x, y, ...PROJECTS[id][2]]), towerTop: Math.round(lidTop), blur: {} }; // build.sh fills blur
const PLACES = { "train-x": pc(TB[0] - VX, W),"train-y": pc(TB[1] - VY, H),"train-w": pc(TB[2], W),"train-h": pc(TB[3], H),"station-x": pc(SB[0] - VX, W),"station-y": pc(SB[1] - VY, H),"station-w": pc(SB[2], W),"station-h": pc(SB[3], H),"ride-from-x": pc(RUN[0][0], TB[2]),"ride-from-y": pc(RUN[0][1], TB[3]),"ride-to-x": pc(RUN[1][0], TB[2]),"ride-to-y": pc(RUN[1][1], TB[3]),"ride-rest-x": pc(REST[0], TB[2]),"ride-rest-y": pc(REST[1], TB[3]) };
const SKY = [["day", PALE], ["night", NPALE]].flatMap(([n, c]) => [[n, c], ...["00", "80", "99", "b3", "e6"].map((o) => [n + "-" + o, c + o])]);
const cssVars = ":root{" + [...SKY, ...Object.entries(PLACES)].map(([n, v]) => `--${n}:${v}`).join(";") + "}";
const page = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1"><title>pasaweez</title><meta name="description" content="${ABOUT}"><link rel="icon" href="${ICON}"><meta property="og:type" content="website"><meta property="og:title" content="pasaweez: I turn business needs into working software."><meta property="og:description" content="${ABOUT}"><meta property="og:url" content="${SITE}"><meta property="og:image" content="${SITE}share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><style>${css}${cssVars}${client("page.css")}</style><body class="still">
<main><div class="layer" id="city"><img id="pic" data-n="city" alt="" fetchpriority="high"></div>
<div class="layer" id="cars">${LANES.map((l) => { return [l.n, `<i style="--dx:${l.go[0]};--dy:${l.go[1]}">${l.list.map(([k, p]) => { const b = VEH[k][1]; return `<img data-n="v-${k}" alt="" style="left:${pc(l.from[0] + b[0] - VX, W)};top:${pc(l.from[1] + b[1] - VY, H)};width:${pc(b[2], W)};height:${pc(b[3], H)};animation-duration:${l.secs}s;animation-delay:-${(p * l.secs).toFixed(1)}s">`; }).join("")}</i>`]; }).sort((p, q) => (q[0] === "main1") - (p[0] === "main1")).map(([n, h]) => h + (n === "main1" ? `<img data-n="front-a" alt="">` : "")).join("")}<img data-n="front-b" alt=""></div>
<div class="layer" id="move"><img data-n="train" alt=""><img data-n="train" alt=""><img data-n="train" alt=""><b><img data-n="station" alt=""></b></div>
<script>const CITY=${JSON.stringify(CITY_DATA)};
${client("look.js")}</script>
<svg class="layer" id="hitmap" viewBox="${VX} ${VY} ${W} ${H}">${BLD.map(([id, h]) => `<a class="tw" tabindex="-1" aria-hidden="true" href="${gh(id)}"><path class="bld" d="${K.pathOf(h, true)}"/></a>`).join("")}<a class="tw" href="#office" aria-label="Step into my office"><path id="tower" d="${K.pathOf(hull, true)}"/></a></svg>
<div id="back"></div>
<svg class="layer iso" id="room" width="${RW}" height="${RH}" viewBox="0 0 ${RW} ${RH}" role="group" aria-label="My office"><defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ea"/><stop offset=".7" stop-color="#f3ede0"/></linearGradient><linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fbf1d8"/><stop offset="1" stop-color="#dccfae"/></linearGradient>${nroomDefs}</defs>${roomNight}</svg>
<img class="layer" id="lid" data-n="lid" alt="">
<div id="mist"><i></i></div><div id="wash"></div>
${PINS.map(([id]) => `<a class="pin" href="${gh(id)}" aria-label="${PROJECTS[id][0]}, open on GitHub">${PROJECTS[id][0]}</a>`).join("")}
<button id="fest" popovertarget="look" hidden><b></b><span>See other festivals</span></button><div id="ctl"><button id="reset">Back to start</button><button class="sym" id="zo" aria-label="Zoom out">−</button><button class="sym" id="zi" aria-label="Zoom in">+</button></div>
<a class="tip-home" href="#office">Step into my office</a>
<button id="mode" popovertarget="look" aria-label="Time and festival" title="Time and festival"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 2.500a7.500 7.500 0 0 1 0 15z" fill="currentColor"/></svg></button><header><a href="#">PASAWEEZ</a><a href="#" data-nav="home">City</a><a href="#office" data-nav="office">Office</a></header>
<section class="copy" id="home"><h1>I turn business needs into working software.</h1><p>I'm a software engineer. Every building with a label is something I made. The tall one is my office. Drag to look around.</p><div class="links">${links}</div></section>
<section class="copy" id="off"><h2 tabindex="-1">My office</h2><p>Pick anything in the room.</p><nav aria-label="Things in the room">${Object.entries({ me: "Me", projects: "Projects", process: "How I work", tools: "Tools", pukpui: "Pukpui", inlay: "Inlay", zen: "Zen garden", books: "Books", window: "Window", talk: "Talk to me" }).map(([k, v]) => `<a href="#office/${k}">${v}</a>`).join("")}</nav></section></main>
<form id="look" popover aria-label="Time and festival">${[["time", "Time of day", { auto: "Auto", am: "Morning", day: "Day", pm: "Evening", night: "Night" }], ["fest", "Festival", { auto: "Auto", plain: "No festival", ny: "New Year", cny: "Chinese New Year", sk: "Songkran", hw: "Halloween", loy: "Loy Krathong", xmas: "Christmas" }]].map(([k, t, o]) => `<fieldset><legend>${t}</legend>${Object.entries(o).map(([v, n]) => `<label><input type="radio" name="${k}" value="${v}">${n}${v === "auto" ? `<small id="now-${k}"></small>` : ""}</label>`).join("")}</fieldset>`).join("")}</form>
<div id="tip" aria-hidden="true"></div>
${Object.entries(PANELS).map(([k, [a, b, c]]) => `<dialog id="d-${k}" aria-labelledby="t-${k}"><form method="dialog"><button aria-label="Close">×</button></form><small>${a}</small><h3 id="t-${k}">${b}</h3>${c}</dialog>`).join("\n")}
<script>
${["camera.js", "office.js", "menu.js"].map(client).join("")}addEventListener("resize",()=>measure(true));addEventListener("hashchange",route);
const fz=new URLSearchParams(location.search).get("t");measure();if(fz)to(+fz,true);else route(true);setTimeout(()=>document.body.classList.remove("still"),50);
</script></body></html>`;
for (const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]); // stops the build when the page script has a syntax error
for (const [, id] of roomBody.matchAll(/data-id="([^"]*)"/g)) if (!PANELS[id]) throw new Error(`the room thing "${id}" has no text in PANELS`);
out("index.html", page);
