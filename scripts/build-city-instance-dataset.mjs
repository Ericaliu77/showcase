import { mkdir, readFile, writeFile } from 'node:fs/promises';

const inputPath =
  process.env.CITY_BUILDING_INPUT ?? 'public/data/city/manhattan-buildings-full.json';
const outputPath =
  process.env.CITY_BUILDING_INSTANCES_OUTPUT ??
  'public/data/city/manhattan-building-instances.json';

const payload = JSON.parse(await readFile(inputPath, 'utf8'));
const buildingFields = [
  'id',
  'name',
  'x',
  'z',
  'width',
  'depth',
  'height',
  'levels',
  'source',
];
const buildings = payload.footprints
  .map((footprint, index) => normalizeBuildingFootprint(footprint, payload, index))
  .map((building) => building && buildingFields.map((field) => building[field]))
  .filter(Boolean);

await mkdir('public/data/city', { recursive: true });
await writeFile(
  outputPath,
  `${JSON.stringify(
    {
      id: `${payload.id}-instances`,
      label: payload.label,
      source: `${payload.source} / precomputed InstancedMesh payload`,
      fetchedAt: payload.fetchedAt,
      bbox: payload.bbox,
      origin: payload.origin,
      totalFootprints: payload.totalFootprints ?? payload.footprints.length,
      buildingFields,
      buildings,
    },
  )}\n`,
);

console.log(`Wrote ${buildings.length} precomputed building instances to ${outputPath}.`);

function normalizeBuildingFootprint(footprint, sourcePayload, index) {
  if (!Array.isArray(footprint.coordinates) || footprint.coordinates.length < 3) {
    return null;
  }

  const projected = footprint.coordinates.map(([lng, lat]) =>
    lngLatToMeters({ lng, lat }, sourcePayload.origin),
  );
  const xs = projected.map((point) => point.x);
  const zs = projected.map((point) => point.z);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);
  const width = Math.max(maxX - minX, 3);
  const depth = Math.max(maxZ - minZ, 3);
  const sourceHeight = Number(footprint.height);
  const levels = Math.max(Number(footprint.levels) || 0, 0);
  const fallbackHeight = Number(sourcePayload.fallbackHeight) || 18;
  const height =
    Number.isFinite(sourceHeight) && sourceHeight > 0
      ? sourceHeight
      : levels > 0
        ? levels * 3.5
        : fallbackHeight + (index % 9) * 2.6;
  const clampedHeight = Math.min(Math.max(height, 6), 520);

  return {
    id: footprint.id,
    name: footprint.name ?? `Building ${index + 1}`,
    x: round((minX + maxX) / 2),
    z: round((minZ + maxZ) / 2),
    width: round(width),
    depth: round(depth),
    height: round(clampedHeight),
    levels: levels || Math.max(Math.round(clampedHeight / 3.5), 1),
    source: footprint.source ?? sourcePayload.source,
  };
}

function lngLatToMeters(point, origin) {
  const metersPerLatitudeDegree = 111_320;
  const latitudeRadians = (origin.lat * Math.PI) / 180;
  const metersPerLongitudeDegree =
    metersPerLatitudeDegree * Math.cos(latitudeRadians);

  return {
    x: (point.lng - origin.lng) * metersPerLongitudeDegree,
    z: -(point.lat - origin.lat) * metersPerLatitudeDegree,
  };
}

function round(value) {
  return Math.round(value * 100) / 100;
}
