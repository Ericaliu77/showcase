import * as THREE from 'three';

export type AssetBounds = {
  width: number;
  height: number;
  depth: number;
};

export type AssetReport = {
  format: string;
  webReady: boolean;
  meshCount: number;
  vertexCount: number;
  triangleCount: number;
  hasUv: boolean;
  hasNormal: boolean;
  textureCount: number;
  textureSize: number;
  loadTimeMs: number;
  bounds: AssetBounds;
};

export type CreateAssetReportOptions = {
  root: THREE.Object3D;
  format: string;
  loadTimeMs: number;
  textureCount: number;
  textureSize: number;
};

export function createAssetReport({
  root,
  format,
  loadTimeMs,
  textureCount,
  textureSize,
}: CreateAssetReportOptions): AssetReport {
  let meshCount = 0;
  let vertexCount = 0;
  let triangleCount = 0;
  let hasUv = false;
  let hasNormal = false;

  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) {
      return;
    }

    const geometry = child.geometry;
    const position = geometry.getAttribute('position');
    const index = geometry.getIndex();

    meshCount += 1;
    vertexCount += position?.count ?? 0;
    triangleCount += index ? index.count / 3 : (position?.count ?? 0) / 3;
    hasUv = hasUv || Boolean(geometry.getAttribute('uv'));
    hasNormal = hasNormal || Boolean(geometry.getAttribute('normal'));
  });

  const size = new THREE.Box3()
    .setFromObject(root)
    .getSize(new THREE.Vector3());

  return {
    format,
    webReady: hasUv && textureCount > 0 && triangleCount <= 100000,
    meshCount,
    vertexCount,
    triangleCount: Math.round(triangleCount),
    hasUv,
    hasNormal,
    textureCount,
    textureSize,
    loadTimeMs: Math.round(loadTimeMs),
    bounds: {
      width: size.x,
      height: size.y,
      depth: size.z,
    },
  };
}
