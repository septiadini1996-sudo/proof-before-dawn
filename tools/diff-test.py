#!/usr/bin/env python3
"""Pixel diff test: proof vs press sheet for all 24 posters.

Renders both panels with no stamps or HUD, diffs them, dilates the
diff mask so nearby components merge into clusters, then checks that
every cluster sits near a planted fault and most faults own a cluster.
Fault positions come from the game's own data via node.
"""
import http.server
import json
import os
import subprocess
import threading

from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "game")
REPO = os.path.join(os.path.dirname(__file__), "..")
SHELL = os.path.expanduser(
    "~/.cache/ms-playwright/chromium_headless_shell-1255/"
    "chrome-headless-shell-linux64/chrome-headless-shell"
)


def fault_positions():
    script = (
        "import('./game/src/fault-plan.js').then(m=>{"
        "const out=m.allPosters().map(p=>p.faults.map(f=>({x:f.x,y:f.y,kind:f.kind})));"
        "console.log(JSON.stringify(out))})"
    )
    result = subprocess.run(
        ["node", "-e", script], cwd=REPO, capture_output=True, text=True, check=True
    )
    return json.loads(result.stdout.strip().splitlines()[-1])


def clusters(mask, width, height):
    seen = bytearray(width * height)
    found = []
    for start in range(width * height):
        if not mask[start] or seen[start]:
            continue
        stack = [start]
        seen[start] = 1
        points = []
        while stack:
            idx = stack.pop()
            points.append(idx)
            x, y = idx % width, idx // width
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < width and 0 <= ny < height:
                    nidx = ny * width + nx
                    if mask[nidx] and not seen[nidx]:
                        seen[nidx] = 1
                        stack.append(nidx)
        if len(points) >= 24:
            xs = [p % width for p in points]
            ys = [p // width for p in points]
            found.append(
                {
                    "cx": sum(xs) / len(xs),
                    "cy": sum(ys) / len(ys),
                    "size": len(points),
                }
            )
    return found


def dilate(mask, width, height, radius=9):
    out = bytearray(width * height)
    for y in range(height):
        row = y * width
        for x in range(width):
            if mask[row + x]:
                for dy in range(-radius, radius + 1, 3):
                    ny = y + dy
                    if 0 <= ny < height:
                        base = ny * width
                        for dx in range(-radius, radius + 1, 3):
                            nx = x + dx
                            if 0 <= nx < width:
                                out[base + nx] = 1
    return out


def main():
    faults_by_poster = fault_positions()
    handler = lambda *a, **k: http.server.SimpleHTTPRequestHandler(
        *a, directory=ROOT, **k
    )
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    threading.Thread(target=server.serve_forever, daemon=True).start()
    failures = 0
    try:
        for index in range(24):
            series, poster = divmod(index, 4)
            png = f"/tmp/proof-diff-{index}.png"
            url = (
                f"http://127.0.0.1:{port}/index.html"
                f"?shot=diff&series={series}&poster={poster}"
            )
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
            image = Image.open(png).convert("RGB")
            left = image.crop((0, 0, 640, 480))
            right = image.crop((640, 0, 1280, 480))
            lp, rp = left.load(), right.load()
            mask = bytearray(640 * 480)
            for y in range(480):
                for x in range(640):
                    a, b = lp[x, y], rp[x, y]
                    if abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]) > 60:
                        mask[y * 640 + x] = 1
            found = clusters(dilate(mask, 640, 480), 640, 480)
            faults = faults_by_poster[index]
            stray = []
            for cluster in found:
                nearest = min(
                    ((cluster["cx"] - f["x"]) ** 2 + (cluster["cy"] - f["y"]) ** 2) ** 0.5
                    for f in faults
                )
                if nearest > 150:
                    stray.append((round(cluster["cx"]), round(cluster["cy"]), round(nearest)))
            covered = 0
            for fault in faults:
                if any(
                    ((c["cx"] - fault["x"]) ** 2 + (c["cy"] - fault["y"]) ** 2) ** 0.5 < 120
                    for c in found
                ):
                    covered += 1
            status = "OK" if not stray and covered >= 10 else "FAIL"
            if status == "FAIL":
                failures += 1
            print(
                f"poster {series}-{poster}: clusters={len(found)} "
                f"covered={covered}/12 stray={stray} {status}"
            )
    finally:
        server.shutdown()
    if failures:
        print(f"DIFF TEST FAIL {failures}/24")
        raise SystemExit(1)
    print("DIFF TEST PASS 24/24")


if __name__ == "__main__":
    main()
