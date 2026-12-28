# Cinnamon · Horse viewer

[Open the comparison](index.html) in a browser with WebGL 2 and gzip decompression support. The page runs offline from a local checkout. It shares the [Noble viewer](../../Noble/Viewer/)'s renderer and studio theme and reads the [Human 13 drawings](../../Concepts/Horses/Human-13/) directly.

## Compare the model and drawings

- **[Side by side](index.html)** opens [Cinnamon 04 · Latest](../Human-13/Iteration-04/Human-13-04.blend) beside the faceted profile. Use the model menu to [remove the tack](index.html#bare).
- **[Rear ¾](index.html#rear)** matches the new rear drawing with a perspective camera, turned head and reversed stance. Earlier versions use their usual pose. **[Symmetric](index.html#symmetric)** shows the mirrored rest stance saved in Blender.
- **[Saddled top](index.html#saddled-top)** and **[Bare top](index.html#top)** show the mirrored stance from above. The region menu offers both views and the saddled profile.
- **[Overlay](index.html#overlay)** places the model over the drawing. Move the opacity slider to check outlines. Use Alt/Option with drag or scroll to adjust the drawing alone.
- **[A / B](index.html#before)** opens the latest 04 beside the previous refinement. Toggle **Concept art** to add the drawing. **Linked** moves both cameras together. When separate, the last model you touched controls the angle and region buttons. You can also [compare 04 with 03](index.html#pair).
- Changing gear or stance in a single view of 04 prepares the other 04 with the same settings. In A / B, each model has independent version and stance controls.
- **[Model](index.html#model)** expands the active 3D view. **Clay** simplifies the materials for inspecting shape.

| Model | Equipped triangles | Bare triangles |
| --- | ---: | ---: |
| [04 · Latest](../Human-13/Iteration-04/Human-13-04.blend) | 10,000 | 4,996 |
| [04 · Refined](index.html#before) | 10,000 | 4,996 |
| [04 · Original](index.html#original) | 10,000 | 4,996 |
| [03](../Human-13/Iteration-03/Human-13-03.blend) | 20,000 | 11,860 |
| [02](../Human-13/Iteration-02/Human-13-02.blend) | 20,000 | 11,480 |
| [01](../Human-13/Human-13.blend) | 20,000 | 11,036 |

Drag to orbit, scroll to zoom, and Shift-drag or right-drag to pan. Double-click to fit. On touchscreens, pinch to zoom and use two fingers to pan. Use the arrow keys on a focused model to rotate, or add Shift to pan. Shortcuts include C for concept art, O for overlay, L for linking, S for swapping models, G for clay and R for reset.

## Inspect details

Use [Saddle only](index.html#tack) to rotate the saddle, blanket, girth and stirrups beside the standalone drawing. This view uses the saddle triangles from the equipped model and is available on 03 and all versions of 04. The [fitted view](index.html#saddle) shows how the saddle sits on the horse.

Compare the latest and previous 04 at the same scale in [Saddle only](index.html#before-tack), [fitted saddle](index.html#before-saddle), [mane](index.html#before-mane), [tail](index.html#before-tail), [rear ¾](index.html#before-rear) or [bare top](index.html#before-top). The latest version reshapes the seat and its rolled edges, the pad, stirrups and straps, the crest, forelock and tail. The anatomy, bridle and reins retain the previous refinement.

For a wider comparison with the original 04, inspect the [mane and neck](index.html#original-neck), [muzzle](index.html#original-muzzle) and [legs](index.html#original-legs). Both model menus include the three versions of 04.

The region menu frames the [head](index.html#head), [muzzle](index.html#muzzle), [eyes and ears](index.html#brow), [mane and neck](index.html#neck), [saddle](index.html#saddle), [all legs](index.html#legs), [hoof](index.html#hoof) and [tail](index.html#tail). Direct head, muzzle and ear links start in the symmetric stance. **Match** returns to the drawing angle for the selected region. **Side** gives a true side view.

Auto uses the faceted artwork for 04 and the earlier drawings for 01–03. Front and back show the bare design. The overhead drawing follows the selected equipment. Saddle only keeps the standalone drawing in view while you orbit. The illustrations vary in scale, perspective and stance, so alignment is approximate. Drag or zoom the drawing to align landmarks. Choose a drawing to pin it, or inspect the [full faceted sheet](index.html#sheet). The fit icon beside that menu restores Auto.

The viewer uses the evaluated corner normals and colours from Blender. In 03 and 04 the packed texture adds coat markings, hair strokes, embossed leather and woven linen. A second UV set carries separate baked contact shadows for the bare and equipped models. All stances share the rest pose bakes. Saddle only uses the equipped bake. The browser approximates studio lighting and highlights. Use a Blender render to inspect the procedural bump and reflections.

## Edit in Blender

In 04 each of the 19 meshes has a live Mirror modifier across Y. Edit the negative Y side at rest. The horse faces −X with Z up and its hooves on Z = 0. The saddle and pad add 2,764 triangles. The bridle and reins add 2,240. The studio is excluded.

The latest 04 opens in Pose Mode on the first frame of **Idle**. Use the bottom Action Editor for the six riding actions. See the [rig guide and game export](../Human-13/Iteration-04/README.md) for the hoof controls, rider sockets and clip timing.

For the drawing comparisons, return to **Idle** at frame 1. Switch to Object Mode, select **Cinnamon • anatomy** and find **Relaxed stance** under **Object Properties → Custom Properties**. Choose the matching camera under **Scene Properties → Camera**. Keep this setting at 0 during animation. The viewer exporter bypasses the armature in its temporary session to capture the reference poses consistently.

| Value | View | Camera |
| ---: | --- | --- |
| 0 | Symmetric rest, saved default | Studio • portrait |
| 1 | Staggered feet and a lifted near rein | Studio • relaxed |
| −1 | Turned head with the reins following the bit and the tail lifted | Studio • rear study |

Use Material Preview for the packed textures and F12 for a render. Studio • face study and Studio • overhead provide detail views. Hide collections 02 and 03 together to see the bare body. Disable both collections for rendering to render without tack. The Image Editor contains **Cinnamon • Profile and details** and **Cinnamon • Rear study**. The Text Editor contains **Human 13 • Model notes**.

## Rebuild

Run from the repository root with Blender 5.3 and Python 3. The exporter reads one revision at a time and defaults to 04. It reuses the Noble exporter's array and occlusion functions without running the character batch. The Cycles bake for 03 and 04 uses a temporary mesh and leaves the Blender file unchanged.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 6 -P Characters/Horses/Viewer/export.py -- 04
python3 Characters/Horses/Viewer/pack.py local-specs/horse-model-viewer-04.html
```

The first command writes `assets/human13-04.js`. Pass `01`, `02` or `03` after `--` to rebuild a specific earlier version. The second command produces one portable HTML file containing all four revisions, all three versions of 04, the six reference images and the renderer. Repack after changing the viewer or its inputs. Keep the standalone copy in `local-specs/`.

`assets/human13-04-refined.js` and `assets/human13-04-original.js` preserve the geometry, poses and baked shadows from `a9ed523` and `0f984a0` respectively. Both read the identical colour atlas from `ridingHorse04.atlas`. If that atlas changes, preserve the previous atlas for the historical snapshots before replacing it.
