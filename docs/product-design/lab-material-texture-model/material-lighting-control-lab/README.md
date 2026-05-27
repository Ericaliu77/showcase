# Material & Lighting Control Lab Design Guide

This folder contains the current product and interface design drafts for the
`/lab/material-texture-model` demo.

## Read Order

1. `brief.md` - product audience, core job, success criteria, and non-goals
2. `capability-map.md` - planned capabilities by workspace
3. `interaction-model.md` - selection, tooltip, camera, helper, and panel rules
4. `visual-direction.md` - visual style and reference direction
5. Workspace design drafts listed below
6. `implementation-notes.md` - likely component and scene boundaries

## Current Workspace Drafts

- `light-workspace-design-v2.html`
  - Status: current Light workspace direction.
  - Notes: keeps the accepted scene-object model for lights, then adds a
    three.js examples style control structure: lighting presets, complete light
    type coverage, selected-light inspector, helper overlays, solo inspection,
    and shadow debug controls for map size, bias, softness, and shadow camera
    behavior.

- `light-workspace-design-v1.html`
  - Status: superseded accepted direction.
  - Notes: formerly the second Light draft. It models lights as scene objects,
    with a light list, add-light control, selected-light inspector, helpers,
    shadows, and developer mapping.

- `material-workspace-design-v4.html`
  - Status: current Material workspace direction.
  - Notes: evolves the material response comparison model with family-aware
    controls inspired by three.js material demos. It adds physical parameter
    tuning, environment dependency checks, richer map participation states,
    and quick visual checks for gloss, fresnel edge, backlight, white material,
    clay, and normal debugging.

- `material-workspace-design-v3.html`
  - Status: superseded current direction.
  - Notes: replaced the earlier region/material-object model with a material
    response comparison model matching the milkbox demo presets. It introduced
    selected-mode summary, Map Participation, Quick Checks, and structured
    developer mapping.

- `texture-workspace-design-v3.html`
  - Status: current Texture workspace direction.
  - Notes: builds on the practical map inspection workspace with three.js
    texture-demo concerns: UV center, filtering, anisotropy, mipmaps, delivery
    format, and GPU memory readiness. It keeps texture source groups, channel
    matrix, UV transforms, channel influence, quick inspection, Texture QA, and
    developer mapping.

- `world-workspace-design-v1.html`
  - Status: current World workspace direction.
  - Notes: defines the global look-dev controls that affect all other
    workspaces: environment preset, PMREM reflection, background mode, ground
    and contact shadow, fog, exposure, tone mapping, camera FOV, render checks,
    and developer mapping for scene, renderer, and camera state.

- `texture-workspace-design-v2.html`
  - Status: superseded Texture direction.
  - Notes: reframed Texture as a practical map inspection workspace. It kept
    Material and Texture separate but connected through a channel matrix and
    added texture source groups, UV transform controls, channel influence
    sliders, quick solo/compare inspection, Texture QA, and developer mapping
    for color space and UV parameters.

- `texture-workspace-design-v1.html`
  - Status: superseded draft.
  - Notes: first Texture direction. It introduced texture source, map channels,
    normal/AO strength, UV repeat, quick inspection, and developer mapping, but
    did not make material compatibility, UV transforms, or color-space QA clear
    enough for implementation.

- `material-workspace-design-v2.html`
  - Status: superseded draft.
  - Notes: introduced material response comparison but lacked map participation
    and structured mapping.

- `material-workspace-design-v1.html`
  - Status: superseded draft.
  - Notes: kept only for comparison. It over-emphasized material objects,
    model-region assignment, and base color controls.

## Supporting Drafts

- `control-panel-tooltip-draft.html`
  - Earlier control-panel exploration focused on tooltip descriptions.

- `prototype.html`
  - Earlier four-workspace prototype. Useful for comparison, not the current
    source of truth.

- `architecture-poster.html`
- `material-lighting-control-lab-architecture-poster.svg`
- `generated-architecture-poster-preview.html`
  - Architecture-poster explorations. These are not current UI design targets.

## Current Source Of Truth

For UI direction, prioritize:

1. `light-workspace-design-v2.html`
2. `material-workspace-design-v4.html`
3. `texture-workspace-design-v3.html`
4. `world-workspace-design-v1.html`
5. `brief.md`
6. `capability-map.md`
7. `interaction-model.md`
8. `visual-direction.md`

Do not use the architecture poster as the primary UI design reference.
