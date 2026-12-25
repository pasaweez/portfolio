# portfolio

My portfolio is a small city. Each building with a label is something I made. The tall one is my office: click it and it opens into a room.

![The city at New Year, Chinese New Year, Songkran and Halloween](docs/festivals.webp)

- **Light follows your clock.** Morning, day, evening and night, each with its own shadows.
- **The city dresses up.** Six festivals: New Year, Chinese New Year, Songkran, Halloween, Loy Krathong and Christmas.
- **It moves.** Cars, boats and trains pass behind trees and buildings.
- **No 3D engine and no framework.** Code draws every wall, tree and train as SVG. The page is one HTML file.

![Morning, day, evening, and a Christmas night](docs/times.webp)

## Build

You need `node`, [`uv`](https://docs.astral.sh/uv/), `zsh`, `rsync`, and a headless Chrome:

```sh
npx playwright install chromium-headless-shell
zsh build.sh          # writes the site to dist/, about 1 minute
FAST=1 zsh build.sh   # only the plain city, about 10 seconds
```

Then open `dist/index.html`. Add `?theme=` (`ny`, `cny`, `sk`, `hw`, `loy`, `xmas`, `plain`) and `?time=` (`am`, `day`, `pm`, `night`) to pick a look.

I build on macOS. I did not test other systems.

## How it works

1. `build.sh` joins the files in `src/` into one script and runs it. The order matters: each file uses names from the files before it.
2. Each thing in the city has a 3D box. `settle()` in `src/lib.js` sorts the boxes from back to front, and reports a clash when two boxes overlap.
3. Chrome turns the big SVG into a picture. `pictures.py` cuts it into tiles and makes the night version.
4. The page loads one small picture first. Sharp tiles load only for the part on the screen.

| File | What it draws |
|---|---|
| `src/hero.js` | The office tower and the project buildings |
| `src/town.js`, `src/ring.js` | Streets, houses, parks, and the outer city |
| `src/lanes.js` | Cars and boats, and what stands in front of them |
| `src/ground.js` | Roads, river, and shadows for each time of day |
| `src/fest*.js`, `src/xmas.js` | Festivals |
| `src/room.js` | The office |
| `src/page.js` | The page: camera, menu, and text |

Chinese New Year and Loy Krathong follow the moon. Their days are a list, `MOON` in `src/page.js`, and need a new line each year.

## Test

`zsh test.sh` runs browser tests on `dist/`: links, drag, zoom, speed, the menu, and four phone sizes. It needs the `ego-browser` CLI, which I use on my computer.

## Deploy

The site is static files on Cloudflare Workers: `npx wrangler deploy` sends `dist/`.

## Credits

- The camera and the shading come from [anatomy](https://github.com/wheresryan22/anatomy) by Ryan (MIT). One file is copied to `vendor/anatomy/`, with its license.
- The idea of a city as a portfolio comes from [mermer.city](https://mermer.city).

## License

[MIT](LICENSE) for the code.
