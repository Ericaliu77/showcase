import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadCityDataset } from './loadCityDataset';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadCityDataset', () => {
  it('loads precomputed building instances without requiring raw footprints', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            id: 'compact-manhattan',
            label: 'Compact Manhattan',
            source: 'Precomputed test source',
            fetchedAt: '2026-05-17T00:00:00.000Z',
            origin: { lng: -73.99, lat: 40.73 },
            totalFootprints: 2,
            buildings: [
              {
                id: 'a',
                name: 'A',
                x: 12,
                z: -8,
                width: 18,
                depth: 10,
                height: 42,
                levels: 12,
                source: 'Test',
              },
              {
                id: 'b',
                name: 'B',
                x: -4,
                z: 6,
                width: 8,
                depth: 6,
                height: 21,
                levels: 6,
                source: 'Test',
              },
            ],
          }),
        ),
      ),
    );

    const dataset = await loadCityDataset('/compact.json');

    expect(dataset.buildings).toHaveLength(2);
    expect(dataset.buildings[0]).toMatchObject({
      id: 'a',
      x: 12,
      z: -8,
      width: 18,
      depth: 10,
      height: 42,
    });
    expect(dataset.totalFootprints).toBe(2);
  });

  it('loads packed building instance tuples for the runtime render path', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            id: 'packed-manhattan',
            label: 'Packed Manhattan',
            source: 'Packed test source',
            fetchedAt: '2026-05-17T00:00:00.000Z',
            origin: { lng: -73.99, lat: 40.73 },
            totalFootprints: 1,
            buildingFields: [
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
            buildings: [['packed-a', 'Packed A', 1, 2, 3, 4, 5, 2, 'Packed']],
          }),
        ),
      ),
    );

    const dataset = await loadCityDataset('/packed.json');

    expect(dataset.buildings).toEqual([
      {
        id: 'packed-a',
        name: 'Packed A',
        x: 1,
        z: 2,
        width: 3,
        depth: 4,
        height: 5,
        levels: 2,
        source: 'Packed',
      },
    ]);
  });
});
