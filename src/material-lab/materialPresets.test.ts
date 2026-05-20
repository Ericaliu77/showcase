import { describe, expect, it } from 'vitest';
import {
  backgroundPresets,
  getDefaultMaterialPreset,
  getDefaultLightPreset,
  lightPresets,
  materialPresets,
  texturePresets,
} from './materialPresets';

describe('material lab presets', () => {
  it('exposes stable defaults for material, texture, and background controls', () => {
    expect(getDefaultMaterialPreset().id).toBe('original');
    expect(getDefaultLightPreset().id).toBe('side-gloss');
    expect(texturePresets[0]?.id).toBe('none');
    expect(backgroundPresets[0]?.id).toBe('dark-room');
  });

  it('keeps preset ids unique for UI control state', () => {
    [
      materialPresets.map((preset) => preset.id),
      texturePresets.map((preset) => preset.id),
      backgroundPresets.map((preset) => preset.id),
      lightPresets.map((preset) => preset.id),
    ].forEach((ids) => {
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  it('includes common Three.js material families for comparison', () => {
    expect(materialPresets.map((preset) => preset.family)).toEqual(
      expect.arrayContaining([
        'MeshStandardMaterial',
        'MeshPhysicalMaterial',
        'MeshToonMaterial',
        'MeshNormalMaterial',
        'MeshMatcapMaterial',
      ]),
    );
  });

  it('includes lighting presets that expose PBR differences', () => {
    expect(lightPresets.map((preset) => preset.id)).toEqual([
      'side-gloss',
      'back-rim',
      'texture-check',
      'studio',
    ]);
  });
});
