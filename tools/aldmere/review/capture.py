"""Rebuild any missing review frames from the published game, outside the working copy."""
import argparse
import hashlib
import json
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

SOURCE = Path(__file__).resolve().parent
REPO = SOURCE.parents[2]
PRIVATE = REPO / "local-specs" / "greenhollow-revision"
EDITION = json.loads((SOURCE / "cameras.json").read_text())
FRAMES = EDITION["frames"]
GAME = PRIVATE / "published.html"
HUD_OFF = "body>*:not(#c){opacity:0!important;transition:none!important}"
RECORD = """() => {
    const g=game, c=g.camRig;
    return {
      location:document.querySelector('#fieldTravel button[aria-current]')?.textContent,
      view:g.walkPreview?.id || null, hand:g.profile.id, position:g.player.pos.toArray(),
      pose:[c.yaw,c.pitch,c.dist], distance:c.colD, eye:g.camera.position.toArray(),
      fov:g.camera.fov, ground:g.player.pos.y, alive:!g.player.dead, combat:g.player.inCombat,
      gl:g.renderer.getContext().getContextAttributes().antialias,
      zone:document.querySelector('#zoneText')?.innerText
    };
}"""


def verify_game():
    """Build the private copy from Git, never from the developer's working index.html."""
    PRIVATE.mkdir(exist_ok=True, parents=True)
    if not GAME.exists():
        source = subprocess.check_output(
            ["git", "show", EDITION["build"] + ":index.html"], cwd=REPO
        )
        if hashlib.sha256(source).hexdigest() != EDITION["digest"]:
            raise ValueError("The game in Git does not match the review edition.")
        with GAME.open("xb") as out:
            out.write(source)
    if hashlib.sha256(GAME.read_bytes()).hexdigest() != EDITION["digest"]:
        raise ValueError(f"The archived game changed. Check {GAME} before taking new pictures.")


def paths(folder, key):
    return [folder / (key + suffix) for suffix in (".jpg", "-clear.jpg", ".json")]


def missing(folder, key):
    files = paths(folder, key)
    if not any(f.exists() for f in files):
        return True
    if not all(f.is_file() and f.stat().st_size for f in files):
        raise ValueError(f"Incomplete {key} set. Choose a new output folder to preserve existing marks.")
    record = json.loads(files[-1].read_text())
    if record["scene"] != key or record["game"] != EDITION["digest"]:
        raise ValueError(f"{key} belongs to a different review.")
    return False


def enter(page):
    # This temporary browser profile and the review studio use the same character and entry points.
    page.add_init_script(script=(SOURCE / "core.js").read_text() + """
        localStorage.setItem('aldmere.family.v1', JSON.stringify(ReviewCore.reviewFamily()));
    """)
    page.context.set_offline(True)
    page.goto(GAME.as_uri() + "#wagon", wait_until="domcontentloaded")
    page.locator("dialog[open] .chapterSelection button").filter(has_text="Laurel").click()
    page.wait_for_function("() => window.game?.entered && !game.atHome && !game.switcher.flight")
    page.mouse.move(1518, 777)
    page.wait_for_timeout(3300)


def capture(page, folder, key, chrome, errors):
    request = FRAMES[key]
    page.evaluate("request => ReviewCore.enterView(window,request)", request)
    # Let terrain, camera collision and foliage settle before recording the pose.
    page.wait_for_timeout(1850 if "stop" in request else 3450)
    if "stop" not in request:
        page.wait_for_function("""() => {
            const el=document.getElementById('zoneText');
            return Number(getComputedStyle(el).opacity) === 0 && !el.classList.contains('on');
        }""")
    actual = page.evaluate(RECORD)
    if errors or not actual["alive"] or ("stop" in request and not actual["view"]):
        raise RuntimeError(f"Failed to reach {key}. {errors[:2] or actual}")
    record = dict(scene=key, game=EDITION["digest"], chrome=chrome, request=request, actual=actual)
    with TemporaryDirectory(dir=folder) as staging:
        images = paths(Path(staging), key)
        page.screenshot(path=images[0], quality=94)
        page.screenshot(path=images[1], quality=94, style=HUD_OFF)
        images[2].write_text(json.dumps(record, indent=2) + "\n")
        for source, dest in zip(images, paths(folder, key)):
            # Never replace a frame that already has someone's notes.
            os.link(source, dest)
    print(key, actual["position"], flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("keys", nargs="*", help="Frame names from cameras.json, all by default")
    parser.add_argument("--output", type=Path, default=PRIVATE / "cameras")
    parser.add_argument("--channel", default="chrome", help="Use 'chromium' for Playwright Chromium")
    args = parser.parse_args()
    unknown = set(args.keys).difference(FRAMES)
    if unknown:
        parser.error("Unknown frames: " + ", ".join(sorted(unknown)))
    verify_game()
    args.output.mkdir(exist_ok=True, parents=True)
    todo = [k for k in FRAMES if (not args.keys or k in args.keys) and missing(args.output, k)]
    if not todo:
        print("All requested views already exist.")
        return
    # Walk the outdoor map before using travel buttons, which switch the game into showcase mode.
    order = {"spawn": 0, "pose": 1, "travel": 2, "stop": 3}
    todo.sort(key=lambda k: order[next(iter(FRAMES[k]))])
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel, headless=True, args=[
            "--disable-background-networking", "--disable-sync", "--enable-unsafe-swiftshader",
            "--ignore-gpu-blocklist", "--disk-cache-size=8000000",
        ])
        page = browser.new_page(viewport={"width": 1672, "height": 941}, device_scale_factor=1)
        page.set_default_timeout(140000)
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        enter(page)
        for key in todo:
            capture(page, args.output, key, browser.version, errors)
        browser.close()


if __name__ == "__main__":
    main()
