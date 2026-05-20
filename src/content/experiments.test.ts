import { describe, expect, test } from 'vitest';
import { experiments } from './experiments';

describe('experiments registry', () => {
  test('registers the planned portfolio demo pages with lab routes', () => {
    const expectedDemoIds = [
      'scroll-scene-director',
      'gpgpu-particles',
      'postprocessing-playground',
    ];

    for (const id of expectedDemoIds) {
      const experiment = experiments.find((entry) => entry.id === id);

      expect(experiment, id).toBeDefined();
      expect(experiment?.href).toBe(`/lab/${id}`);
      expect(experiment?.renderer).toBe('raw-three');
    }
  });

  test('provides gallery preview metadata for each lab slot', () => {
    for (const experiment of experiments) {
      expect(experiment.preview.title).toBeTruthy();
      expect(experiment.preview.tone).toMatch(/^#/);
      expect(experiment.preview.pattern).toBeTruthy();
      expect(experiment.preview.size).toMatch(/^(tall|standard|wide)$/);
    }
  });
});
