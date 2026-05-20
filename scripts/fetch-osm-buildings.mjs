import { writeFile, mkdir } from 'node:fs/promises';

const bbox = {
  south: 40.7105,
  west: -74.012,
  north: 40.713,
  east: -74.008,
};

const query = `
[out:json][timeout:60];
(
  way["building"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
  relation["building"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
);
out body;
>;
out skel qt;
`;

const endpoint =
  process.env.OVERPASS_ENDPOINT ?? 'https://overpass.kumi.systems/api/interpreter';

const response = await fetch(endpoint, {
  method: 'POST',
  headers: {
    accept: 'application/json',
    'accept-language': 'en-US,en;q=0.9',
    'content-type': 'application/x-www-form-urlencoded;charset=UTF-8',
    'user-agent': 'yanan-showcase-city-demo/0.1 (local development)',
  },
  body: `data=${encodeURIComponent(query)}`,
});

if (!response.ok) {
  throw new Error(`Overpass request failed: ${response.status} from ${endpoint}`);
}

const payload = await response.json();
const nodes = new Map();

for (const element of payload.elements) {
  if (element.type === 'node') {
    nodes.set(element.id, [element.lon, element.lat]);
  }
}

const footprints = payload.elements
  .filter((element) => element.type === 'way' && element.tags?.building)
  .map((way) => {
    const coordinates = way.nodes
      .map((nodeId) => nodes.get(nodeId))
      .filter(Boolean);

    return {
      id: `osm-way-${way.id}`,
      name: way.tags.name,
      coordinates,
      height: parseNumber(way.tags.height),
      levels: parseNumber(way.tags['building:levels']),
      source: 'OpenStreetMap',
    };
  })
  .filter((footprint) => footprint.coordinates.length >= 4);

const output = {
  id: 'lower-manhattan-osm-buildings',
  label: 'Lower Manhattan OSM Buildings',
  source: 'OpenStreetMap via Overpass API',
  fetchedAt: new Date().toISOString(),
  bbox,
  origin: {
    lng: (bbox.west + bbox.east) / 2,
    lat: (bbox.south + bbox.north) / 2,
  },
  fallbackHeight: 22,
  footprints,
};

await mkdir('public/data/city', { recursive: true });
await writeFile(
  'public/data/city/lower-manhattan-buildings.json',
  `${JSON.stringify(output, null, 2)}\n`,
);

console.log(`Wrote ${footprints.length} building footprints.`);

function parseNumber(value) {
  if (!value) {
    return undefined;
  }

  const normalized = String(value).replace(/[^\d.]/g, '');
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}
