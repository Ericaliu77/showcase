import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createAssetReport } from './assetMetrics';

describe('createAssetReport', () => {
  it('summarizes mesh, geometry, uv, and texture metadata for a model asset', () => {
    const root = new THREE.Group();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          0, 0, 0,
          1, 0, 0,
          0, 1, 0,
          1, 0, 0,
          1, 1, 0,
          0, 1, 0,
        ],
        3,
      ),
    );
    geometry.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute(
        [
          0, 0,
          1, 0,
          0, 1,
          1, 0,
          1, 1,
          0, 1,
        ],
        2,
      ),
    );
    root.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial()));

    const report = createAssetReport({
      root,
      format: 'OBJ',
      loadTimeMs: 128.4,
      textureCount: 5,
      textureSize: 2048,
    });

    expect(report).toMatchObject({
      format: 'OBJ',
      webReady: true,
      meshCount: 1,
      vertexCount: 6,
      triangleCount: 2,
      hasUv: true,
      textureCount: 5,
      textureSize: 2048,
      loadTimeMs: 128,
    });
    expect(report.bounds.width).toBeCloseTo(1);
    expect(report.bounds.height).toBeCloseTo(1);
    expect(report.bounds.depth).toBeCloseTo(0);
  });
});
