#!/usr/bin/env python3
"""Render the OG images (1200x630 JPG) from tools/og.html. Needs Playwright + Chrome.
Serve the repo root first:  python3 -m http.server 8765
Then:                       python3 tools/og.py"""
import asyncio, io, pathlib
from playwright.async_api import async_playwright
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "og"
PAGES = ["home", "menu", "story", "visit", "order"]

async def main():
    OUT.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=1)
        for v in PAGES:
            await pg.goto(f"http://localhost:8765/tools/og.html?v={v}")
            await pg.wait_for_timeout(900)
            png = await pg.screenshot()
            im = Image.open(io.BytesIO(png)).convert("RGB")
            q = 88
            while True:
                buf = io.BytesIO(); im.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
                if buf.tell() < 280_000 or q < 60: break
                q -= 4
            (OUT / f"og-{v}.jpg").write_bytes(buf.getvalue())
            print(v, buf.tell() // 1024, "KB q", q)
        await b.close()

asyncio.run(main())
