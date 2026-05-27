# Material Texture Model Demo

Route: `/lab/material-texture-model`

This demo is a product-model viewer and teaching prototype. It uses a milk
carton OBJ model with a local PBR texture set to show how model geometry, UVs,
texture maps, materials, light, background, camera, and exposure combine into a
final Three.js render.

## Product Goal

The page is designed to answer two questions:

- Can this viewer support a real product model workflow on the web?
- Can it teach the relationship between model data, material response, texture
  maps, lighting, and final presentation?

It is not only a material switcher. It is a compact showcase for product-viewer
features while also acting as a consolidated learning lab for Three.js look
development tools that are usually spread across separate examples.

## Current Capabilities

- Orbit, pan, and zoom camera controls.
- Reset camera action.
- Auto-rotate toggle.
- PBR product model rendering.
- Material response switching:
  - Imported PBR
  - Standard
  - Clearcoat
  - Translucent
  - Toon
  - Normal debug
  - Matcap
- Texture channel switching:
  - No map
  - Checker
  - Stripes
  - Procedural milk label
  - Flake normal
  - Imported PBR maps
- Reusable global LookDev panel for background, environment, exposure, key
  light, fill light, rim light, visible helpers, camera reset, and capture.
- LookDev presets for product rendering, neutral studio inspection, texture QA,
  white-model viewing, and rim-light studies.
- Asset QA panel with format, UV, normals, texture count, mesh count, vertices,
  triangles, and load time.
- Web-ready status based on simple asset checks.
- Reference sphere, cube, and swatch for clearer material comparison.
- Product hotspots with camera focus actions.
- Canvas capture as a PNG.
- Responsive mobile drawer controls.

## UI Structure

### Top Bar

Shows the demo category, viewer name, interaction hint, and a Look Dev button
that opens the reusable scene-tuning panel.

### Center Viewport

The primary model view. It contains:

- Product model.
- Reference material objects.
- Visible light markers.
- Hotspot markers.
- Orbit camera interaction.

### Left Panel: Asset And Material

The left panel explains the asset and model-side behavior:

- Capability tags.
- Material response presets.
- Current material and texture state.
- Asset QA.
- Hotspot navigation.

### Right Panel: Surface

The right panel focuses on model-surface inputs:

- Surface texture channels.
- Auto-rotate.
- Camera reset.
- Capture.
- Look Dev panel open action.

### Global LookDev Panel

The floating LookDev panel is meant to be reused by future model demos. It owns
scene-level rendering controls:

- Environment mode.
- Background preset.
- Tone-mapping exposure.
- Key, fill, and rim intensity.
- Per-light visibility.
- Visible light helpers.
- Product, studio, texture QA, white-model, and rim-light presets.
- Camera reset and capture shortcuts.

The panel is deliberately separate from material and texture controls because
lighting/background tuning is needed by every future model-oriented demo, while
surface controls are specific to this material-texture lab.

## Asset Notes

Current model assets live in:

```text
public/models/milk-carton-pbr/
```

The demo intentionally ignores the original `.mtl` file because it contains
absolute Windows texture paths. The viewer loads the OBJ directly and maps the
PBR textures manually through Three.js materials.

## Engineering Notes

- Rendering uses raw Three.js, not React Three Fiber.
- `OBJLoader` loads the model.
- `TextureLoader` loads and caches PBR maps.
- `src/webgl/lookdev/LookDevRig.ts` owns reusable Three.js scene tuning.
- `src/webgl/lookdev/LookDevPanel.tsx` provides the reusable React control UI.
- `src/webgl/lookdev/lookDevPresets.ts` stores shared presets and state types.
- Texture instances are cached and released only when the scene stops to reduce
  flicker during material changes.
- `preserveDrawingBuffer` is enabled only for this demo so capture can export the
  current canvas.
- Asset metrics are calculated in `src/material-lab/assetMetrics.ts` and covered
  by Vitest.

## Future Extensions

These features are intentionally left for later so this page stays focused:

- User-uploaded model URL or local file input.
- Multiple model comparison.
- Config-driven SKU/model metadata.
- Hotspot editing mode.
- Thumbnail generation service.
- Batch asset QA report.
- AR placement or model-viewer style embed mode.

If those become part of the product story, split the work into separate demos:

- Product Viewer
- Material Inspector
- Asset QA
