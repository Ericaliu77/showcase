import { mkdir, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const bbox = {
  south: 40.7,
  west: -74.02,
  north: 40.765,
  east: -73.965,
};

const endpoint =
  'https://services2.arcgis.com/IsDCghZ73NgoYoz5/ArcGIS/rest/services/NYC_Building_Footprint/FeatureServer/0/query';
const pageSize = 2000;
const maxFootprints = Number(process.env.CITY_BUILDING_LIMIT ?? 24000);
const renderFootprints = Number(process.env.CITY_BUILDING_RENDER_LIMIT ?? 21626);
const outputPath = 'public/data/city/manhattan-buildings.json';
const fullOutputPath = 'public/data/city/manhattan-buildings-full.json';

const geojson = await fetchAllPages();
const footprints = geojson.features
  .flatMap((feature) => toFootprints(feature))
  .slice(0, maxFootprints);

const output = {
  id: 'manhattan-nyc-building-footprints',
  label: 'Manhattan Building Footprints',
  source: 'NYC Building Footprints via ArcGIS REST',
  fetchedAt: new Date().toISOString(),
  bbox,
  origin: {
    lng: (bbox.west + bbox.east) / 2,
    lat: (bbox.south + bbox.north) / 2,
  },
  fallbackHeight: 18,
  totalFootprints: footprints.length,
  footprints,
};

await mkdir('public/data/city', { recursive: true });
await writeFile(fullOutputPath, `${JSON.stringify(output, null, 2)}\n`);
await writeFile(
  outputPath,
  `${JSON.stringify(
    {
      ...output,
      footprints: footprints.slice(0, renderFootprints),
    },
    null,
    2,
  )}\n`,
);

console.log(`Wrote ${footprints.length} building footprints to ${fullOutputPath}.`);
console.log(
  `Wrote ${Math.min(footprints.length, renderFootprints)} render footprints to ${outputPath}.`,
);
const { stdout } = await execFileAsync(process.execPath, [
  'scripts/build-city-instance-dataset.mjs',
]);
console.log(stdout.trim());

async function fetchAllPages() {
  const features = [];

  for (let offset = 0; offset < maxFootprints; offset += pageSize) {
    const page = await fetchPage(offset);
    const pageFeatures = Array.isArray(page.features) ? page.features : [];

    features.push(...pageFeatures);
    console.log(`Fetched ${features.length} raw NYC building features...`);

    if (pageFeatures.length < pageSize || page.properties?.exceededTransferLimit !== true) {
      break;
    }
  }

  return { type: 'FeatureCollection', features };
}

async function fetchPage(offset) {
  const params = new URLSearchParams({
    where: '1=1',
    outFields:
      'FID,NAME,BIN,HEIGHTROOF,GROUNDELEV,CNSTRCT_YR,GEOMSOURCE,Shape__Area',
    geometry: `${bbox.west},${bbox.south},${bbox.east},${bbox.north}`,
    geometryType: 'esriGeometryEnvelope',
    inSR: '4326',
    outSR: '4326',
    spatialRel: 'esriSpatialRelIntersects',
    returnGeometry: 'true',
    orderByFields: 'FID',
    resultOffset: String(offset),
    resultRecordCount: String(pageSize),
    f: 'geojson',
  });

  const response = await fetch(`${endpoint}?${params}`, {
    headers: {
      accept: 'application/geo+json,application/json',
      'user-agent': 'yanan-showcase-city-demo/0.2 (local development)',
    },
  });

  if (!response.ok) {
    throw new Error(
      `NYC building footprint request failed at offset ${offset}: ${response.status}`,
    );
  }

  const payload = await response.json();

  if (payload.error) {
    throw new Error(
      `NYC building footprint request failed at offset ${offset}: ${payload.error.message}`,
    );
  }

  return payload;
}

function toFootprints(feature) {
  const geometry = feature.geometry;
  const properties = feature.properties ?? {};

  if (geometry?.type === 'Polygon') {
    return ringToFootprint(geometry.coordinates?.[0], properties, 0);
  }

  if (geometry?.type === 'MultiPolygon') {
    return geometry.coordinates.flatMap((polygon, index) =>
      ringToFootprint(polygon?.[0], properties, index),
    );
  }

  return [];
}

function ringToFootprint(ring, properties, polygonIndex) {
  if (!Array.isArray(ring) || ring.length < 4) {
    return [];
  }

  const idBase = properties.FID ?? properties.BIN ?? crypto.randomUUID();
  const height = toMeters(properties.HEIGHTROOF);
  const levels = height ? Math.max(Math.round(height / 3.5), 1) : undefined;
  const year =
    Number.isFinite(properties.CNSTRCT_YR) && properties.CNSTRCT_YR > 0
      ? `, ${properties.CNSTRCT_YR}`
      : '';

  return [
    {
      id: `nyc-bfp-${idBase}-${polygonIndex}`,
      name:
        typeof properties.NAME === 'string' && properties.NAME.trim()
          ? properties.NAME.trim()
          : `BIN ${properties.BIN ?? idBase}${year}`,
      coordinates: ring.map(([lng, lat]) => [lng, lat]),
      height,
      levels,
      source: properties.GEOMSOURCE
        ? `NYC Building Footprints / ${properties.GEOMSOURCE}`
        : 'NYC Building Footprints',
    },
  ];
}

function toMeters(value) {
  const feet = Number(value);

  if (!Number.isFinite(feet) || feet <= 0) {
    return undefined;
  }

  return feet * 0.3048;
}
