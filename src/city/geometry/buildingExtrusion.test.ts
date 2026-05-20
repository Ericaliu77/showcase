import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { CityBuildingInstance } from '../data/buildingTransforms';
import { buildExtrudedBuildingGeometry } from './buildingExtrusion';

const baseBuilding: CityBuildingInstance = {
  id: 'test-building',
  name: 'Test Building',
  x: 5,
  z: 5,
  width: 10,
  depth: 10,
  height: 24,
  levels: 7,
  source: 'Test',
  footprint: [
    { x: 0, z: 0 },
    { x: 10, z: 0 },
    { x: 10, z: 10 },
    { x: 0, z: 10 },
  ],
};

describe('buildExtrudedBuildingGeometry', () => {
  it('creates a closed volume with top, bottom, and side faces', () => {
    const geometry = buildExtrudedBuildingGeometry([baseBuilding]);
    const position = geometry.getAttribute('position') as THREE.BufferAttribute;
    const normal = geometry.getAttribute('normal') as THREE.BufferAttribute;
    const baseColor = geometry.getAttribute('baseColor') as THREE.BufferAttribute;

    const yValues = Array.from({ length: position.count }, (_, index) =>
      position.getY(index),
    );
    const upwardNormals = Array.from({ length: normal.count }, (_, index) =>
      normal.getY(index),
    ).filter((y) => y > 0.9);
    const downwardNormals = Array.from({ length: normal.count }, (_, index) =>
      normal.getY(index),
    ).filter((y) => y < -0.9);

    expect(position.count).toBe(36);
    expect(Math.min(...yValues)).toBeCloseTo(0);
    expect(Math.max(...yValues)).toBeCloseTo(baseBuilding.height);
    expect(upwardNormals).toHaveLength(6);
    expect(downwardNormals).toHaveLength(6);
    expect(baseColor.count).toBe(position.count);
  });

  it('keeps per-face base colors for shaded building volume', () => {
    const geometry = buildExtrudedBuildingGeometry([baseBuilding]);
    const color = geometry.getAttribute('color') as THREE.BufferAttribute;
    const uniqueColors = new Set(
      Array.from({ length: color.count }, (_, index) =>
        [
          color.getX(index).toFixed(3),
          color.getY(index).toFixed(3),
          color.getZ(index).toFixed(3),
        ].join(','),
      ),
    );

    expect(uniqueColors.size).toBeGreaterThan(2);
  });
});
