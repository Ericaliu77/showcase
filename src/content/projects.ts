export type Project = {
  id: string;
  title: string;
  summary: string;
  tags: string[];
  status: 'case-study' | 'experiment' | 'planned';
};

export const projects: Project[] = [
  {
    id: 'webgl-showcase-foundation',
    title: 'Showcase Foundation',
    summary:
      'A Three.js-first personal site foundation with flowing sections, pointer-driven visuals, and AI-readable design rules.',
    tags: ['React', 'TypeScript', 'Three.js', 'WebGL'],
    status: 'case-study',
  },
  {
    id: 'particle-trail-system',
    title: 'Particle Trail System',
    summary:
      'A planned interaction module for mouse trails, velocity fields, and shader-driven particle storms.',
    tags: ['GLSL', 'Particles', 'Pointer Input'],
    status: 'planned',
  },
  {
    id: 'scroll-scene-director',
    title: 'Scroll Scene Director',
    summary:
      'A planned scroll orchestration layer that maps page sections to camera, lighting, and object states.',
    tags: ['GSAP', 'Lenis', 'Three.js'],
    status: 'planned',
  },
];
