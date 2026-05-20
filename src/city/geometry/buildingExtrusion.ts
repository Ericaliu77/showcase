import * as THREE from 'three';
import type { CityBuildingInstance } from '../data/buildingTransforms';

type Face = [number, number, number];

export function buildExtrudedBuildingGeometry(buildings: CityBuildingInstance[]) {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const baseColors: number[] = [];
  const buildingIds: number[] = [];

  buildings.forEach((building, buildingIndex) => {
    appendBuilding(
      building,
      buildingIndex,
      positions,
      normals,
      colors,
      baseColors,
      buildingIds,
    );
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute(
    'baseColor',
    new THREE.Float32BufferAttribute(baseColors, 3),
  );
  geometry.setAttribute(
    'buildingId',
    new THREE.Float32BufferAttribute(buildingIds, 1),
  );
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}

function appendBuilding(
  building: CityBuildingInstance,
  buildingIndex: number,
  positions: number[],
  normals: number[],
  colors: number[],
  baseColors: number[],
  buildingIds: number[],
) {
  const footprint = sanitizeFootprint(building.footprint ?? []);

  if (footprint.length < 3) {
    return;
  }

  const contour = ensureClockwise(
    footprint.map((point) => new THREE.Vector2(point.x, point.z)),
  );
  const triangles = THREE.ShapeUtils.triangulateShape(contour, []);
  const palette = getBuildingPalette(building);

  triangles.forEach((triangle) => {
    appendTriangle(
      triangle.map((index) => vectorToPoint(contour[index])),
      building.height,
      new THREE.Vector3(0, 1, 0),
      palette.top,
      buildingIndex,
      positions,
      normals,
      colors,
      baseColors,
      buildingIds,
    );
    appendTriangle(
      triangle.map((index) => vectorToPoint(contour[index])),
      0,
      new THREE.Vector3(0, -1, 0),
      palette.bottom,
      buildingIndex,
      positions,
      normals,
      colors,
      baseColors,
      buildingIds,
    );
  });

  for (let index = 0; index < contour.length; index += 1) {
    const next = (index + 1) % contour.length;
    const a = vectorToPoint(contour[index]);
    const b = vectorToPoint(contour[next]);
    const normal = getSideNormal(a, b);

    appendQuad(
      a,
      b,
      building.height,
      normal,
      palette.sideTop,
      palette.sideBottom,
      buildingIndex,
      positions,
      normals,
      colors,
      baseColors,
      buildingIds,
    );
  }
}

function appendTriangle(
  points: Array<{ x: number; z: number }>,
  y: number,
  normal: THREE.Vector3,
  color: THREE.Color,
  buildingIndex: number,
  positions: number[],
  normals: number[],
  colors: number[],
  baseColors: number[],
  buildingIds: number[],
) {
  const orderedPoints = orientTriangle(points, normal);

  orderedPoints.forEach((point) => {
    positions.push(point.x, y, point.z);
    normals.push(normal.x, normal.y, normal.z);
    colors.push(color.r, color.g, color.b);
    baseColors.push(color.r, color.g, color.b);
    buildingIds.push(buildingIndex);
  });
}

function appendQuad(
  a: { x: number; z: number },
  b: { x: number; z: number },
  height: number,
  normal: THREE.Vector3,
  topColor: THREE.Color,
  bottomColor: THREE.Color,
  buildingIndex: number,
  positions: number[],
  normals: number[],
  colors: number[],
  baseColors: number[],
  buildingIds: number[],
) {
  const vertices = [
    { x: a.x, y: 0, z: a.z, color: bottomColor },
    { x: b.x, y: 0, z: b.z, color: bottomColor },
    { x: a.x, y: height, z: a.z, color: topColor },
    { x: b.x, y: height, z: b.z, color: topColor },
  ];
  const faces: Face[] =
    getTriangleNormal([vertices[0], vertices[1], vertices[2]]).dot(normal) >= 0
      ? [
          [0, 1, 2],
          [2, 1, 3],
        ]
      : [
          [0, 2, 1],
          [2, 3, 1],
        ];

  faces.forEach((face) => {
    face.forEach((index) => {
      const vertex = vertices[index];
      positions.push(vertex.x, vertex.y, vertex.z);
      normals.push(normal.x, normal.y, normal.z);
      colors.push(vertex.color.r, vertex.color.g, vertex.color.b);
      baseColors.push(vertex.color.r, vertex.color.g, vertex.color.b);
      buildingIds.push(buildingIndex);
    });
  });
}

function sanitizeFootprint(points: Array<{ x: number; z: number }>) {
  return points.filter((point, index, list) => {
    const previous = list[index - 1];
    return (
      !previous ||
      Math.abs(previous.x - point.x) > 0.001 ||
      Math.abs(previous.z - point.z) > 0.001
    );
  });
}

function ensureClockwise(points: THREE.Vector2[]) {
  const copy = [...points];
  return THREE.ShapeUtils.isClockWise(copy) ? copy : copy.reverse();
}

function vectorToPoint(vector: THREE.Vector2) {
  return { x: vector.x, z: vector.y };
}

function getSideNormal(a: { x: number; z: number }, b: { x: number; z: number }) {
  const edge = new THREE.Vector3(b.x - a.x, 0, b.z - a.z);
  return new THREE.Vector3(-edge.z, 0, edge.x).normalize();
}

function orientTriangle(
  points: Array<{ x: number; z: number }>,
  expectedNormal: THREE.Vector3,
) {
  return getTriangleNormal(points).dot(expectedNormal) >= 0
    ? points
    : [points[0], points[2], points[1]];
}

function getTriangleNormal(
  points: Array<{ x: number; y?: number; z: number }>,
) {
  const [a, b, c] = points;
  return new THREE.Vector3(b.x - a.x, (b.y ?? 0) - (a.y ?? 0), b.z - a.z)
    .cross(new THREE.Vector3(c.x - a.x, (c.y ?? 0) - (a.y ?? 0), c.z - a.z))
    .normalize();
}

function getBuildingPalette(building: CityBuildingInstance) {
  const isTall = building.height >= 70;

  if (isTall) {
    return {
      top: new THREE.Color('#33f0e5'),
      sideTop: new THREE.Color('#08b9b5'),
      sideBottom: new THREE.Color('#067b7a'),
      bottom: new THREE.Color('#064d4c'),
    };
  }

  return {
    top: new THREE.Color('#9dfff0'),
    sideTop: new THREE.Color('#42cfc1'),
    sideBottom: new THREE.Color('#0b615f'),
    bottom: new THREE.Color('#063b3c'),
  };
}
