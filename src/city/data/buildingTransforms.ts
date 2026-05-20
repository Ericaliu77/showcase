export type LngLat = {
  lng: number;
  lat: number;
};

export type BuildingFootprint = {
  id: string;
  name?: string;
  coordinates: [number, number][];
  height?: number;
  levels?: number;
  source?: string;
};

export type CityBuildingInstance = {
  id: string;
  name: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  levels: number;
  source: string;
  footprint?: Array<{ x: number; z: number }>;
};

export type NormalizeOptions = {
  origin: LngLat;
  fallbackHeight: number;
};

const metersPerLatitudeDegree = 111_320;

export function lngLatToMeters(point: LngLat, origin: LngLat) {
  const latitudeRadians = (origin.lat * Math.PI) / 180;
  const metersPerLongitudeDegree =
    metersPerLatitudeDegree * Math.cos(latitudeRadians);

  return {
    x: (point.lng - origin.lng) * metersPerLongitudeDegree,
    z: -(point.lat - origin.lat) * metersPerLatitudeDegree,
  };
}

export function normalizeBuildingFootprints(
  footprints: BuildingFootprint[],
  options: NormalizeOptions,
): CityBuildingInstance[] {
  return footprints
    .map((footprint, index) =>
      normalizeBuildingFootprint(footprint, options, index),
    )
    .filter((building): building is CityBuildingInstance => Boolean(building));
}

function normalizeBuildingFootprint(
  footprint: BuildingFootprint,
  options: NormalizeOptions,
  index: number,
): CityBuildingInstance | null {
  if (footprint.coordinates.length < 3) {
    return null;
  }

  const projected = footprint.coordinates.map(([lng, lat]) =>
    lngLatToMeters({ lng, lat }, options.origin),
  );
  const xs = projected.map((point) => point.x);
  const zs = projected.map((point) => point.z);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);
  const width = Math.max(maxX - minX, 3);
  const depth = Math.max(maxZ - minZ, 3);
  const levels = Math.max(footprint.levels ?? 0, 0);
  const height =
    footprint.height && footprint.height > 0
      ? footprint.height
      : levels > 0
        ? levels * 3.5
        : options.fallbackHeight + (index % 9) * 2.6;

  return {
    id: footprint.id,
    name: footprint.name ?? `Building ${index + 1}`,
    x: (minX + maxX) / 2,
    z: (minZ + maxZ) / 2,
    width,
    depth,
    height: Math.min(Math.max(height, 6), 520),
    levels: levels || Math.max(Math.round(height / 3.5), 1),
    source: footprint.source ?? 'OpenStreetMap',
    footprint: removeClosingPoint(projected),
  };
}

function removeClosingPoint(points: Array<{ x: number; z: number }>) {
  if (points.length < 2) {
    return points;
  }

  const first = points[0];
  const last = points[points.length - 1];

  if (Math.abs(first.x - last.x) < 0.001 && Math.abs(first.z - last.z) < 0.001) {
    return points.slice(0, -1);
  }

  return points;
}
