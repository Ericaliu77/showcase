# Yanan Showcase

A Three.js-first portfolio and WebGL lab for exploring frontend interaction,
rendering, materials, and creative technical demos.

The project is intentionally built as a lightweight showcase foundation: React
owns page structure and UI controls, while raw Three.js owns the interactive
graphics scenes. The current work is focused on building durable lab demos that
can accept better models, textures, shaders, and case-study material over time.

## Current Focus

- Build a portfolio homepage for Yanan Liu as a React, TypeScript, Three.js, and
  WebGL frontend engineer.
- Maintain a lab index for focused graphics experiments.
- Keep placeholder/content slots easy to replace as better assets become
  available.
- Preserve a raw Three.js architecture instead of moving core rendering into
  React Three Fiber.

## Lab Demos

### City White Model

Route: `/lab/city-white-model`

A GIS-style Three.js demo using NYC building footprint data. It focuses on
building extrusion, dense operational HUD panels, selectable buildings, camera
inspection, and a replaceable local dataset.

Key files:

- `src/city/components/CityWhiteModelPage.tsx`
- `src/city/scenes/CityWhiteModelScene.ts`
- `src/city/geometry/buildingExtrusion.ts`
- `public/data/city/lower-manhattan-buildings.json`

### Material Texture Model

Route: `/lab/material-texture-model`

A material and texture observation demo using a milk carton model. It compares
common Three.js material families, PBR texture maps, lighting presets, visible
light rigs, and reference geometry for clearer material differences.

Key files:

- `src/material-lab/components/MaterialTexturePage.tsx`
- `src/material-lab/scenes/MaterialTextureScene.ts`
- `src/material-lab/materialPresets.ts`
- `public/models/milk-carton-pbr/`

## Tech Stack

- React 19
- TypeScript
- Vite
- Three.js
- Raw Three.js examples utilities:
  - `OrbitControls`
  - `OBJLoader`
  - `RoomEnvironment`
  - `FlakesTexture`
- Lenis for homepage scroll behavior
- Lucide React for UI icons
- Vitest for unit tests
- ESLint for static checks
- pnpm for package management

## Project Structure

```text
src/app        React app shell and route-level composition
src/content    Portfolio and lab registries
src/webgl      Shared raw Three.js systems, objects, and helpers
src/city       City white-model demo
src/material-lab  Material and texture demo
src/styles     Global site styles
public         Static datasets, models, and texture assets
docs           Supporting notes and generated planning artifacts
```

## Commands

Install dependencies:

```bash
pnpm install
```

Start the dev server:

```bash
pnpm dev
```

Build:

```bash
pnpm build
```

Run tests:

```bash
pnpm test
```

Lint:

```bash
pnpm lint
```

Enable local Git hooks:

```bash
git config core.hooksPath .githooks
```

The pre-commit hook runs `pnpm lint` before each commit. Commits are blocked
when ESLint reports errors.

## AI Workflow

This repository is being developed with an AI-assisted engineering workflow.
The goal is not to generate a template, but to iterate on a real codebase with
small, verifiable changes.

Working principles:

- Read `AGENTS.md` and `DESIGN.md` before visual or architectural changes.
- Keep changes scoped and incremental.
- Prefer existing project patterns over new abstractions.
- Use raw Three.js for core WebGL scenes.
- Add tests for reusable logic, especially geometry, input, presets, and content
  registries.
- Verify changes with `pnpm test`, `pnpm lint`, and `pnpm build` before treating
  work as complete.
- Keep assets replaceable. Current visuals may be placeholders or experiments
  while final portfolio assets are still being prepared.

Current AI-produced planning artifacts live under:

```text
docs/superpowers/
```

These documents capture implementation plans and design notes used during
iterative development.

## Asset Notes

The material demo currently uses a local milk carton OBJ and PBR texture set in
`public/models/milk-carton-pbr/`. The demo also keeps procedural texture modes
for UV inspection and material comparison.

When adding third-party assets, check their license before committing them to a
public repository. Prefer assets that can be redistributed as part of a project,
or keep the asset source documented when redistribution is restricted.
