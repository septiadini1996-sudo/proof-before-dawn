#!/usr/bin/env python3
"""Render the four jury screenshots from the real game code."""
import http.server
import os
import subprocess
import threading

ROOT = os.path.join(os.path.dirname(__file__), "..", "game")
OUT = os.path.join(os.path.dirname(__file__), "..", "screenshots")
SHELL = os.path.expanduser(
    "~/.cache/ms-playwright/chromium_headless_shell-1255/"
    "chrome-headless-shell-linux64/chrome-headless-shell"
)
SHOTS = [
    ("cover", "1-cover-night-fair.jpg"),
    ("hard", "2-hunt-hard-observatory.jpg"),
    ("rack", "3-plate-rack-menu.jpg"),
    ("ledger", "4-ledger-shift-report.jpg"),
]


def main():
    os.makedirs(OUT, exist_ok=True)
    handler = lambda *a, **k: http.server.SimpleHTTPRequestHandler(
        *a, directory=ROOT, **k
    )
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        for shot, name in SHOTS:
            png = os.path.join(OUT, name.replace(".jpg", ".png"))
            url = f"http://127.0.0.1:{port}/index.html?shot={shot}"
            subprocess.run(
                [
                    SHELL,
                    "--no-sandbox",
                    "--disable-gpu",
                    "--hide-scrollbars",
                    "--window-size=1280,800",
                    "--virtual-time-budget=4000",
                    f"--screenshot={png}",
                    url,
                ],
                check=True,
                capture_output=True,
                timeout=60,
            )
            from PIL import Image

            image = Image.open(png).convert("RGB")
            if image.size != (1280, 800):
                image = image.resize((1280, 800))
            jpg = os.path.join(OUT, name)
            quality = 88
            image.save(jpg, quality=quality)
            while os.path.getsize(jpg) > 250000 and quality > 40:
                quality -= 8
                image.save(jpg, quality=quality)
            os.remove(png)
            print(name, os.path.getsize(jpg))
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
