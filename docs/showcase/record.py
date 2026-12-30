"""Make the clip at the top of the README again: docs/showcase/city.webp.

    uv run --no-project --with playwright --with pillow python docs/showcase/record.py [address]

A day passes in the city, then a click opens a project. The city is too heavy for a steady live recording,
so the script records slowly, keeps the real time of each picture, and the clip plays 2 times faster.
"""
import io
import sys
import time
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://pasaweez.helix-code-labs.com/"
OUT = Path(__file__).with_name("city.webp")
SPEED, FPS, SIZE = 2, 12, (800, 500)
START = 990  # 16:30, in minutes
CURSOR = """() => { const c = document.createElement('div'); c.id = 'clip-cursor'; c.popover = 'manual';
c.style.cssText = 'position:fixed;inset:auto;left:0;top:0;margin:0;padding:0;border:0;background:none;overflow:visible;pointer-events:none';
c.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2v17l4.6-4.2 3 6.7 3.2-1.4-3-6.6H18z" fill="#111" stroke="#fff" stroke-width="1.5"/></svg>';
document.body.append(c); c.showPopover(); }"""
MOVE = "([x, y]) => { const c = document.getElementById('clip-cursor'); c.style.transform = `translate(${x}px,${y}px)`; c.hidePopover(); c.showPopover(); }"
SET = "(e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1120, "height": 700})
    page.goto(f"{URL}?time=16:30")
    page.wait_for_timeout(4000)
    clock = page.locator("input[type=range]").first
    for minute in (1080, 1200, 360, 720, START):  # load the pictures of every hour first
        clock.evaluate(SET, str(minute))
        page.wait_for_timeout(1200)
    page.evaluate(CURSOR)
    shots, start = [], time.time()

    def record(seconds, step=lambda k: None):
        """Record for this many seconds of the clip. step gets 0 to 1."""
        begin = time.time()
        while (k := (time.time() - begin) / (seconds * SPEED)) < 1:
            step(k)
            now = time.time()
            shots.append((now - start, page.screenshot(type="jpeg", quality=92)))
            time.sleep(max(0, SPEED / FPS - (time.time() - now)))

    def move(a, b):
        return lambda k: page.evaluate(MOVE, [a[i] + (b[i] - a[i]) * k * k * (3 - 2 * k) for i in (0, 1)])

    rest = (640, 610)
    page.evaluate(MOVE, rest)
    record(6, lambda k: clock.evaluate(SET, str(int(START + k * 1440) % 1440 // 5 * 5)))
    clock.evaluate(SET, str(START))
    box = page.locator('a.pin[href="#project/zen-garden-banner"]').bounding_box()
    pin = (box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    record(0.8, move(rest, pin))
    page.mouse.click(*pin)
    page.evaluate(MOVE, pin)
    record(3.2)
    page.keyboard.press("Escape")
    record(0.8, move(pin, rest))
    end = time.time() - start
    browser.close()

times = [t for t, _ in shots] + [end]
frames = [Image.open(io.BytesIO(b)).convert("RGB").resize(SIZE, Image.LANCZOS) for _, b in shots]
frames[0].save(OUT, save_all=True, append_images=frames[1:], loop=0, quality=45, method=4,
               duration=[max(20, round((b - a) / SPEED * 1000)) for a, b in zip(times, times[1:])])
print(OUT.name, len(frames), "frames", round(end / SPEED, 1), "s", OUT.stat().st_size, "bytes")
