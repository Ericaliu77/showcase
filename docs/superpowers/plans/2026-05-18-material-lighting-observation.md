# Material Lighting Observation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the material demo visibly compare material behavior by adding light presets, visible light rigs, stronger material settings, and reference geometry.

**Architecture:** Keep React as the control shell and raw Three.js as the rendering layer. Add serializable lighting preset data alongside material presets, then let `MaterialTextureScene` own lights, light helpers, reference meshes, and material application.

**Tech Stack:** React, TypeScript, Three.js, Vitest, Vite.

---

### Task 1: Lighting Preset Data

**Files:**
- Modify: `src/material-lab/materialPresets.ts`
- Modify: `src/material-lab/materialPresets.test.ts`

- [ ] Add `LightPresetId`, `LightPreset`, and `lightPresets` with `studio`, `side-gloss`, `back-rim`, and `texture-check`.
- [ ] Add tests asserting unique ids and a default `side-gloss` preset.
- [ ] Run `pnpm test src/material-lab/materialPresets.test.ts`.

### Task 2: Scene Lighting Rig And Reference Objects

**Files:**
- Modify: `src/material-lab/scenes/MaterialTextureScene.ts`

- [ ] Extend scene state with `lightPreset`, `showLights`, and scalar intensities.
- [ ] Replace fixed light creation with named key/fill/rim lights and visible markers.
- [ ] Add reference sphere, box, and swatch group that uses the active material.
- [ ] Apply light presets through one scene method.
- [ ] Run `pnpm build`.

### Task 3: UI Controls

**Files:**
- Modify: `src/material-lab/components/MaterialTexturePage.tsx`
- Modify: `src/material-lab/styles/material-lab.css`

- [ ] Add compact light preset controls to desktop and mobile drawer.
- [ ] Add show-lights toggle and key/fill/rim intensity range inputs.
- [ ] Keep mobile drawer concise by using labels and small controls.
- [ ] Run `pnpm lint` and `pnpm build`.

### Task 4: Verification

**Files:**
- No new files.

- [ ] Run `pnpm test`.
- [ ] Run `pnpm lint`.
- [ ] Run `pnpm build`.
