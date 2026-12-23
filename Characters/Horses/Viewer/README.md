# Cinnamon · Horse viewer

[Open the comparison](index.html) in a browser with WebGL 2 and gzip decompression support. The page runs from a local checkout. It shares the [Noble viewer](../../Noble/Viewer/)'s renderer and studio theme and reads the [Human 13 drawings](../../Concepts/Horses/Human-13/) directly.

- **Side by side** opens the equipped [Blender horse](../Human-13/Human-13.blend) beside the concept. Use the model menu to [remove the tack](index.html#bare).
- **[Overlay](index.html#overlay)** places the model over the drawing. Move the opacity slider to check outlines. Use Alt/Option with drag or scroll to adjust the drawing alone.
- **[A / B](index.html#pair)** compares the equipped horse (20,000 triangles) and the bare horse (11,036 triangles). They are two views of the same model. Choose either state in each pane. Toggle **Concept art** to add the drawing. **Linked** moves both cameras together. When separate, the last model you touched controls the angle and region buttons.
- **[Model](index.html#model)** expands the active 3D view. **Clay** simplifies the materials for inspecting shape.

Drag to orbit, scroll to zoom, and Shift-drag or right-drag to pan. Double-click to fit. On touchscreens, pinch to zoom and use two fingers to pan. Use the arrow keys on a focused model to rotate, or add Shift to pan. Shortcuts include C for concept art, O for overlay, L for linking, S for swapping models, G for clay and R for reset.

## Comparing details

Use the region menu for the [head](index.html#head), [saddle](index.html#saddle), [hoof](index.html#hoof) or [tail](index.html#tail). Auto chooses the nearest available drawing. Front, back and overhead references show the bare horse. The painted views vary in scale and stance, so the alignment is approximate. **Match** returns to the slight angle of the equipped concept. **Side** gives a true side view.

Drag or zoom the drawing to align landmarks. Choose a drawing in its menu to pin it, or inspect either full sheet. The fit icon beside that menu restores Auto. The WebGL view uses the evaluated corner normals, painted colours and separate baked contact shadows for each equipment state. Procedural fabric and leather grain and studio lighting remain in Blender.

## Rebuild

Run from the repository root with Blender 5.3 and Python 3. The exporter only reads the horse and writes `assets/human13.js`. It reuses the Noble exporter's array and occlusion functions without running the character batch.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 6 -P Characters/Horses/Viewer/export.py
python3 Characters/Horses/Viewer/pack.py local-specs/horse-model-viewer.html
```

The second command produces a portable, offline HTML file containing both views, all three reference images and the renderer. Repack after changing the viewer or its inputs. Keep the standalone copy in `local-specs/`.
