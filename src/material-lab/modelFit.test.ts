import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { getModelFitTransform } from './modelFit';

describe('getModelFitTransform', () => {
  it('centers a non-origin model after scaling and keeps its base on the floor', () => {
    const box = new THREE.Box3(
      new THREE.Vector3(-58.64414978027344, 0, -27.100000381469727),
      new THREE.Vector3(36.64400100708008, 229.53976440429688, 47.099998474121094),
    );

    const transform = getModelFitTransform(box, 2.4);
    const min = box.min.clone().multiplyScalar(transform.scale).add(transform.position);
    const max = box.max.clone().multiplyScalar(transform.scale).add(transform.position);
    const center = new THREE.Box3(min, max).getCenter(new THREE.Vector3());

    expect(min.y).toBeCloseTo(0);
    expect(max.y).toBeCloseTo(2.4);
    expect(center.x).toBeCloseTo(0);
    expect(center.z).toBeCloseTo(0);
    expect(transform.target.y).toBeCloseTo(1.2);
  });
});
