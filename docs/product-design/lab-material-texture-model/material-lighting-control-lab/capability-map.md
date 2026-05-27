# Capability Map

## Light Workspace

Beginner-facing:

- Add light
- Select light
- Move light using scene helper
- Show or hide helpers
- Choose light type: Rect, Point, Spot, Directional
- Adjust intensity
- Adjust size/softness
- Adjust color/warmth
- Toggle shadow casting

Advanced/developer-facing:

- Position X/Y/Z
- Rotation/target
- Distance/decay where applicable
- Shadow map size
- Shadow bias
- Helper visibility
- Three.js mapping for each light type

## Material Workspace

Beginner-facing:

- Choose material family: Standard, Physical, Toon, Clay/Debug
- Adjust base color
- Adjust roughness
- Adjust metalness
- Adjust clearcoat/gloss feel
- Adjust transparency/opacity where applicable

Advanced/developer-facing:

- MeshStandardMaterial / MeshPhysicalMaterial mapping
- clearcoat, sheen, transmission, ior, thickness
- normal scale
- emissive color/intensity
- wireframe/debug material

## Texture Workspace

Beginner-facing:

- Toggle albedo/base color map
- Toggle normal map
- Toggle roughness map
- Toggle AO map
- Toggle metalness map
- Show UV grid
- Adjust texture strength where meaningful

Advanced/developer-facing:

- Map channel mapping
- texture repeat/offset/rotation
- color space notes
- UV availability/readiness
- texture dimensions and asset health

## World Workspace

Beginner-facing:

- Change background: studio, solid, gradient, HDR-like environment
- Change environment intensity
- Toggle ground plane
- Adjust ground/shadow opacity
- Reset camera view

Advanced/developer-facing:

- scene.environment and scene.background mapping
- tone mapping and exposure
- camera FOV
- renderer output color space
- performance/readiness indicators

## Cross-Workspace Capabilities

- Tooltip explanations beside each parameter label.
- Current selection summary visible on canvas.
- Developer mapping block, collapsed or visually secondary by default.
- Capture/export current view.
- Copy current parameter JSON for developers.
- Reset workspace or full scene.
