# Agent Workflow

## Project Commands

- Install dependencies: `pnpm install`
- Start dev server: `pnpm dev`
- Build: `pnpm build`
- Test: `pnpm test`
- Lint: `pnpm lint`

## Architecture

- `src/app` contains React page structure and section composition.
- `src/content` contains portfolio content registries.
- `src/webgl` contains raw Three.js systems, scenes, and objects.
- `src/styles` contains global CSS for layout and visual system.
- `DESIGN.md` is the source of truth for visual direction.

## Graphics Rules

- Three.js is the core graphics dependency.
- The homepage WebGL scene must use raw Three.js.
- React Three Fiber is not part of the core architecture.
- Add R3F only as an explicitly isolated experiment if requested.
- WebGL objects should expose small update/dispose surfaces and avoid React state.
- Unless the user explicitly asks for a fixed camera, every 3D scene must provide
  an inspectable camera space: rotate/orbit, pan/move, focus or reset target,
  zoom in, and zoom out. Prefer proven controls such as Three.js
  `OrbitControls` for this baseline instead of ad hoc camera code.

## AI Task Rules

- Keep changes scoped and incremental.
- Add or update tests for reusable logic, especially input systems and content
  registries.
- Do not replace the architecture with a template.
- Do not add a CMS, model pipeline, physics engine, or heavy postprocessing until
  the user provides a concrete need.
- When adding new experiments, register them in `src/content/experiments.ts`.
- When adding project case studies, register them in `src/content/projects.ts`.

## Current Direction

The current foundation intentionally uses placeholder visuals. The user plans to
provide replacement assets later. Preserve the slots and interaction hooks so
assets can be swapped without rewriting the whole app.

## GIS Demo Notes

- `/lab/city-white-model` is a Three.js-first GIS demo.
- Building data is loaded from `public/data/city/manhattan-buildings.json`.
- `scripts/fetch-ny-building-footprints.mjs` refreshes that file from NYC OTI's
  ArcGIS REST Building Footprint service and also writes the full archive to
  `public/data/city/manhattan-buildings-full.json`.
- `scripts/fetch-osm-buildings.mjs` is retained as an OSM/Overpass alternative,
  but Overpass may be unreliable in restricted networks.
- The renderer preserves arbitrary footprints by projecting building polygons
  into local coordinates, triangulating them, extruding height, and merging the
  result into a single BufferGeometry.
- `docs/city-large-data-notes.md` records the ViziCities data/performance
  reference and the planned tile/LOD path for larger datasets.
