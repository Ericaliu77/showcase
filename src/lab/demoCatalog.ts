import { Activity, Aperture, GitBranch } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type LabDemoId =
  | 'scroll-scene-director'
  | 'gpgpu-particles'
  | 'postprocessing-playground';

export type LabDemoConfig = {
  id: LabDemoId;
  eyebrow: string;
  title: string;
  summary: string;
  accent: string;
  icon: LucideIcon;
  metrics: Array<{
    label: string;
    value: string;
  }>;
  notes: string[];
};

export const labDemos: Record<LabDemoId, LabDemoConfig> = {
  'scroll-scene-director': {
    id: 'scroll-scene-director',
    eyebrow: 'Scroll / Camera / State',
    title: 'Scroll Scene Director',
    summary:
      'A compact narrative scene where scroll progress drives camera distance, object layout, lighting, and particle tempo.',
    accent: '#d7ff64',
    icon: GitBranch,
    metrics: [
      { label: 'states', value: '04' },
      { label: 'camera path', value: '1D' },
      { label: 'input', value: 'scroll' },
    ],
    notes: [
      'Inspired by common GSAP and Lenis portfolio scene-direction patterns.',
      'Keeps the first pass native and inspectable before adding timeline weight.',
      'Designed to become the homepage section-to-scene orchestration layer.',
    ],
  },
  'gpgpu-particles': {
    id: 'gpgpu-particles',
    eyebrow: 'Particles / Simulation',
    title: 'GPGPU Particles',
    summary:
      'A shader particle field that previews texture-backed simulation behavior while leaving a clear path to framebuffer updates.',
    accent: '#7ce0ff',
    icon: Activity,
    metrics: [
      { label: 'particles', value: '12k' },
      { label: 'motion', value: 'shader' },
      { label: 'future pass', value: 'FBO' },
    ],
    notes: [
      'Based on the common Three.js GPU particle architecture: update texture, sample texture, render points.',
      'This version keeps setup lightweight and avoids premature GPUComputationRenderer complexity.',
      'Useful as a performance and interaction-growth slot in the lab index.',
    ],
  },
  'postprocessing-playground': {
    id: 'postprocessing-playground',
    eyebrow: 'Render / Effects',
    title: 'Postprocessing Playground',
    summary:
      'A render-style comparison surface for glow, grain, vignette, chromatic offset, and scanline treatments.',
    accent: '#ff6b2b',
    icon: Aperture,
    metrics: [
      { label: 'effects', value: '04' },
      { label: 'modes', value: '03' },
      { label: 'cost', value: 'low' },
    ],
    notes: [
      'Informed by common UnrealBloom, glitch, film, and vignette playground examples.',
      'Starts with shader material effects instead of a full EffectComposer stack.',
      'Can later split into real postprocessing passes when the scene content demands it.',
    ],
  },
};
