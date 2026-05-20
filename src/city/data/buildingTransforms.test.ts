import { describe, expect, it } from 'vitest';
import {
  lngLatToMeters,
  normalizeBuildingFootprints,
  type BuildingFootprint,
} from './buildingTransforms';

describe('lngLatToMeters', () => {
  it('projects longitude and latitude offsets around an origin into local meters', () => {
    const origin = { lng: -74, lat: 40.7 };
    const projected = lngLatToMeters({ lng: -73.999, lat: 40.701 }, origin);

    expect(projected.x).toBeGreaterThan(80);
    expect(projected.x).toBeLessThan(90);
    expect(projected.z).toBeLessThan(-110);
    expect(projected.z).toBeGreaterThan(-112);
  });
});

describe('normalizeBuildingFootprints', () => {
  it('converts footprint polygons into local building dimensions', () => {
    const footprints: BuildingFootprint[] = [
      {
        id: 'b-1',
        name: 'Demo Tower',
        coordinates: [
          [-74.0001, 40.7],
          [-74, 40.7],
          [-74, 40.7001],
          [-74.0001, 40.7001],
          [-74.0001, 40.7],
        ],
        height: 72,
        levels: 18,
      },
    ];

    const [building] = normalizeBuildingFootprints(footprints, {
      origin: { lng: -74.00005, lat: 40.70005 },
      fallbackHeight: 24,
    });

    expect(building.id).toBe('b-1');
    expect(building.name).toBe('Demo Tower');
    expect(building.height).toBe(72);
    expect(building.width).toBeGreaterThan(8);
    expect(building.depth).toBeGreaterThan(10);
    expect(building.footprint).toHaveLength(4);
    expect(Math.abs(building.x)).toBeLessThan(0.5);
    expect(Math.abs(building.z)).toBeLessThan(0.5);
  });

  it('uses building levels when explicit height is missing', () => {
    const footprints: BuildingFootprint[] = [
      {
        id: 'b-2',
        coordinates: [
          [-74.0001, 40.7],
          [-74, 40.7],
          [-74, 40.7001],
          [-74.0001, 40.7001],
          [-74.0001, 40.7],
        ],
        levels: 6,
      },
    ];

    const [building] = normalizeBuildingFootprints(footprints, {
      origin: { lng: -74, lat: 40.7 },
      fallbackHeight: 20,
    });

    expect(building.height).toBe(21);
  });

  it('keeps real high-rise heights for Manhattan-scale building data', () => {
    const footprints: BuildingFootprint[] = [
      {
        id: 'b-tall',
        coordinates: [
          [-74.0001, 40.7],
          [-74, 40.7],
          [-74, 40.7001],
          [-74.0001, 40.7001],
          [-74.0001, 40.7],
        ],
        height: 435,
      },
    ];

    const [building] = normalizeBuildingFootprints(footprints, {
      origin: { lng: -74, lat: 40.7 },
      fallbackHeight: 20,
    });

    expect(building.height).toBe(435);
  });

  it('falls back to deterministic varied heights when source height is missing', () => {
    const footprints: BuildingFootprint[] = Array.from({ length: 3 }, (_, index) => ({
      id: `b-${index + 3}`,
      coordinates: [
        [-74.0001, 40.7],
        [-74, 40.7],
        [-74, 40.7001],
        [-74.0001, 40.7001],
        [-74.0001, 40.7],
      ],
    }));

    const buildings = normalizeBuildingFootprints(footprints, {
      origin: { lng: -74, lat: 40.7 },
      fallbackHeight: 20,
    });

    expect(buildings.map((building) => building.height)).toEqual([
      20,
      22.6,
      25.2,
    ]);
  });
});
