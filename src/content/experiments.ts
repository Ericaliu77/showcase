export type Experiment = {
  id: string;
  name: string;
  description: string;
  renderer: 'raw-three' | 'shader-only' | 'r3f-optional';
  href?: string;
  preview: {
    title: string;
    tone: string;
    pattern: string;
    size: 'tall' | 'standard' | 'wide';
  };
};

export const experiments: Experiment[] = [
  {
    id: 'product-uv-design-lab',
    name: 'Product UV Design Lab',
    description:
      '2D packaging UV artwork editor with a live Three.js CanvasTexture preview on an inspectable product box.',
    renderer: 'raw-three',
    href: '/lab/product-uv-design-lab',
    preview: {
      title: 'UV Lab',
      tone: '#ff6b2b',
      pattern: 'texture',
      size: 'wide',
    },
  },
  {
    id: 'material-texture-model',
    name: 'Material Texture Model',
    description:
      'Milkbox GLB viewer for comparing common Three.js materials, procedural texture maps, and studio backgrounds.',
    renderer: 'raw-three',
    href: '/lab/material-texture-model',
    preview: {
      title: 'Material',
      tone: '#7ec8ff',
      pattern: 'texture',
      size: 'standard',
    },
  },
  {
    id: 'city-white-model',
    name: 'City White Model',
    description:
      'GIS-style city white model using government building footprints, polygon extrusion, and operational HUD panels.',
    renderer: 'raw-three',
    href: '/lab/city-white-model',
    preview: {
      title: 'GIS',
      tone: '#ff6b2b',
      pattern: 'city',
      size: 'tall',
    },
  },
  {
    id: 'mouse-trail',
    name: 'Mouse Trail',
    description:
      'Pointer smoothing and velocity data rendered as a full-screen WebGL trail.',
    renderer: 'raw-three',
    preview: {
      title: 'Trail',
      tone: '#32d6a0',
      pattern: 'trail',
      size: 'wide',
    },
  },
  {
    id: 'particle-field',
    name: 'Particle Field',
    description:
      'A lightweight particle system that can evolve into FBO or GPGPU simulation.',
    renderer: 'raw-three',
    preview: {
      title: 'Field',
      tone: '#d7ff2f',
      pattern: 'particles',
      size: 'standard',
    },
  },
  {
    id: 'scroll-scene-director',
    name: 'Scroll Scene Director',
    description:
      'Scroll progress maps sections to camera, lighting, mesh, and particle states.',
    renderer: 'raw-three',
    href: '/lab/scroll-scene-director',
    preview: {
      title: 'Scroll',
      tone: '#ff7ab6',
      pattern: 'timeline',
      size: 'tall',
    },
  },
  {
    id: 'gpgpu-particles',
    name: 'GPGPU Particles',
    description:
      'Shader-driven particle simulation preview shaped for a future framebuffer pipeline.',
    renderer: 'raw-three',
    href: '/lab/gpgpu-particles',
    preview: {
      title: 'GPGPU',
      tone: '#8f7cff',
      pattern: 'compute',
      size: 'standard',
    },
  },
  {
    id: 'postprocessing-playground',
    name: 'Postprocessing Playground',
    description:
      'Render-effect controls for bloom-like glow, grain, chromatic split, and vignette.',
    renderer: 'raw-three',
    href: '/lab/postprocessing-playground',
    preview: {
      title: 'Post FX',
      tone: '#00c2ff',
      pattern: 'lens',
      size: 'wide',
    },
  },
  {
    id: 'shader-transition',
    name: 'Shader Transition',
    description:
      'Full-screen fragment shader transitions for route and section changes.',
    renderer: 'shader-only',
    preview: {
      title: 'Shader',
      tone: '#ffb000',
      pattern: 'transition',
      size: 'standard',
    },
  },
];
