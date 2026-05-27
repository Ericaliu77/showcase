# Showcase Design System

This project follows a Three.js-first creative developer portfolio direction.
The reference target is the flow and friendliness of David Heckhoff's site, not
its visual composition.

## Product Intent

- Present Yanan Liu as a React, TypeScript, Three.js, and WebGL frontend engineer.
- Start with a lightweight but interactive foundation that can accept better
  models, shader experiments, and project material over time.
- Keep the site useful as a portfolio and as a lab index.

## Visual Direction

- Use an abstract WebGL systems-lab identity: shader orb, particles, pointer
  trails, code-like panels, and experiment slots.
- Avoid copying the reference site's desk scene, character-at-desk trope,
  sticker label treatment, beige toy-office composition, or project-card mood.
- The tone should be approachable, technical, and focused.
- The first viewport must clearly signal WebGL/interaction engineering.

## Layout Rules

- One flowing page with section anchors: Hero, About, Work, Lab, Contact.
- Header stays fixed with compact pill navigation and a clear contact CTA.
- Hero uses a two-column desktop layout: large text plus full-height WebGL panel.
- Project cards are placeholders until real case studies and media are supplied.
- Lab rows are durable slots for future experiments, not decorative content.

## Motion And Interaction

- Raw Three.js is the main graphics layer.
- React owns page structure, content, navigation, and non-WebGL UI.
- Use pointer movement as a primary interaction input.
- Every 3D scene defaults to an inspectable camera space unless a task explicitly
  says otherwise: rotate/orbit, pan/move, focus/reset target, zoom in, and zoom
  out must be available.
- Preserve room for future mouse trails, particle storms, shader transitions,
  physics demos, and custom postprocessing.
- Keep reduced-motion users in mind when adding future scroll or animation work.

## GIS Demo Direction

- The first Lab demo is a city white-model page at `/lab/city-white-model`.
- It should feel closer to a GIS operations dashboard than a decorative 3D scene.
- Use raw Three.js polygon extrusion for LoD1 building masses.
- Preserve real footprint outlines instead of approximating buildings with bbox
  boxes.
- Source data should be replaceable: current data is a small NYC government
  building-footprint GeoJSON sample converted into the local dataset shape.
- The UI language is dark teal, dense, semi-transparent HUD panels with metrics,
  inspection data, layers, and event logs.

## Color And Type

- Base background: warm neutral `#f3f0ea`.
- Primary text: near black `#171717`.
- Accent: orange `#ff6b2b`.
- Supporting WebGL colors may include saturated blue and cyan.
- Do not let the palette become a single dark-blue, purple, beige, or neon theme.
- Use large, tight display type only for hero and section headings.

## AI Design Constraints

- Before visual changes, read this file and `AGENTS.md`.
- Before planning or implementing lab/demo UI, read
  `docs/design-workflow/webgl-portfolio-design-skill.md`.
- For substantial demo design work, follow
  `docs/design-workflow/product-design-playbook.md`.
- Before revisiting archived visual directions, read
  `docs/design-workflow/design-archive-index.md`.
- When preserving a design direction, save it under `docs/design-archives/` and
  update the archive index.
- Preserve the Three.js-first architecture unless the user explicitly changes it.
- Do not introduce React Three Fiber as the primary graphics layer.
- R3F may be used later for isolated experiments only.
- Do not copy assets, layout details, or signature motifs from reference sites.
- Prefer incremental improvements: first structure, then interaction, then assets.
