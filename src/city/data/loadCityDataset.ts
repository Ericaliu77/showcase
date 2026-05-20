import {
  normalizeBuildingFootprints,
  type BuildingFootprint,
  type CityBuildingInstance,
  type LngLat,
} from './buildingTransforms';

export type CityDatasetPayload = {
  id: string;
  label: string;
  source: string;
  fetchedAt: string;
  origin: LngLat;
  fallbackHeight?: number;
  totalFootprints?: number;
  footprints?: BuildingFootprint[];
  buildingFields?: BuildingField[];
  buildings?: Array<PrecomputedBuildingInstance | PackedBuildingInstance>;
};

type PrecomputedBuildingInstance = Omit<CityBuildingInstance, 'footprint'> & {
  source?: string;
};
type BuildingField =
  | 'id'
  | 'name'
  | 'x'
  | 'z'
  | 'width'
  | 'depth'
  | 'height'
  | 'levels'
  | 'source';
type PackedBuildingInstance = [
  id: string,
  name: string,
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  levels: number,
  source?: string,
];

export type LoadedCityDataset = {
  id: string;
  label: string;
  source: string;
  fetchedAt: string;
  origin: LngLat;
  buildings: CityBuildingInstance[];
  totalFootprints: number;
};

export async function loadCityDataset(
  url = '/data/city/manhattan-building-instances.json',
): Promise<LoadedCityDataset> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to load city dataset: ${response.status}`);
  }

  const payload = (await response.json()) as CityDatasetPayload;
  const buildings = payload.buildings
    ? hydratePrecomputedBuildings(
        payload.buildings,
        payload.source,
        payload.buildingFields,
      )
    : normalizeBuildingFootprints(payload.footprints ?? [], {
        origin: payload.origin,
        fallbackHeight: payload.fallbackHeight ?? 18,
      });

  return {
    id: payload.id,
    label: payload.label,
    source: payload.source,
    fetchedAt: payload.fetchedAt,
    origin: payload.origin,
    buildings,
    totalFootprints:
      payload.totalFootprints ?? payload.footprints?.length ?? buildings.length,
  };
}

function hydratePrecomputedBuildings(
  buildings: Array<PrecomputedBuildingInstance | PackedBuildingInstance>,
  fallbackSource: string,
  fields?: BuildingField[],
): CityBuildingInstance[] {
  return buildings.map((building) => {
    const normalized = Array.isArray(building)
      ? unpackBuilding(building, fields)
      : building;

    return {
      ...normalized,
      source: normalized.source ?? fallbackSource,
    };
  });
}

function unpackBuilding(
  building: PackedBuildingInstance,
  fields: BuildingField[] = [
    'id',
    'name',
    'x',
    'z',
    'width',
    'depth',
    'height',
    'levels',
    'source',
  ],
): PrecomputedBuildingInstance {
  return fields.reduce<Partial<PrecomputedBuildingInstance>>(
    (instance, field, index) => ({
      ...instance,
      [field]: building[index],
    }),
    {},
  ) as PrecomputedBuildingInstance;
}
