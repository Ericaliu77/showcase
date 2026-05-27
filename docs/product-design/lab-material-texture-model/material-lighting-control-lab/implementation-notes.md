# Implementation Notes

## Architecture Direction

- Keep React responsible for UI, state, content, and panel composition.
- Keep Three.js responsible for rendering, light helpers, shadows, materials,
  textures, environment, camera controls, and disposal.
- Do not introduce React Three Fiber for the core implementation.
- Use Base UI primitives for interaction-heavy controls where useful.

## Likely Component Boundaries

- `LabShell`
- `LabTopbar`
- `WorkspaceTabs`
- `CanvasToolbar`
- `ControlRail`
- `ControlSection`
- `ParameterSlider`
- `ParameterToggle`
- `ParameterSelect`
- `HelpTooltip`
- `DeveloperMapping`
- `SelectedObjectSummary`

## Scene Responsibilities

- Manage light creation, selection, helpers, movement, and disposal.
- Manage material and texture state updates.
- Manage environment/background modes.
- Manage shadow and ground plane state.
- Expose small update methods rather than React-owned Three.js internals.

## Verification Needs

- Unit tests for parameter state mapping where logic is reusable.
- Browser verification for canvas nonblank rendering.
- Visual checks for desktop and mobile layout.
- Interaction checks for tooltip, tab switching, reset, capture, and camera
  controls.
