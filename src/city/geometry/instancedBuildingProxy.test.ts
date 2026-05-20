import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { CityBuildingInstance } from '../data/buildingTransforms';
import { buildInstancedBuildingProxy } from './instancedBuildingProxy';

const baseBuilding: CityBuildingInstance = {
  id: 'test-building',
  name: 'Test Building',
  x: 12,
  z: -8,
  width: 18,
  depth: 10,
  height: 42,
  levels: 12,
  source: 'Test',
  footprint: [
    { x: 3, z: -13 },
    { x: 21, z: -13 },
    { x: 21, z: -3 },
    { x: 3, z: -3 },
  ],
};

describe('buildInstancedBuildingProxy', () => {
  it('creates one box instance per building', () => {
    const mesh = buildInstancedBuildingProxy([baseBuilding]);
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();

    mesh.getMatrixAt(0, matrix);
    matrix.decompose(position, quaternion, scale);

    expect(mesh.count).toBe(1);
    expect(position.x).toBeCloseTo(baseBuilding.x);
    expect(position.y).toBeCloseTo(baseBuilding.height / 2);
    expect(position.z).toBeCloseTo(baseBuilding.z);
    expect(scale.x).toBeCloseTo(baseBuilding.width);
    expect(scale.y).toBeCloseTo(baseBuilding.height);
    expect(scale.z).toBeCloseTo(baseBuilding.depth);
    expect(mesh.instanceColor?.count).toBe(1);
  });
});
