# Product Design Playbook

This project should not rely on a traditional Figma-first or static product
flowchart process. The design target is an interactive WebGL lab, so product
planning and visual design must be expressed through live, inspectable artifacts
that can evolve toward implementation.

## Design Artifact Ladder

Use this ladder for substantial demo design work:

1. **Product Brief**
   - audience
   - core job
   - success criteria
   - non-goals
   - user language versus developer language

2. **Capability Map**
   - what users can control
   - what the scene visualizes
   - what parameters exist
   - which controls are beginner-facing versus advanced

3. **Interaction Model**
   - top-level workspaces
   - panel hierarchy
   - scene helper behavior
   - tooltip and explanation rules
   - camera and selection behavior

4. **Live Design Draft**
   - browser-rendered HTML/CSS draft
   - visual layout, states, density, color, hierarchy
   - not just a static screenshot

5. **Stateful Prototype**
   - clickable tabs, selected states, tooltip behavior, fake sliders
   - enough interaction to validate product logic before implementation

6. **Implementation Spec**
   - React component boundaries
   - Three.js scene responsibilities
   - data/state model
   - Base UI primitives to use
   - test and verification plan

## Required Outputs For Demo Design

For each major demo design direction, create a folder grouped by demo:

`docs/product-design/<demo-id>/<topic>/`

Examples:

- `docs/product-design/lab-material-texture-model/material-lighting-control-lab/`
- `docs/product-design/lab-city-white-model/gis-dashboard-redesign/`

Recommended files:

- `README.md`
- `brief.md`
- `capability-map.md`
- `interaction-model.md`
- `visual-direction.md`
- `prototype.html`
- `implementation-notes.md`

Only create files that contain real decisions. Avoid empty templates.

## Product + Design Rules

### Product Is Parameter Understanding

For the Material & Lighting Control Lab, the product is not just a pretty model
viewer. It is a controllable explanation system for how light, shadows,
materials, textures, and environment affect product presentation.

### Show Cause And Effect

Every meaningful control should connect three things:

- the user-facing meaning
- the visible scene change
- the developer/Three.js parameter

### Prefer Live Artifacts

When possible, use browser-rendered drafts rather than static images. A good
draft should show layout, density, hierarchy, hover/tooltip assumptions, and
state changes.

### Avoid Figma-Only Thinking

Do not reduce this work to rectangular screens and flows. For this project,
scene behavior, camera space, helper visualization, material response, shadows,
and environment changes are part of the product design.

### Preserve Good Directions

When a direction is promising, archive the live artifact and summarize why. If a
direction becomes a candidate for implementation, promote it from
`docs/design-archives/` into `docs/product-design/<demo-id>/<topic>/`.

## Review Questions

Use these questions before moving from design to implementation:

- Does the user understand what each workspace is for?
- Can a non-modeling user predict what a parameter will change?
- Can a developer map the UI state to Three.js scene/material parameters?
- Are light helpers, shadows, material changes, and environment changes visible
  in the scene?
- Is the UI light enough that the scene stays dominant?
- Does the design feel like a WebGL creative lab rather than a generic admin UI?
- Is there a clear path from draft to React components and Three.js systems?
