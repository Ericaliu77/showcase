# WebGL Portfolio Design Skill

Use this guide whenever planning, reviewing, or implementing UI for this
showcase project, especially lab demos, Three.js scenes, material/lighting
controls, design archives, and portfolio presentation pages.

## Reference Set

- three.js official site and examples: canvas-first technical demonstration,
  visible scene behavior, practical parameter controls.
- Awwwards WebGL and Three.js websites: editorial pacing, strong visual anchors,
  immersive interaction, high-end digital craft.
- Air Center: lightweight spatial composition, restraint, atmospheric depth.
- Lusion projects: polished creative studio indexing, strong media surfaces,
  restrained UI around immersive work.

Use these as quality references, not as sources to copy.

## Core Principles

### Canvas First

The 3D scene is the primary visual object. UI should support the scene as an
instrument layer, not compete with it as a dashboard.

### One Strong Anchor

Each viewport should have one dominant focus: the model, the light helper, the
scene state, or the active result. Avoid making panels, cards, text, and buttons
all equally loud.

### Thin Interface, Rich Scene

Keep UI surfaces light: fewer borders, fewer stacked cards, fewer opaque white
blocks. Let visual richness come from 3D, light, material, shadow, motion, and
state changes.

### Editorial Spacing

Use space deliberately. Controls may be dense, but the page must still breathe.
Reserve hero-scale type for true showcase areas; use compact type in tools.

### Instrument-Like Controls

Prefer controls that feel like creative software instruments:

- segmented controls for modes and material/light types
- sliders for numeric parameters
- toggles for binary states
- color swatches or color inputs for light/material color
- icon buttons for camera, reset, zoom, capture, helpers
- tooltips for explanations

Avoid generic form stacks when a visual control is clearer.

### Progressive Explanation

Every non-obvious parameter should have a `?` tooltip beside its label. Tooltip
content should explain:

1. Plain-language visual impact for non-modeling users.
2. Optional developer mapping to Three.js concepts or properties.

Keep only the currently selected object summary visible by default. Do not put a
paragraph under every control.

### Small Accent, Large Neutral

Use warm neutral and near-black as the base. Accent colors should have stable
roles:

- orange: active control, selected state, current workflow
- cyan/blue: render, light, technical or helper state
- lime/green: success, ready, captured, enabled
- black: primary command, selected mode, developer/debug surface

Do not let all controls use accent colors at once.

### Spatial UI

UI state should correspond to scene state. Selecting a light in the panel should
highlight the light helper in the scene. Moving a helper should update the panel.
Tooltip and callout placement should respect spatial relationships when possible.

### Motion Has Meaning

Animation should communicate change: light movement, shadow softness, material
response, environment switch, or camera focus. Avoid decorative motion that does
not explain the system.

## Material & Lighting Lab Product Rules

This lab is not a professional DCC modeling tool. It is a controllable
visual-explanation playground for C-side users, business operators, and
developers.

It must support:

- visualized lights in the scene
- adding, selecting, moving, hiding, and deleting lights
- controlling light type, color, intensity, position, angle, size, softness
- loading and tuning shadows, ground plane, cast/receive behavior
- switching environment/background modes
- controlling material type and PBR/physical parameters
- controlling texture maps, channels, strengths, UV grid, and normal/AO impact
- explaining every parameter through tooltip help
- exposing developer mappings without making them the default experience

Top-level workspaces should be:

- Light
- Material
- Texture
- World

The canvas remains central across all workspaces. The right panel changes by
workspace.

## UI Rules

- Prefer 8px radius for controls and 10-14px for panels/callouts.
- Avoid pill shapes except for rare status chips.
- Use structural borders sparingly; internal grouping should rely on background,
  spacing, and inset contrast.
- Keep side panels visually light: warm translucent or solid warm surface, not
  heavy dashboard cards.
- Use `?` tooltip icons next to parameter titles.
- Keep visible explanation text short and tied to the selected scene object.
- Avoid generic SaaS card grids unless the content is genuinely repeated.
- Keep model/scene previews materially richer than the surrounding UI.

## Review Checklist

Before accepting a design:

- Does the scene remain the visual anchor?
- Can a non-modeling user understand what the active controls change?
- Are advanced controls available without overwhelming the page?
- Are parameter explanations in tooltips instead of paragraph clutter?
- Are accent colors used consistently?
- Are borders and cards restrained?
- Does the layout feel like a WebGL creative lab, not a generic admin panel?
- Does it preserve the current homepage's warm, technical, focused tone?
