# portfolio

My portfolio is a small city: [pasaweez.helix-code-labs.com](https://pasaweez.helix-code-labs.com). Each building with a label is something I made: click it to read about the project. The tall one is my office: click it and it opens into a room.

<p align="center">
  <a href="https://pasaweez.helix-code-labs.com"><img src="docs/showcase/city.webp" width="800" alt="A day passes in the city: the afternoon turns to night with lit windows, then to morning. A click on the zen garden opens its project page, and the page closes again."></a>
</p>

![The city at New Year, Chinese New Year, Songkran and Halloween](docs/festivals.webp)

- **The light is the real light in Bangkok.** The page works out where the sun is, so the shadows turn, the walls to the east are bright in the morning, and the street lights come on at sunset. Drag the time to see another hour.
- **The city dresses up.** Six festivals: New Year, Chinese New Year, Songkran, Halloween, Loy Krathong and Christmas.
- **It moves.** Cars, boats and trains pass behind trees and buildings.
- **The park is my GitHub year.** Each tree is one day with a contribution. A day with more of them has a bigger tree, and a day with 20 or more has a wide rain tree. A tree goes away after a year.
- **Projects keep themselves up to date.** The README and the latest version come from GitHub when you open a project.
- **No 3D engine and no framework.** Code draws every wall, tree and train as SVG. The page is one HTML file.

![The city at 07:30, 13:00, 18:05, and on a Christmas night](docs/times.webp)

## Build

You need `node`, [`uv`](https://docs.astral.sh/uv/), `zsh`, `rsync`, and a headless Chrome:

```sh
npx playwright install chromium-headless-shell
zsh build.sh          # writes the site to dist/, about 6 minutes
FAST=1 zsh build.sh   # only the plain city by day and night, about 1 minute
```

Then open `dist/index.html`. After a `FAST` build, open `dist/index.html?theme=plain&time=day`, because the other pictures do not exist. Add `?theme=` (`ny`, `cny`, `sk`, `hw`, `loy`, `xmas`, `plain`) and `?time=` (`17:30`, or `am`, `day`, `pm`, `night`) to pick a look.

The build asks GitHub for the README of each project, so it needs the internet. GitHub allows 60 requests an hour, and one build uses 31. To build more often, set `GH_TOKEN`.

I build on macOS. I did not test other systems.

## How it works

1. `build.sh` joins the files in `src/` into one script and runs it. The order matters: each file uses names from the files before it.
2. Each thing in the city has a 3D box. `settle()` in `src/lib.js` sorts the boxes from back to front, and reports a clash when two boxes overlap.
3. Chrome turns the big SVG into a picture. `pictures.py` cuts it into tiles in two sizes and makes the night version. It also cuts each festival into the same tiles, and saves the shape of everything that can hide a car.
4. The page holds a tiny blurred city, so a slow network shows something in the first seconds. Then the real picture loads, and sharp tiles load only for the part on the screen.
5. `src/client/city.js` draws the city, the cars, the trains and the people on one canvas the size of the screen. An iPhone closes a page that uses too much memory, so no layer is ever as big as the zoomed city.
6. `src/client/light.js` works out the place of the sun from the time and the place of Bangkok. The build also draws the city as a map of ground and walls. With it, the page draws the shadows on the ground only, and lights the walls that face the sun. At dusk the night city fades in over the day city.
7. A project panel asks GitHub for the README, the latest release and the app link, and keeps the answers for an hour. When GitHub does not answer, it uses `gh.json`, a copy from the day of the build.
8. `src/client/park.js` plants the trees. `activity.sh` asks GitHub for the contributions of each day and writes them to `activity.json` on the branch `activity`. A GitHub Action runs it each night, so the park changes without a new build. GitHub stops such an action after 60 days without activity in a repo; start it again in the Actions tab.

| File | What it draws |
|---|---|
| `src/hero.js` | The office tower and the project buildings |
| `src/homes.js` | The plain houses, gardens, market halls and schools around the projects |
| `src/town.js`, `src/ring.js` | Streets, houses, parks, and the outer city |
| `src/park.js` | The long park: ground, path, ponds, and the street behind it |
| `src/lanes.js` | Cars and boats, and what stands in front of them |
| `src/walks.js` | Where people walk. The browser draws them |
| `src/ground.js` | Roads, river, and the list of what throws a shadow |
| `src/fest*.js`, `src/xmas.js` | Festivals |
| `src/lights.js` | What shines at night: windows, shop signs, street lamps |
| `src/room.js`, `src/base.js` | The office, and the tower under it |
| `src/page.js` | The page: text, project list, and festival dates |
| `src/client/` | What runs in the browser: `light.js` (the sun), `look.js` (which light and festival), `camera.js`, `city.js` (draws the city), `park.js` (trees and lamps), `project.js` (the project panel), `office.js`, `menu.js`, and `page.css` |

## Add something

- **A project:** draw the building in `src/hero.js` with `place()`, then add one line to `PROJECTS` in `src/page.js`. The name must be a public repo of mine. The app link is the "Website" field of the repo on GitHub.
- **A thing in the office:** draw it in `src/room.js` with `add("id|Label", ...)`, then add its text to `PANELS` and its link to the room menu, both in `src/page.js`.
- **A festival date:** Chinese New Year and Loy Krathong follow the moon. Add a line to `MOON` in `src/page.js` each year.

The build stops when two things overlap, a project or a thing has no text, or a festival date is wrong.

## Test

`zsh test.sh` serves `dist/` on your computer and runs browser tests: links, drag, zoom, speed, the menu, dates, the project panel, and phone sizes. It exits with an error when one fails. It needs the `ego-browser` CLI, which I use on my computer.

## Deploy

The site is static files, so any web server can serve `dist/`. If your server sends a Content-Security-Policy, allow `https://api.github.com` in `connect-src` and `https://raw.githubusercontent.com` in `img-src`. It runs on my home server now, and will move to Cloudflare Workers: `npx wrangler deploy` sends `dist/`.

## Credits

- The camera and the shading come from [anatomy](https://github.com/wheresryan22/anatomy) by Ryan (MIT). One file is copied to `vendor/anatomy/`, with its license.
- The idea of a city as a portfolio comes from [mermer.city](https://mermer.city).

## License

[MIT](LICENSE) for the code.
