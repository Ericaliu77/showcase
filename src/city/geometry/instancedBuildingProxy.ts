import * as THREE from 'three';
import type { CityBuildingInstance } from '../data/buildingTransforms';

export function buildInstancedBuildingProxy(buildings: CityBuildingInstance[]) {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshStandardMaterial({
    roughness: 0.72,
    metalness: 0.02,
    vertexColors: true,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, buildings.length);
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();

  buildings.forEach((building, index) => {
    matrix.compose(
      new THREE.Vector3(building.x, building.height / 2, building.z),
      new THREE.Quaternion(),
      new THREE.Vector3(building.width, building.height, building.depth),
    );

    mesh.setMatrixAt(index, matrix);
    mesh.setColorAt(index, getBuildingColor(building));
  });

  mesh.instanceMatrix.needsUpdate = true;

  if (mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true;
  }

  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.baseColors = buildings.map((building) =>
    color.copy(getBuildingColor(building)).clone(),
  );

  return mesh;
}

export function getBuildingColor(building: CityBuildingInstance) {
  return building.height >= 70
    ? new THREE.Color('#08b9b5')
    : new THREE.Color('#42cfc1');
}
