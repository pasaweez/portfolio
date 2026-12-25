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
const page = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1"><title>pasaweez</title><meta name="description" content="${ABOUT}"><link rel="icon" href="${ICON}"><meta property="og:type" content="website"><meta property="og:title" content="pasaweez: I turn business needs into working software."><meta property="og:description" content="${ABOUT}"><meta property="og:url" content="${SITE}"><meta property="og:image" content="${SITE}share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><style>${css}
:root{--mist:${PALE};--room:#cddad6;--ink:#1f2624;--soft:#4b5754;--card:#fbf9f3;--line:#ddd8ca;--accent:#2f6b52}
*{box-sizing:border-box}html,body{height:100%;margin:0;overflow:hidden}body{background:var(--mist);color:var(--ink);font:16px/1.5 "Avenir Next",Avenir,"Segoe UI",system-ui,sans-serif}
a{color:inherit}.layer{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform,opacity;display:block;max-width:none}
#city,#lid{pointer-events:none}#mist{position:absolute;inset:0;pointer-events:none;overflow:hidden;background:linear-gradient(${PALE}e6 0,${PALE}00 15%),linear-gradient(0deg,${PALE}b3 0,${PALE}00 12%),linear-gradient(90deg,${PALE}b3 0,${PALE}00 10%),linear-gradient(270deg,${PALE}99 0,${PALE}00 10%)}
#mist i{position:absolute;left:-120px;top:-120px;width:575px;height:510px;border-radius:90px;background:var(--mist);filter:blur(34px);transition:opacity .35s}body.moved #mist i{opacity:0}
#city img{position:absolute;display:block;left:0;top:0;width:100%;height:100%}#move{pointer-events:none}#move img{position:absolute;left:${pc(TB[0] - VX, W)};top:${pc(TB[1] - VY, H)};width:${pc(TB[2], W)};height:${pc(TB[3], H)};animation:ride 98s linear infinite;will-change:transform}#move img:nth-of-type(2){animation-delay:-33s}#move img:nth-of-type(3){animation-delay:-66s}#move b img{left:${pc(SB[0] - VX, W)};top:${pc(SB[1] - VY, H)};width:${pc(SB[2], W)};height:${pc(SB[3], H)};animation:none;will-change:auto}
@keyframes ride{from{transform:translate(${pc(RUN[0][0], TB[2])},${pc(RUN[0][1], TB[3])})}to{transform:translate(${pc(RUN[1][0], TB[2])},${pc(RUN[1][1], TB[3])})}}
main{position:fixed;inset:0;overflow:hidden;overflow:clip;touch-action:none;user-select:none;-webkit-user-select:none}#hitmap{cursor:grab}body.drag,body.drag *{cursor:grabbing!important}
#cars{pointer-events:none}#cars img{position:absolute;display:block}#cars>img{left:0;top:0;width:100%;height:100%}#cars img[hidden]{display:none}#cars i img{animation:go linear infinite;will-change:transform}@keyframes go{to{transform:translate(calc(var(--u)*var(--dx)),calc(var(--u)*var(--dy)))}}
#wash{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;display:none}body.am #wash{display:block;background:linear-gradient(100deg,#fff0dc,#f3efff 70%)}body.pm #wash{display:block;background:linear-gradient(100deg,#ffe3b8,#ffdcc2 45%,#ecd0dc)}
#look{position:fixed;inset:68px 24px auto auto;margin:0;width:270px;max-height:calc(100dvh - 88px);overflow:auto;border:0;border-radius:14px;padding:16px 18px;background:var(--card);color:var(--ink);box-shadow:0 18px 50px #1c2a2440}#look fieldset{border:0;margin:0;padding:0}#look fieldset+fieldset{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}#look legend{float:left;width:100%;font-weight:600;margin-bottom:4px}#look label{display:flex;align-items:center;gap:10px;clear:both;min-height:34px;font-size:15px;cursor:pointer}#look input{width:18px;height:18px;margin:0;accent-color:var(--accent)}#look small{color:var(--soft);font-size:13px;margin-left:auto}@media (max-width:700px){#look{inset:60px 16px auto auto}}
.pin{position:absolute;left:0;top:0;z-index:1;display:block;background:var(--card);padding:5px 11px;border-radius:8px;font-size:13px;font-weight:600;text-decoration:none;box-shadow:0 3px 10px #28352f33;white-space:nowrap;transition:opacity .2s}.pin:hover{background:#fff}.pin:after,.tip-home:after{content:"";position:absolute;left:50%;top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:var(--card);border-bottom:0}
body.in .pin,body.busy .pin{opacity:0;visibility:hidden}
#ctl{position:absolute;z-index:3;right:24px;bottom:24px;display:flex;gap:6px}#ctl button{min-width:42px;height:42px;padding:0 12px;border:0;border-radius:10px;background:var(--card);color:var(--ink);font:600 15px/1 inherit;font-family:inherit;box-shadow:0 3px 12px #28352f2e;cursor:pointer}#ctl button:hover{background:#fff}#ctl .sym{font-size:21px}body:not(.moved) #reset{display:none}body.in #ctl,body.busy #ctl{visibility:hidden}
#back{position:absolute;inset:0;background:var(--room);opacity:0;pointer-events:none}
#tower,.bld{fill:transparent;cursor:pointer}.tw:hover .bld{fill:#fff3;stroke:#fff;stroke-width:3px}.tw,#tower{outline:none}.tw:focus-visible path{stroke:var(--accent);stroke-width:3px}
#room{overflow:visible;visibility:hidden}#off h2{outline:none}.hit{cursor:pointer;outline:none;transition:filter .15s}.hit:hover,.hit:focus-visible{filter:brightness(1.05) drop-shadow(0 0 1.500px #2f6b52) drop-shadow(0 0 2px #2f6b52)}
header{position:absolute;z-index:3;left:32px;top:26px;display:flex;gap:28px;font-size:15px}header a{text-decoration:none}header a:first-child{font-weight:700;letter-spacing:.14em}header a[aria-current]{text-decoration:underline;text-underline-offset:5px}
.copy{position:absolute;z-index:2;left:32px;transition:opacity .3s,visibility .3s}#home{top:96px;max-width:360px}h1{font-size:29px;line-height:1.200;letter-spacing:-.01em;margin:0 0 12px;font-weight:600;text-wrap:balance}#home p{margin:0 0 14px;color:var(--soft)}.links{display:flex;gap:18px;font-weight:600}.links a{text-underline-offset:4px;text-decoration-thickness:1px}
#off{top:76px;right:32px}#off h2{font-size:24px;margin:0;font-weight:600;line-height:1.300}#off p{margin:2px 0 8px;color:var(--soft)}#off nav{display:flex;flex-wrap:wrap;gap:2px 16px;font-size:14px}#off nav a{text-decoration:none;color:var(--soft);padding:4px 0}#off nav a:hover{color:var(--ink);text-decoration:underline}
body:not(.in) #off,body.in #home,body.moved #home{opacity:0;visibility:hidden}body.in .tip-home,body.busy .tip-home{opacity:0;visibility:hidden}
.tip-home{position:absolute;left:0;top:0;z-index:2;background:var(--card);padding:8px 14px;border-radius:9px;font-size:14px;font-weight:600;text-decoration:none;box-shadow:0 4px 14px #28352f2e;white-space:nowrap;transition:opacity .2s}
#tip{position:fixed;z-index:5;pointer-events:none;background:var(--ink);color:#fff;font-size:13px;font-weight:600;padding:5px 10px;border-radius:7px;opacity:0;transform:translate(-50%,-140%);white-space:nowrap}
dialog{border:0;border-radius:14px;padding:24px;width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 48px);overflow:auto;margin:auto 32px auto auto;background:var(--card);color:var(--ink);box-shadow:0 18px 50px #1c2a2440}dialog::backdrop{background:#1f262426}
dialog small{color:var(--accent);font-weight:600;font-size:13px}dialog h3{font-size:22px;line-height:1.250;margin:2px 28px 12px 0;font-weight:600}dialog p{margin:0 0 12px;color:var(--soft)}dialog form{position:absolute;right:12px;top:12px}dialog button{border:0;background:none;font-size:24px;line-height:1;width:40px;height:40px;border-radius:9px;cursor:pointer;color:var(--soft)}dialog button:hover{background:#ece7da}
.go{list-style:none;margin:14px 0 0;padding:0;border-top:1px solid var(--line)}.go a{display:block;padding:10px 4px;border-bottom:1px solid var(--line);text-decoration:none}.go a:hover{background:#f1ecdf}.go b{display:block;font-weight:600}.go span{font-size:14px;color:var(--soft)}
dialog ol{margin:0;padding-left:22px}dialog ol li{margin:0 0 8px;color:var(--soft)}dialog ol b{color:var(--ink)}dl{margin:0}dt{font-weight:600}dd{margin:0 0 10px;color:var(--soft)}blockquote{margin:0;font-size:19px;line-height:1.450}cite{display:block;font-size:14px;font-style:normal;color:var(--soft);margin-top:8px}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px}
@media (min-width:701px){#d-projects,#d-inlay,#d-tools,#d-pukpui,#d-talk,#d-process{margin:auto auto auto 32px}}@media (max-width:700px){header{left:16px;top:16px;gap:20px}.copy{left:16px;right:16px}#home{top:58px;max-width:none}h1{font-size:25px}#off{top:52px}#off nav{font-size:15px;gap:0 18px}#off nav a{padding:7px 0}#mist{background:linear-gradient(${PALE}b3 0,${PALE}80 40px,${PALE}00 80px)}#mist i{left:0;right:0;top:0;width:auto;height:300px;border-radius:0;filter:none;-webkit-mask-image:var(--veil);mask-image:var(--veil);--veil:linear-gradient(#000c,#000a 236px,#0000)}.pin{font-size:12px;padding:4px 8px}#ctl{right:16px;bottom:16px}dialog{margin:auto auto 0;width:100%;max-width:none;border-radius:16px 16px 0 0;max-height:76dvh}}
body.night{--mist:${NPALE};--room:#2b3550}body.night .copy,body.night header,body.night .links{--ink:#f6f1e3;--soft:#d3d8e3;color:var(--ink)}body.night #mist{background:linear-gradient(${NPALE}e6 0,${NPALE}00 15%),linear-gradient(0deg,${NPALE}b3 0,${NPALE}00 12%),linear-gradient(90deg,${NPALE}b3 0,${NPALE}00 10%),linear-gradient(270deg,${NPALE}99 0,${NPALE}00 10%)}@media (max-width:700px){body.night #mist{background:linear-gradient(${NPALE}b3 0,${NPALE}80 40px,${NPALE}00 80px)}}
#fest{border:0;font-family:inherit;color:inherit;text-align:left;cursor:pointer;position:absolute;z-index:3;left:32px;bottom:24px;background:var(--card);border-radius:10px;padding:9px 14px;font-size:14px;text-decoration:none;box-shadow:0 3px 12px #28352f2e}#fest b{font-weight:600;margin-right:8px}#fest span{text-decoration:underline;text-underline-offset:3px;color:var(--soft)}#fest:hover{background:#fff}.deco[hidden],#fest[hidden],body.in #fest,body.busy #fest{display:none}@media (max-width:700px){#fest{left:16px;bottom:16px;padding:6px 12px;font-size:13px;line-height:1.4}#fest b{display:block;margin:0}}@media (max-width:379px){body.moved #fest{display:none}}
body:not(.xmas) .xm,body:not(.night) .nt,body.night #room [fill="#fff3d0"]{display:none}body.night #edge{filter:brightness(.55)}
body.night{--accent:#a6d9bd}body.night :is(dialog,#look){--card:#34426b;--ink:#f6f1e3;--soft:#c9d0df;--line:#53628f}body.night #tip{background:#f6f1e3;color:#1f2624}body.night dialog button:hover,body.night .go a:hover{background:#435280}
#mode{position:absolute;z-index:3;right:24px;top:16px;width:44px;height:44px;padding:0;border:0;border-radius:10px;background:var(--card);color:#1f2624;box-shadow:0 3px 12px #28352f2e;cursor:pointer}#mode:hover{background:#fff}#mode svg{display:block;margin:auto}@media (max-width:700px){#mode{right:16px;top:8px}}
body.still *{transition:none!important}@media (prefers-reduced-motion:reduce){*{transition:none!important}#move>img{animation:none;transform:translate(${pc(REST[0], TB[2])},${pc(REST[1], TB[3])})}#move>img+img{display:none}#cars i img{animation-play-state:paused}}
</style><body class="still">
<main><div class="layer" id="city"><img id="pic" data-n="city" alt="" fetchpriority="high"></div>
<div class="layer" id="cars">${LANES.map((l) => { return [l.n, `<i style="--dx:${l.go[0]};--dy:${l.go[1]}">${l.list.map(([k, p]) => { const b = VEH[k][1]; return `<img data-n="v-${k}" alt="" style="left:${pc(l.from[0] + b[0] - VX, W)};top:${pc(l.from[1] + b[1] - VY, H)};width:${pc(b[2], W)};height:${pc(b[3], H)};animation-duration:${l.secs}s;animation-delay:-${(p * l.secs).toFixed(1)}s">`; }).join("")}</i>`]; }).sort((p, q) => (q[0] === "main1") - (p[0] === "main1")).map(([n, h]) => h + (n === "main1" ? `<img data-n="front-a" alt="">` : "")).join("")}<img data-n="front-b" alt=""></div>
<div class="layer" id="move"><img data-n="train" alt=""><img data-n="train" alt=""><img data-n="train" alt=""><b><img data-n="station" alt=""></b></div>
<script>
// two choices, both on Auto until the visitor picks: the light follows the visitor's clock, the festival follows the date in Bangkok.
// A pick is kept for this visit only. For a link: ?time=am, day, pm or night and ?theme=ny, cny, sk, hw, loy, xmas or plain
const Q=new URLSearchParams(location.search),FN=${JSON.stringify(FNAMES)},TN={am:"Morning",day:"Day",pm:"Evening",night:"Night"},SFX={am:"-am",day:"",pm:"-pm",night:"-night"};
const clock=(d=new Date())=>{const h=d.getHours();return h<5||h>=19?"night":h<9?"am":h<16?"day":"pm"};
const MOON=${JSON.stringify(MOON)},YEARLY=${JSON.stringify(YEARLY)};
const today=(at=new Date())=>{const d=at.toLocaleDateString("sv",{timeZone:"Asia/Bangkok"}),m=d.slice(5),f=MOON.find(([,p,q])=>d>=p&&d<=q)||YEARLY.find(([,p,q])=>m>=p&&m<=q);return f?f[0]:""};
const PICK={time:"auto",fest:"auto"};try{Object.assign(PICK,JSON.parse(sessionStorage.getItem("look")))}catch{}
{const q=Q.get("time")||{light:"day",dark:"night"}[Q.get("mode")],f=Q.get("theme");if(TN[q])PICK.time=q;if(f)PICK.fest=FN[f]?f:"plain"}
const want=()=>[PICK.time==="auto"?clock():PICK.time,PICK.fest==="auto"?today():PICK.fest==="plain"?"":PICK.fest];
let TM="",FS="",ART="";const deco=new Image();
function art(tm,fs){const A=fs==="xmas"?"-xmas":"",n=tm==="night"?"-night":"",l=[...document.querySelectorAll("[data-n]")].map((e)=>[e,e.id==="pic"?"city"+A+SFX[tm]+".webp":e.dataset.n+A+n+".svg"]);return fs||n?[...l,[deco,"fest-"+(fs||"plain")+n+".svg"]]:l}
function skin([tm,fs]){TM=tm;FS=fs;ART=fs==="xmas"?"-xmas":"";const c=document.body.classList;for(const k of["am","pm","night"])c.toggle(k,k===tm);c.toggle("xmas",!!ART);deco.hidden=!fs&&tm!=="night";for(const[e,u]of art(tm,fs))if(e.getAttribute("src")!==u){e.tries=0;e.src=u}}
// a picture that fails is asked for again, up to 6 times
addEventListener("error",(e)=>{const i=e.target,u=i.tagName==="IMG"&&(i.dataset.n||i===deco)&&i.getAttribute("src");if(!u||(i.tries=(i.tries||0)+1)>6)return;setTimeout(()=>{if(i.getAttribute("src")===u)i.src=u.split("?")[0]+"?"+i.tries},i.tries*1500)},true);
deco.alt="";deco.className="deco";document.getElementById("cars").append(deco);skin(want());
</script>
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
const V={x:${VX},y:${VY},w:${W},h:${H}},HQ=[${HQAT}],AT=[${roomAt.map((v) => v.toFixed(2))}],RO=[${roomO.map((v) => v.toFixed(2))}],R=[${RW},${RH}],M=19/64,B=[256,1280,130,892],LIFT=230;
const $=(i)=>document.getElementById(i);skin([TM,FS]);const city=$("city"),lid=$("lid"),room=$("room"),back=$("back"),mist=$("mist"),map=$("hitmap"),tipH=document.querySelector(".tip-home"),tip=$("tip"),move=$("move"),cars=$("cars"),wash=$("wash"),mainEl=document.querySelector("main"),PINS=${JSON.stringify(PINS.map(([id, x, y]) => [x, y, ...PROJECTS[id][2]]))},pins=[...document.querySelectorAll(".pin")],TOPY=${lidTop.toFixed(0)};
let a,b,base,t=0,raf=0;
function measure(stay){const w=innerWidth,h=innerHeight,small=w<=700;
  // the tower fills about half the height, so the whole neighbourhood shows
  // the first view is made for the heading. The city is bigger than the screen on every side, so nothing jumps when the drag starts
  halt();const s0=small?w/1700:Math.max(.47*h/1040,w/3680,h/2480);
  if(stay===true&&document.body.classList.contains("moved"))a=keep(a);else{a=keep({s:s0,x:(small?.62:.58)*w-HQ[0]*s0,y:small?306-TOPY*s0:Math.max(h*.57-HQ[1]*s0,64-TOPY*s0)});document.body.classList.remove("moved")}base=a.s;

  const top=small?210:165,f=Math.min((w-(small?12:64))/(B[1]-B[0]),(h-top-28)/(B[3]-B[2]),1.25),s=f/M;
  const rx=w/2-(B[0]+B[1])/2*f,ry=small?top+(h-top-(B[3]-B[2])*f)*.35-B[2]*f:top+(h-top-24)/2-(B[2]+B[3])/2*f;
  b={s,x:rx+RO[0]*f-AT[0]*s,y:ry+RO[1]*f-AT[1]*s};
  size();
  room.setAttribute("width",R[0]*f);room.setAttribute("height",R[1]*f);room.f=f;draw();sharp()}
function size(){cars.style.setProperty("--u",base+"px");for(const e of[city,lid,map,move,cars]){e.style.width=V.w*base+"px";e.style.height=V.h*base+"px"}}
const least=()=>Math.max(innerWidth/V.w,innerHeight/V.h);
function keep(c){const w=innerWidth,h=innerHeight,s=Math.min(1.1,Math.max(c.s,least()));return{s,x:Math.min(-V.x*s,Math.max(w-(V.x+V.w)*s,c.x)),y:Math.min(-V.y*s,Math.max(h-(V.y+V.h)*s,c.y))}}
// after a quick drag the city glides on and slows down
let glide=0;const halt=()=>{cancelAnimationFrame(glide);glide=0};
function slide(vx,vy){halt();if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;let l=performance.now();glide=requestAnimationFrame(function step(n){const d=Math.min(40,Math.max(0,n-l)),k=Math.exp(-d/340);l=n;const p=a.x,q=a.y;view({s:a.s,x:a.x+vx*d,y:a.y+vy*d});if(d&&a.x===p)vx=0;if(d&&a.y===q)vy=0;vx*=k;vy*=k;glide=t===0&&Math.hypot(vx,vy)>.015?requestAnimationFrame(step):0})}
let later=0,lastSharp=0;
// the whole city is one picture. When it is shown larger than that picture, sharp tiles load for the part on screen
const TX=8,TY=6,tiles=new Map(),TOPTILE=Math.floor((HQ[0]-V.x)/V.w*TX)+"-"+Math.floor((TOPY+150-V.y)/V.h*TY); // the tile with the tower top stays loaded, for the move into the room
function sharp(c=a){const w=V.w/TX,h=V.h/TY,on=new Set([TOPTILE]);if(c.s*devicePixelRatio>.77)for(let i=0;i<TX;i++)for(let j=0;j<TY;j++){const x=(V.x+i*w)*c.s+c.x,y=(V.y+j*h)*c.s+c.y;if(x<innerWidth&&x+w*c.s>0&&y<innerHeight&&y+h*c.s>0)on.add(i+"-"+j)}
  for(const[k,e]of tiles)if(!on.has(k)){e.remove();tiles.delete(k)}
  for(const k of on)if(!tiles.has(k)){const[i,j]=k.split("-"),e=new Image();e.alt="";e.src="tiles"+ART+SFX[TM]+"/"+k+".webp";e.style.cssText="left:"+i*100/TX+"%;top:"+j*100/TY+"%;width:"+100/TX+"%;height:"+100/TY+"%";tiles.set(k,e);e.decode().then(()=>{if(tiles.get(k)===e)city.append(e)},()=>tiles.delete(k))}}
function view(c){a=keep(c);document.body.classList.add("moved");draw();const n=performance.now();if(n-lastSharp>220){lastSharp=n;sharp()}clearTimeout(later);later=setTimeout(()=>{if(t===0){sharp();if(a.s!==base){base=a.s;size();draw()}}},160)} // sharp again after a zoom
function zoom(f,x=innerWidth/2,y=innerHeight/2){const s=Math.min(1.1,Math.max(a.s*f,least())),k=s/a.s;view({s,x:x-(x-a.x)*k,y:y-(y-a.y)*k})}
const ease=(v)=>v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2,part=(v,p,q)=>Math.min(1,Math.max(0,(v-p)/(q-p)));
function draw(){const e=ease(part(t,.08,1)),s=a.s*Math.pow(b.s/a.s,e),k=(s-a.s)/(b.s-a.s),x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,z=s/base,up=ease(part(t,.1,.62));
  const tr=(dy)=>"translate("+(x+V.x*s)+"px,"+(y+(V.y+dy)*s)+"px) scale("+z+")";
  city.style.transform=map.style.transform=move.style.transform=cars.style.transform=tr(0);lid.style.transform=tr(-LIFT*up);lid.style.opacity=1-part(t,.26,.5);lid.style.visibility=t>.6?"hidden":"";
  const m=s*M,on=t>.09;room.style.visibility=on?"visible":"hidden";room.style.transform="translate("+(x+AT[0]*s-RO[0]*m)+"px,"+(y+AT[1]*s-RO[1]*m)+"px) scale("+m/room.f+")";
  back.style.opacity=part(t,.62,.9);$("edge").style.opacity=part(t,.66,.92);city.style.visibility=move.style.visibility=cars.style.visibility=t>=1?"hidden":"";wash.style.opacity=1-part(t,.45,.8);mist.style.opacity=1-part(t,0,.3);map.style.visibility=t>0?"hidden":"";room.style.pointerEvents=t>=1?"":"none";
  const put=(e,px,py)=>e.style.transform="translate("+(px*a.s+a.x)+"px,"+(py*a.s+a.y-7)+"px) translate(-50%,-100%)";put(tipH,HQ[0],TOPY);PINS.forEach((p,i)=>put(pins[i],p[0]-(ART?p[2]:0),p[1]-(ART?p[3]:0)))}
function to(v,jump){halt();cancelAnimationFrame(raf);if(jump||matchMedia("(prefers-reduced-motion:reduce)").matches){t=v;document.body.classList.remove("busy");draw();return Promise.resolve()}
  document.body.classList.add("busy");const from=t,n=performance.now(),d=1700*Math.abs(v-from);
  return new Promise((ok)=>{(function step(q){t=d?from+(v-from)*Math.min(1,Math.max(0,(q-n)/d)):v;draw();if(t!==v)raf=requestAnimationFrame(step);else{document.body.classList.remove("busy");ok()}})(n)})}
let last=null;
async function route(first){const[p,id]=location.hash.slice(1).split("/"),inn=p==="office",dlg=id&&$("d-"+id);
  document.querySelectorAll("dialog[open]").forEach((d)=>{if(d!==dlg){d.quiet=true;d.close()}});
  document.body.classList.toggle("in",inn);document.querySelectorAll("[data-nav]").forEach((n)=>n.dataset.nav===(inn?"office":"home")?n.setAttribute("aria-current","page"):n.removeAttribute("aria-current"));
  document.title=inn?"My office | pasaweez":"pasaweez";tip.style.opacity=0;
  if(t!==(inn?1:0))await to(inn?1:0,first===true);
  if(inn&&!first&&!dlg&&[document.body,tipH,$("tower").parentNode].includes(document.activeElement))document.querySelector("#off h2").focus({preventScroll:true});
  if(dlg&&!dlg.open&&location.hash==="#office/"+id)dlg.showModal()}
document.querySelectorAll("dialog").forEach((d)=>{d.addEventListener("close",()=>{if(d.quiet){d.quiet=false;return}location.replace("#office")});d.addEventListener("click",(e)=>{if(e.target===d)d.close()})});
addEventListener("keydown",(e)=>{if(e.key==="Escape"&&!document.querySelector("dialog[open],#look:popover-open")&&location.hash)location.hash=""});
room.addEventListener("pointermove",(e)=>{const h=e.target.closest(".hit");tip.style.opacity=h&&e.pointerType==="mouse"?1:0;if(h){tip.textContent=h.getAttribute("aria-label");tip.style.left=e.clientX+"px";tip.style.top=e.clientY+"px"}});room.addEventListener("pointerleave",()=>tip.style.opacity=0);
// drag to move, wheel or two fingers to zoom, arrow keys too
const down=new Map();let far=0,noClick=false,trail=[];
addEventListener("pointerdown",()=>{if(!down.size)noClick=false},true); // a touch drag ends without a click, so clear the mark before the next tap
mainEl.addEventListener("pointerdown",(e)=>{if(t!==0||e.button||e.target.closest(".links,#off,header,#ctl,#fest,#mode"))return;halt();trail=[];if(!down.size)far=0;down.set(e.pointerId,[e.clientX,e.clientY])});
addEventListener("pointermove",(e)=>{const o=down.get(e.pointerId);if(!o||t!==0)return;const n=[e.clientX,e.clientY];
  if(down.size===1){far+=Math.hypot(n[0]-o[0],n[1]-o[1]);down.set(e.pointerId,n);if(far<6)return;noClick=true;document.body.classList.add("drag");trail.push([e.timeStamp,...n]);view({s:a.s,x:a.x+n[0]-o[0],y:a.y+n[1]-o[1]})}
  else{const other=[...down].find(([id])=>id!==e.pointerId)[1],d=(p)=>Math.hypot(p[0]-other[0],p[1]-other[1]);noClick=true;const f=d(n)/Math.max(1,d(o));down.set(e.pointerId,n);zoom(f,(n[0]+other[0])/2,(n[1]+other[1])/2)}});
for(const n of["pointerup","pointercancel"])addEventListener(n,(e)=>{if(!down.delete(e.pointerId))return;if(!down.size){document.body.classList.remove("drag");const l=trail.filter((p)=>e.timeStamp-p[0]<90),d=l.length>1?l.at(-1)[0]-l[0][0]:0;if(n==="pointerup"&&d>8)slide((l.at(-1)[1]-l[0][1])/d,(l.at(-1)[2]-l[0][2])/d)}trail=[]});
addEventListener("click",(e)=>{if(noClick&&e.detail){e.preventDefault();e.stopPropagation();noClick=false}},true);mainEl.addEventListener("dragstart",(e)=>e.preventDefault());
mainEl.addEventListener("wheel",(e)=>{if(t!==0)return;e.preventDefault();halt();zoom(Math.exp(-Math.max(-80,Math.min(80,e.deltaY))*(e.ctrlKey?.01:.0022)),e.clientX,e.clientY)},{passive:false});
$("zi").onclick=()=>{halt();zoom(1.35)};$("zo").onclick=()=>{halt();zoom(1/1.35)};$("reset").onclick=()=>measure();
addEventListener("keydown",(e)=>{const d={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key];if(d&&t===0&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!document.querySelector("dialog[open],#look:popover-open")){halt();e.preventDefault();view({s:a.s,x:a.x+d[0],y:a.y+d[1]})}});
// a label that gets the keyboard focus outside the screen brings the camera with it
mainEl.addEventListener("focusin",(e)=>{const p=e.target.closest(".pin,.tip-home");if(!p||t!==0||!p.matches(":focus-visible"))return;const r=p.getBoundingClientRect(),by=(from,to,lo,hi)=>from<lo?lo-from:to>hi?hi-to:0,dx=by(r.left,r.right,16,innerWidth-16),dy=by(r.top,r.bottom,70,innerHeight-80);if(dx||dy){halt();view({s:a.s,x:a.x+dx,y:a.y+dy})}});
// the menu. New pictures load first, then everything changes at once. The camera stays where it is
const look=$("look");let turn=0;
function say(){const n=want();for(const k of["time","fest"])for(const i of look.elements[k])i.checked=i.value===PICK[k];$("now-time").textContent="now "+TN[clock()].toLowerCase();$("now-fest").textContent=today()?"now "+look.querySelector('[value="'+today()+'"]').parentNode.textContent:"none today";$("fest").hidden=!n[1];$("fest").firstChild.textContent=FN[n[1]]||""}
async function change(){const n=want(),my=++turn;say();if(n[0]===TM&&n[1]===FS)return;
  const ok=await Promise.all([...new Set(art(...n).map(([,u])=>u))].map((u)=>{const i=new Image();i.src=u;return i.decode().then(()=>true,()=>!u.startsWith("city"))}));if(my!==turn)return;
  if(ok.includes(false)){setTimeout(()=>{if(my===turn)change()},3000);return} // no city picture: keep the old city and try again
  const old=[TM,ART].join();skin(n);if(old!==[TM,ART].join()){for(const e of tiles.values())e.remove();tiles.clear();sharp()}draw()}
look.onchange=(e)=>{PICK[e.target.name]=e.target.value;try{sessionStorage.setItem("look",JSON.stringify(PICK))}catch{}try{history.replaceState(null,"",location.pathname+location.hash)}catch{}change()};look.onsubmit=(e)=>e.preventDefault();say();setInterval(change,60000);
addEventListener("resize",()=>measure(true));addEventListener("hashchange",route);
const fz=new URLSearchParams(location.search).get("t");measure();if(fz)to(+fz,true);else route(true);setTimeout(()=>document.body.classList.remove("still"),50);
</script></body></html>`;
for (const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]); // stops the build when the page script has a syntax error
for (const [, id] of roomBody.matchAll(/data-id="([^"]*)"/g)) if (!PANELS[id]) throw new Error(`the room thing "${id}" has no text in PANELS`);
out("index.html", page);
