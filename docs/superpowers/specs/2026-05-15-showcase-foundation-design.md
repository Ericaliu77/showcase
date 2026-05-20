# Showcase Foundation Design

## Goal

Build an initial personal portfolio foundation for a React, TypeScript, Three.js,
and WebGL frontend engineer. The site should borrow the flowing interaction
structure of David Heckhoff's portfolio while avoiding visual imitation.

## Direction

- Use Vite, React, and TypeScript for the site shell.
- Use raw Three.js as the primary graphics layer.
- Do not use React Three Fiber for the homepage architecture.
- Start with lightweight abstract WebGL visuals: shader orb, particle field, and
  pointer trail.
- Keep project and lab content data-driven so future AI-assisted updates can add
  entries without redesigning the page.

## Page Structure

- Hero: large positioning statement, CTA, and interactive WebGL panel.
- About: short architecture/capability statement.
- Work: placeholder project cards.
- Lab: experiment slots for future WebGL work.
- Contact: simple call to action and social links.

## AI Workflow

- `DESIGN.md` documents visual and interaction rules.
- `AGENTS.md` documents architecture, commands, and AI boundaries.
- Content registries live in `src/content`.
- Reusable WebGL systems live in `src/webgl`.

## Out Of Scope

- Final 3D assets.
- CMS integration.
- Physics engine integration.
- Heavy postprocessing.
- R3F-based homepage rewrite.
