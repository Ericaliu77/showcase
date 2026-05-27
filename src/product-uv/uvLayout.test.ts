import { describe, expect, it } from 'vitest';
import {
  boxUvFaces,
  createDefaultArtworkLayers,
  getArtworkSummary,
  getFaceAtPoint,
  moveArtworkLayer,
  updateArtworkLayer,
} from './uvLayout';

describe('product UV layout', () => {
  it('maps the packaging box faces into a cross-shaped dieline', () => {
    expect(boxUvFaces.map((face) => face.id)).toEqual([
      'top',
      'left',
      'front',
      'right',
      'back',
      'bottom',
    ]);
    expect(boxUvFaces.find((face) => face.id === 'front')?.rect).toEqual({
      x: 232,
      y: 368,
      width: 416,
      height: 176,
    });
    expect(boxUvFaces.find((face) => face.id === 'back')?.rect).toEqual({
      x: 600,
      y: 576,
      width: 416,
      height: 176,
    });
  });

  it('detects which face contains a canvas point', () => {
    expect(getFaceAtPoint({ x: 430, y: 430 })?.id).toBe('front');
    expect(getFaceAtPoint({ x: 120, y: 430 })?.id).toBe('left');
    expect(getFaceAtPoint({ x: 430, y: 260 })?.id).toBe('top');
    expect(getFaceAtPoint({ x: 18, y: 18 })).toBeNull();
  });
});

describe('artwork layers', () => {
  it('creates default editable layers for the front face', () => {
    const layers = createDefaultArtworkLayers();

    expect(layers).toHaveLength(3);
    expect(layers[0]).toMatchObject({
      id: 'brand-title',
      type: 'text',
      faceId: 'front',
      text: 'YANAN LAB',
    });
    expect(getArtworkSummary(layers)).toEqual({
      textLayers: 2,
      shapeLayers: 1,
      activeFaces: ['front'],
    });
  });

  it('updates an existing layer without mutating the original list', () => {
    const layers = createDefaultArtworkLayers();
    const updated = updateArtworkLayer(layers, 'brand-title', {
      text: 'UV LAB',
      x: 376,
    });

    expect(updated.find((layer) => layer.id === 'brand-title')).toMatchObject({
      text: 'UV LAB',
      x: 376,
    });
    expect(layers.find((layer) => layer.id === 'brand-title')).toMatchObject({
      text: 'YANAN LAB',
      x: 440,
    });
  });

  it('moves a layer by pointer delta without mutating the original list', () => {
    const layers = createDefaultArtworkLayers();
    const moved = moveArtworkLayer(layers, 'brand-title', { dx: -24, dy: 18 });

    expect(moved.find((layer) => layer.id === 'brand-title')).toMatchObject({
      x: 416,
      y: 470,
    });
    expect(layers.find((layer) => layer.id === 'brand-title')).toMatchObject({
      x: 440,
      y: 452,
    });
  });
});
