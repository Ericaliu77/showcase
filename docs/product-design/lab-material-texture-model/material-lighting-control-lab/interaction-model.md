# Interaction Model

## Page Structure

- Main canvas is always visible and dominant.
- Top navigation switches the right-side workspace panel:
  - Light
  - Material
  - Texture
  - World
- The right panel contains deep controls for the active workspace.
- Scene helpers appear only when useful for the current workspace.

## Selection Rules

- Selecting a light in the scene highlights the matching control group.
- Selecting a light in the panel highlights the visible scene helper.
- Selecting a material or texture mode updates the model immediately.
- World changes update background, environment lighting, and stage state.

## Tooltip Rules

- Every non-obvious parameter label has a `?` help affordance.
- Tooltip content starts with visual impact in plain language.
- Developer mapping is optional and short.
- Tooltip must work on hover and keyboard focus.
- Keep one visible summary for the selected object so the page does not depend
  entirely on hidden help.

## Camera Rules

- Orbit, pan, zoom, focus, and reset are always available.
- Camera tools stay near the canvas, not buried in a control panel.
- Focus target should update when selecting a model region or light helper.

## Light Helper Rules

- Light helpers should be visible when the Light workspace is active.
- Helpers should support selecting and moving lights.
- Helper colors map to semantic roles:
  - orange: selected or key light
  - cyan: secondary/fill/helper state
  - green/lime: enabled/ready state
- Shadow ground visualization should be visible when shadow controls are active.

## Panel Rules

- Controls are grouped by intent, not raw Three.js property order.
- Beginner-facing controls appear first.
- Advanced/developer details are visually secondary.
- Sliders show current value.
- Inputs are available for precise values where needed.
- Toggle, select, slider, swatch, and segmented controls should use Base UI
  primitives when implementation begins.
