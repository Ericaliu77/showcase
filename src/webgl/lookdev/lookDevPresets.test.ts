import { describe, expect, it } from 'vitest';
import {
  getDefaultLookDevPreset,
  lookDevPresets,
  type LookDevLightId,
} from './lookDevPresets';

describe('look dev presets', () => {
  it('exposes a dark product preset as the global default', () => {
    expect(getDefaultLookDevPreset().id).toBe('product-dark');
  });

  it('keeps preset ids unique for reusable look-dev panels', () => {
    const ids = lookDevPresets.map((preset) => preset.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('defines every controllable light for each preset', () => {
    const requiredLights: LookDevLightId[] = ['key', 'fill', 'rim'];

    lookDevPresets.forEach((preset) => {
      requiredLights.forEach((lightId) => {
        expect(preset.state.lights[lightId]).toEqual(
          expect.objectContaining({
            enabled: expect.any(Boolean),
            type: expect.stringMatching(/^(directional|point|spot)$/),
            intensity: expect.any(Number),
            color: expect.any(String),
            position: expect.arrayContaining([
              expect.any(Number),
              expect.any(Number),
              expect.any(Number),
            ]),
          }),
        );
      });
    });
  });

  it('keeps type-specific light parameters available for teaching controls', () => {
    lookDevPresets.forEach((preset) => {
      Object.values(preset.state.lights).forEach((light) => {
        expect(light.distance).toEqual(expect.any(Number));
        expect(light.decay).toEqual(expect.any(Number));
        expect(light.angle).toEqual(expect.any(Number));
        expect(light.penumbra).toEqual(expect.any(Number));
      });
    });
  });

  it('defaults to performance-friendly helper visibility', () => {
    expect(getDefaultLookDevPreset().state.performanceMode).toBe(true);
    expect(getDefaultLookDevPreset().state.helpers).toEqual({
      lightMarkers: false,
      nativeLightHelpers: false,
      axes: false,
      boundingBox: false,
    });
  });

  it('includes presets for product, inspection, white-model, and rim workflows', () => {
    expect(lookDevPresets.map((preset) => preset.workflow)).toEqual(
      expect.arrayContaining(['Product render', 'Texture QA', 'White model', 'Rim study']),
    );
  });
});
