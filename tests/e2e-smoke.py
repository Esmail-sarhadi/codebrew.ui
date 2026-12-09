"""Browser smoke test for the codebrew.ui gallery.

Runs against a served build (default http://127.0.0.1:4321):
    npm run build && npm --workspace apps/gallery run preview
    python tests/e2e-smoke.py [base-url]

Requires: pip install playwright && playwright install chromium
Checks the things a static test cannot: the live preview actually plays, the code tabs and
Copy work, search and filters work, and the live preview matches the reel video frame.
"""
import io
import json
import pathlib
import subprocess
import sys
import urllib.request

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4321"
ROOT = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((ROOT / "data" / "projects.json").read_text(encoding="utf-8"))
failures = []
total = 0


def check(name, ok, detail=""):
    global total
    total += 1
    if not ok:
        failures.append(f"{name}{' — ' + detail if detail else ''}")
    print(f"{'PASS' if ok else 'FAIL'}  {name}{' — ' + detail if detail else ''}")


def video_frame(slug, t, w=720, h=1280):
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", str(ROOT / "public" / "videos" / f"{slug}.mp4"),
         "-frames:v", "1", "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(out[-w * h * 3:], np.uint8).reshape(h, w, 3).astype(int)


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1400, "height": 1000})
    bad, errors = [], []
    page.on("response", lambda r: bad.append((r.status, r.url.replace(BASE, ""))) if r.status >= 400 else None)
    page.on("pageerror", lambda e: errors.append(str(e)[:120]))

    # --- homepage -------------------------------------------------------------------
    page.goto(f"{BASE}/")
    page.wait_for_selector(".project-card", timeout=30000)
    cards = page.eval_on_selector_all(".project-card", "e => e.length")
    check("homepage lists every project", cards >= 22, f"{cards} cards")
    page.fill("#q", "login")
    page.wait_for_timeout(300)
    hits = page.eval_on_selector_all(".grid__item:not([hidden])", "e => e.length")
    check("search narrows the grid", 0 < hits < 22, f"{hits} hits for 'login'")
    page.fill("#q", "")
    page.select_option("#cat", "Dashboard")
    page.wait_for_timeout(300)
    hits = page.eval_on_selector_all(".grid__item:not([hidden])", "e => e.length")
    check("category filter narrows the grid", 0 < hits < 22, f"{hits} hits for Dashboard")
    page.select_option("#cat", "")

    # --- category page --------------------------------------------------------------
    page.goto(f"{BASE}/categories/authentication-ui/")
    page.wait_for_selector(".project-card")
    check("category page lists its projects", page.eval_on_selector_all(".project-card", "e => e.length") >= 3)

    # --- project page ---------------------------------------------------------------
    slug = "lamp-login"
    page.goto(f"{BASE}/projects/{slug}/")
    page.wait_for_selector(".preview__stage iframe", timeout=30000)
    check("project page has no intro-video section", page.eval_on_selector_all(".project__video", "e => e.length") == 0)
    check("project page has no related-projects section", page.eval_on_selector_all(".related", "e => e.length") == 0)
    check("project page shows the screenshot", page.eval_on_selector_all(".shot img", "e => e.length") == 1)
    tabs = page.eval_on_selector_all(".code__tab", "e => e.map(t => t.dataset.tab)")
    check("code tabs are HTML, CSS and JS", tabs == ["html", "css", "js"], str(tabs))
    page.click('[data-tab="css"]')
    page.wait_for_timeout(250)
    check("switching tab shows that panel", page.eval_on_selector("#panel-css", "e => !e.hidden"))
    page.click("[data-copy]")
    page.wait_for_timeout(400)
    check("copy button reports success", "Copied" in page.inner_text("[data-copy]"))

    # --- live preview ---------------------------------------------------------------
    page.wait_for_function(
        "() => { const f = document.querySelector('.preview__stage iframe');"
        " return !!(f && f.contentWindow && f.contentWindow.__timelines && f.contentWindow.__timelines.main"
        " && f.contentDocument.querySelector('#ob-tile')); }", timeout=30000)
    state = page.evaluate("""() => {
      const f = document.querySelector('.preview__stage iframe');
      const d = f.contentDocument, w = f.contentWindow;
      return { viewport: [w.innerWidth, w.innerHeight], outro: !!w.__timelines.outro,
               audioMuted: [...d.querySelectorAll('audio')].every(a => a.muted) };
    }""")
    check("preview canvas is the full 1080x1920", state["viewport"] == [1080, 1920], str(state["viewport"]))
    check("logo end card scene is mounted", state["outro"])
    check("audio starts muted", state["audioMuted"])

    page.wait_for_function(
        "() => { const f = document.querySelector('.preview__stage iframe');"
        " return f.contentWindow.__timelines.main.time() > 0.5; }", timeout=20000)
    check("live preview is playing", True)

    # the live preview must be the same picture as the reel video
    page.evaluate("() => { const s = document.querySelector('.preview__stage'); s.style.maxWidth = 'none'; s.style.width = '720px'; }")
    page.wait_for_timeout(300)
    worst = 0.0
    for t in (2.0, 9.6, 13.6):
        page.evaluate("t => { const b = document.querySelector('[data-act=\"seek\"]'); b.value = String(Math.round(t / 15 * 1000)); b.dispatchEvent(new Event('input')); }", t)
        page.wait_for_timeout(350)
        shot = page.locator(".preview__stage").screenshot()
        live = np.array(Image.open(io.BytesIO(shot)).convert("RGB").resize((720, 1280), Image.LANCZOS)).astype(int)
        diff = float(np.abs(live - video_frame(slug, t)).mean())
        worst = max(worst, diff)
    check("live preview matches the reel video", worst <= 8.0, f"worst mean diff {worst:.2f}/255")

    # --- stories page ---------------------------------------------------------------
    page.goto(f"{BASE}/stories/")
    page.wait_for_selector(".grid li")
    check("stories page lists 50 designs", page.eval_on_selector_all(".grid img", "e => e.length") == 50)

    check("no 4xx/5xx responses", not bad, str(bad[:4]))
    check("no console errors", not errors, str(errors[:2]))
    browser.close()

print(f"\n{total - len(failures)}/{total} checks passed")
if failures:
    print("\nFAILURES:\n- " + "\n- ".join(failures))
    sys.exit(1)
