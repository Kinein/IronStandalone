# Aldmere art review

The private review pairs archived ImageGen concepts and model studies with frames captured from Aldmere. Each comment belongs to one scene, one source image or panel, and one set of image coordinates. The public game and campaign saves stay separate.

## Open the review

With the captures already on this Mac, run `node tools/aldmere/review/server.cjs` from the repository root. Open [Hollowbrook Pens](http://127.0.0.1:48642/#pens), [Washer’s Bridge](http://127.0.0.1:48642/#bridge) or [Brackenford](http://127.0.0.1:48642/#brackenford). On macOS the `--open` option also opens the browser.

- **Greenhollow** covers 22 views along the western starting route. **Travel bar** pairs all ten original gameplay mock-ups with the real buttons in order. **Landmarks** covers ten more comparisons.
- Use the menu beside **AI concept** to browse earlier compositions, design sheets and supporting art. The information button beside the scene title has the original image, archived prompt or brief, scene source and camera. Where a design moved, the notes explain the new location. For example, the original Brackenford skyline can also be reviewed at Wing Hill in Gullcrag.
- Use **Pair** or drag the divider in **Wipe**. Toggle **HUD** to compare the same camera with the interface hidden. The two stills are separate frames, so moving details can differ.
- Pin, circle, point or draw on either image. Choose **Keep**, **Change** or **Note** and select **Add note**. Drag a number to move its mark. Select a number to edit or delete it. **Notes** returns to the exact panel or photo. Press **?** for shortcuts.
- **Play here** opens the published game at the scene’s starting camera with a separate review character. Walk with WASD. **Capture view** or **P** saves the current game canvas without interface overlays and returns to the comparison. Select the new photo and use **Play here** to return to that position. Moving objects and combat can change.

## Local files

The service binds only to 127.0.0.1. Its only writable data is under the ignored `local-specs/greenhollow-revision/` folder.

- `feedback.json` appears after the first save. It includes text, tone, geometry, source paths, panel bounds and camera poses. The previous revision stays in `feedback.json.previous`. A second tab merges independent marks. Conflicting edits to one comment can be exported before reloading.
- `takes/` contains extra photos and camera records. The 80-photo limit protects disk space. The JSON export references these files by name. Keep them with the review.
- `node tools/aldmere/review/album.cjs` creates `Aldmere-Review.html` in the private folder. Keep the relative image paths intact. This file-only copy stores notes in the current browser and omits the playable game and personal photos. Use **Share notes → Download JSON** and import that file in the running review. **Print with marks** produces a visual record.

## Recreate the stills

Node 22 or later runs the review without package installation. Capturing new stills also requires Git, Python 3.9 or later, Playwright for Python and Chrome with WebGL 2. Run the following from the repository root.

```sh
python3 tools/aldmere/review/capture.py
node tools/aldmere/review/album.cjs
node tools/aldmere/review/server.cjs
```

The capture script reads the exact `index.html` from the Git commit in `cameras.json`, verifies its SHA-256 and runs it offline with an isolated browser profile. The reviewed game is from commit `4d3742c`. The 42 cameras include the untouched wagon spawn, the ten travel buttons, a Silkwood trip and placed views. The script skips complete sets and refuses to replace existing frames. For another pass, use a new folder such as `python3 tools/aldmere/review/capture.py --output local-specs/greenhollow-revision/check descent water 01-brackenford`.

The original gameplay and Winged Post frames are in `screenshots/aldmere-gameplay/` and `screenshots/aldmere/`. Environment references are in `tools/fieldwalks/concepts/` and `tools/aldmere/concepts/`. This Mac also has the private Greenhollow sheets under `local-specs/greenhollow-brook/concepts/`, the oak study in `local-specs/greenhollow-canopy/` and the archived prompt files. On another checkout only available references and complete image pairs appear. The full local edition has 54 reference files and 84 game stills. Keep the original edition together when returning to marked images.

## Check the review

```sh
node --test tests/aldmere-review.test.cjs
ALDMERE_REVIEW_CHECK=1 node --test tests/aldmere-review.test.cjs
```

The second command also checks the loopback service, photo upload, saved revisions and restart recovery. It requires the local game and captures. It always uses a disposable notes directory. For hands-on tests, run `ALDMERE_REVIEW_PORT=48365 node tools/aldmere/review/server.cjs --test` to create a separate temporary review.
