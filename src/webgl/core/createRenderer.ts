import * as THREE from 'three';

export type CreateRendererOptions = {
  preserveDrawingBuffer?: boolean;
  maxPixelRatio?: number;
};

export function createRenderer(
  canvas: HTMLCanvasElement,
  options: CreateRendererOptions = {},
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: options.preserveDrawingBuffer,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, options.maxPixelRatio ?? 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  return renderer;
}
