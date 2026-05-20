import * as THREE from 'three';

export type ModelFitTransform = {
  position: THREE.Vector3;
  scale: number;
  target: THREE.Vector3;
};

export function getModelFitTransform(
  box: THREE.Box3,
  targetMaxDimension: number,
): ModelFitTransform {
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDimension = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetMaxDimension / maxDimension;
  const scaledHeight = size.y * scale;

  return {
    position: new THREE.Vector3(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale,
    ),
    scale,
    target: new THREE.Vector3(0, scaledHeight * 0.5, 0),
  };
}
