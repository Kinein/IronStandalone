# Cinnamon · Horse viewer

[Open the comparison](index.html) in a browser with WebGL 2 and gzip decompression support. The page runs from a local checkout. It shares the [Noble viewer](../../Noble/Viewer/)'s renderer and studio theme and reads the [Human 13 drawings](../../Concepts/Horses/Human-13/) directly.

- **Side by side** opens [Cinnamon 03](../Human-13/Iteration-03/Human-13-03.blend) in the relaxed pose beside the drawing. Use the model menu to [remove the tack](index.html#bare).
- Open **[Saddled top](index.html#saddled-top)** or **[Bare top](index.html#top)** for an overhead comparison in the mirrored stance. The region menu offers both views and the saddled profile. The angle buttons alone keep the current equipment and stance.
- **[Symmetric](index.html#symmetric)** shows the mirrored rest stance saved in Blender. Switch between **Relaxed** and **Symmetric** beside the model name in either pane. The camera stays in place. The [original horse](../Human-13/Human-13.blend) has a single fixed pose.
- **[Overlay](index.html#overlay)** places the model over the drawing. Move the opacity slider to check outlines. Use Alt/Option with drag or scroll to adjust the drawing alone.
- **[A / B](index.html#pair)** compares 03 with [02](../Human-13/Iteration-02/Human-13-02.blend). All three versions have 20,000 triangles with tack. The bare horse has 11,860 triangles in 03, 11,480 in 02 and 11,036 in 01. Each pane has its own version and stance controls. Toggle **Concept art** to add the drawing. **Linked** moves both cameras together. When separate, the last model you touched controls the angle and region buttons.
- **[Model](index.html#model)** expands the active 3D view. **Clay** simplifies the materials for inspecting shape.

Drag to orbit, scroll to zoom, and Shift-drag or right-drag to pan. Double-click to fit. On touchscreens, pinch to zoom and use two fingers to pan. Use the arrow keys on a focused model to rotate, or add Shift to pan. Shortcuts include C for concept art, O for overlay, L for linking, S for swapping models, G for clay and R for reset.

## Comparing details

Use the region menu for the [head](index.html#head), [muzzle](index.html#muzzle), [eyes and ears](index.html#brow), [mane and neck](index.html#neck), [saddle](index.html#saddle), [hoof](index.html#hoof) or [tail](index.html#tail). The direct head, muzzle and ear links start in the symmetric stance, which keeps the two reins separated in the portrait. Changing regions in the viewer keeps your chosen stance. Auto chooses the nearest available drawing. Front and back references show the bare horse. The overhead drawing follows the selected equipment. The painted views vary in scale and stance, so the alignment is approximate. **Match** returns to the drawing angle for the selected region. **Side** gives a true side view.

Drag or zoom the drawing to align landmarks. Choose a drawing in its menu to pin it, or inspect a full sheet. The fit icon beside that menu restores Auto.

The viewer uses the evaluated mesh normals and corner colours from Blender. In 03 the packed texture adds coat markings, hair strokes, embossed leather and woven linen. A second UV set in the viewer carries separate baked shadows for the bare and equipped models. Both stances share the rest pose shadows. The browser approximates studio lighting and highlights. Use a Blender render to inspect the procedural bump and reflections.

## Editing in Blender

Each mesh in 02 and 03 has a live Mirror modifier on Y. Edit the negative Y side with **Relaxed stance** set to zero. The control is on **Cinnamon • anatomy** under **Object Properties → Custom Properties**. Set it to one for staggered feet and use the **Studio • relaxed** camera to match the drawing. The pose moves the legs and hooves after mirroring. In 03 it also lifts the far rein while both ends stay attached. The file has no armature.

Revision 03 opens in **Material Preview** with the packed artwork visible. Use **F12** for the portrait or select **Studio • face study** or **Studio • overhead** under **Scene Properties → Camera**. Solid mode shows the base colours. The saddle and bridle are in separate collections.

## Rebuild

Run from the repository root with Blender 5.3 and Python 3. The exporter reads revision 03 by default and writes `assets/human13-03.js`. Use `-- 01` or `-- 02` in place of `-- 03` to rebuild one earlier revision. It reuses the Noble exporter's array and occlusion functions without running the character batch. The Cycles bake for 03 uses a temporary mesh and leaves the Blender file unchanged.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 6 -P Characters/Horses/Viewer/export.py -- 03
python3 Characters/Horses/Viewer/pack.py local-specs/horse-model-viewer-03.html
```

The second command produces a portable, offline HTML file containing all three revisions, the four reference images and the renderer. Repack after changing the viewer or its inputs. Keep the standalone copy in `local-specs/`.
