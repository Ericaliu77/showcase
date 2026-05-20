# WebGL / Three.js Demo Reference Notes

This note records the common open-source patterns used to shape the lab demo
backlog. The implementation in this repository is original and intentionally
small; these references are for later optimization and feature depth.

## Common GitHub / Example Patterns

- `mrdoob/three.js` examples: OrbitControls, postprocessing passes, dynamic
  points, instancing, GPU computation, materials, and loaders are the primary
  baseline for raw Three.js structure.
- GPGPU particle demos: commonly store particle position/velocity in float
  textures, update them in framebuffer passes, then sample the texture in a
  points material. The first version here uses a shader-only points field with
  the same visual intent and leaves room for true framebuffer simulation later.
- Postprocessing playgrounds: usually expose a compact control panel for bloom,
  glitch/noise, vignette, film grain, depth effects, and color treatment. The
  first version focuses on readable render states without adding heavy composer
  complexity.
- Scroll-driven portfolio scenes: common creative portfolios use GSAP/Lenis
  scroll progress to map sections to camera positions, object transforms,
  lighting, and shader uniforms. The first version keeps this inside a single
  lab scene with native scroll input.
- Shader transition demos: image or route transitions often combine progress,
  noise, displacement, and chromatic offset. This remains a future slot unless
  the homepage route transition becomes concrete.
- Instancing/performance demos: common examples use `InstancedMesh` for large
  repeated geometry. This should become a later lab entry if the portfolio needs
  an explicit performance case study.

## First Demo Set

- `scroll-scene-director`: scroll progress drives camera, light, and object
  states. Useful for explaining narrative WebGL interfaces.
- `gpgpu-particles`: particle simulation preview with shader motion and a UI
  vocabulary compatible with future framebuffer/GPUComputationRenderer work.
- `postprocessing-playground`: post effect controls and render style comparison
  without introducing unnecessary postprocessing weight in the first pass.

## Constraints For This Portfolio

- Keep raw Three.js as the graphics layer.
- Every 3D demo should expose inspectable camera controls where interaction
  does not conflict with the demo purpose.
- Keep pages visually aligned with the existing lab direction: dark technical
  canvases, restrained panels, compact controls, and clear demo intent.
- Avoid copied assets, copied shaders, or imported template architecture.
