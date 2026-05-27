export type LookDevPresetId =
  | 'product-dark'
  | 'studio-neutral'
  | 'texture-check'
  | 'white-model'
  | 'rim-highlight';

export type LookDevBackgroundId = 'dark-room' | 'studio' | 'warm-grid' | 'white-check';
export type LookDevEnvironmentId = 'room' | 'none';
export type LookDevLightId = 'key' | 'fill' | 'rim';
export type LookDevLightType = 'directional' | 'point' | 'spot';

export type LookDevLightSettings = {
  enabled: boolean;
  type: LookDevLightType;
  intensity: number;
  color: string;
  position: [number, number, number];
  distance: number;
  decay: number;
  angle: number;
  penumbra: number;
};

export type LookDevHelperSettings = {
  lightMarkers: boolean;
  nativeLightHelpers: boolean;
  axes: boolean;
  boundingBox: boolean;
};

export type LookDevState = {
  background: LookDevBackgroundId;
  environment: LookDevEnvironmentId;
  exposure: number;
  performanceMode: boolean;
  helpers: LookDevHelperSettings;
  lights: Record<LookDevLightId, LookDevLightSettings>;
};

export type LookDevBackgroundPreset = {
  id: LookDevBackgroundId;
  label: string;
  description: string;
};

export type LookDevPreset = {
  id: LookDevPresetId;
  label: string;
  shortLabel: string;
  workflow: 'Product render' | 'Texture QA' | 'White model' | 'Rim study';
  description: string;
  state: LookDevState;
};

export const lookDevBackgrounds: LookDevBackgroundPreset[] = [
  {
    id: 'dark-room',
    label: 'Dark room',
    description: 'High-contrast background for white models, gloss, and silhouettes.',
  },
  {
    id: 'studio',
    label: 'Studio',
    description: 'Neutral Three.js RoomEnvironment preview for general model viewing.',
  },
  {
    id: 'warm-grid',
    label: 'Warm grid',
    description: 'Warm floor and grid for checking scale, grounding, and shadows.',
  },
  {
    id: 'white-check',
    label: 'White check',
    description: 'Light background for inspecting dark materials and edge contrast.',
  },
];

const baseLights: Record<LookDevLightId, LookDevLightSettings> = {
  key: {
    enabled: true,
    type: 'directional',
    intensity: 4.8,
    color: '#ffffff',
    position: [-3.4, 4.2, 3.2],
    distance: 0,
    decay: 2,
    angle: 0.48,
    penumbra: 0.35,
  },
  fill: {
    enabled: true,
    type: 'point',
    intensity: 0.45,
    color: '#8ddcff',
    position: [3.1, 2, 2.7],
    distance: 8,
    decay: 2,
    angle: 0.62,
    penumbra: 0.45,
  },
  rim: {
    enabled: true,
    type: 'spot',
    intensity: 1.35,
    color: '#ff8a4e',
    position: [0.8, 3.4, -3.6],
    distance: 10,
    decay: 2,
    angle: 0.62,
    penumbra: 0.45,
  },
};

type LookDevStateOverrides = Partial<Omit<LookDevState, 'lights'>> & {
  lights?: Partial<Record<LookDevLightId, Partial<LookDevLightSettings>>>;
};

function state(overrides: LookDevStateOverrides): LookDevState {
  const lightOverrides = overrides.lights;
  return {
    background: 'dark-room',
    environment: 'room',
    exposure: 1,
    performanceMode: true,
    helpers: {
      lightMarkers: false,
      nativeLightHelpers: false,
      axes: false,
      boundingBox: false,
    },
    ...overrides,
    lights: {
      key: { ...baseLights.key, ...lightOverrides?.key },
      fill: { ...baseLights.fill, ...lightOverrides?.fill },
      rim: { ...baseLights.rim, ...lightOverrides?.rim },
    },
  };
}

export const lookDevPresets: LookDevPreset[] = [
  {
    id: 'product-dark',
    label: 'Product dark',
    shortLabel: 'Product',
    workflow: 'Product render',
    description: 'Dark room, side gloss, and warm rim light for pale product packaging.',
    state: state({}),
  },
  {
    id: 'studio-neutral',
    label: 'Studio neutral',
    shortLabel: 'Studio',
    workflow: 'Product render',
    description: 'Balanced neutral preview for model inspection and screenshots.',
    state: state({
      background: 'studio',
      exposure: 1.05,
      lights: {
        key: { intensity: 2.6 },
        fill: { intensity: 1.8 },
        rim: { intensity: 0.9 },
      },
    }),
  },
  {
    id: 'texture-check',
    label: 'Texture check',
    shortLabel: 'Texture',
    workflow: 'Texture QA',
    description: 'Even white light that makes labels, UV alignment, and maps easier to inspect.',
    state: state({
      background: 'warm-grid',
      environment: 'none',
      exposure: 1,
      lights: {
        key: { intensity: 3.2, color: '#ffffff' },
        fill: { intensity: 1.2, color: '#ffffff' },
        rim: { intensity: 0.7, color: '#ffffff' },
      },
    }),
  },
  {
    id: 'white-model',
    label: 'White model',
    shortLabel: 'White',
    workflow: 'White model',
    description: 'Dark background and stronger rim light for untextured white assets.',
    state: state({
      background: 'dark-room',
      exposure: 0.95,
      lights: {
        key: { intensity: 3.4 },
        fill: { intensity: 0.3 },
        rim: { intensity: 2.7 },
      },
    }),
  },
  {
    id: 'rim-highlight',
    label: 'Rim highlight',
    shortLabel: 'Rim',
    workflow: 'Rim study',
    description: 'Back-heavy lighting for silhouettes, translucent materials, and edge shape.',
    state: state({
      background: 'dark-room',
      exposure: 1,
      lights: {
        key: { intensity: 1.6 },
        fill: { intensity: 0.35 },
        rim: { intensity: 3.8 },
      },
    }),
  },
];

export function cloneLookDevState(stateToClone: LookDevState): LookDevState {
  return {
    ...stateToClone,
    helpers: { ...stateToClone.helpers },
    lights: {
      key: { ...stateToClone.lights.key },
      fill: { ...stateToClone.lights.fill },
      rim: { ...stateToClone.lights.rim },
    },
  };
}

export function getDefaultLookDevPreset() {
  return lookDevPresets[0];
}

export function getDefaultLookDevState() {
  return cloneLookDevState(getDefaultLookDevPreset().state);
}
