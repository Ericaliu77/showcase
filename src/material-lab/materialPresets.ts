export type MaterialPresetId =
  | 'original'
  | 'standard'
  | 'physical-clearcoat'
  | 'physical-transmission'
  | 'toon'
  | 'normal'
  | 'matcap';

export type TexturePresetId =
  | 'none'
  | 'checker'
  | 'stripes'
  | 'milk-label'
  | 'flake-normal'
  | 'external-pbr';

export type BackgroundPresetId = 'studio' | 'warm-grid' | 'dark-room';
export type LightPresetId = 'side-gloss' | 'back-rim' | 'texture-check' | 'studio';

export type MaterialPreset = {
  id: MaterialPresetId;
  label: string;
  shortName: string;
  family:
    | 'Imported PBR'
    | 'MeshStandardMaterial'
    | 'MeshPhysicalMaterial'
    | 'MeshToonMaterial'
    | 'MeshNormalMaterial'
    | 'MeshMatcapMaterial';
  description: string;
};

export type TexturePreset = {
  id: TexturePresetId;
  label: string;
  description: string;
};

export type BackgroundPreset = {
  id: BackgroundPresetId;
  label: string;
  description: string;
};

export type SceneLightSettings = {
  key: number;
  fill: number;
  rim: number;
};

export type LightPreset = {
  id: LightPresetId;
  label: string;
  description: string;
  settings: SceneLightSettings;
};

export const materialPresets: MaterialPreset[] = [
  {
    id: 'original',
    label: 'Original',
    shortName: 'PBR source',
    family: 'Imported PBR',
    description: 'Use the imported milk carton model with its PBR texture set.',
  },
  {
    id: 'standard',
    label: 'Standard',
    shortName: 'Standard',
    family: 'MeshStandardMaterial',
    description: 'PBR baseline for roughness, metalness, and texture maps.',
  },
  {
    id: 'physical-clearcoat',
    label: 'Clearcoat',
    shortName: 'Physical',
    family: 'MeshPhysicalMaterial',
    description: 'Glossy coated-cardboard look using clearcoat controls.',
  },
  {
    id: 'physical-transmission',
    label: 'Translucent',
    shortName: 'Physical',
    family: 'MeshPhysicalMaterial',
    description: 'Milky plastic or waxed packaging with transmission and thickness.',
  },
  {
    id: 'toon',
    label: 'Toon',
    shortName: 'Toon',
    family: 'MeshToonMaterial',
    description: 'Flat stepped lighting for stylized material comparison.',
  },
  {
    id: 'normal',
    label: 'Normal',
    shortName: 'Debug',
    family: 'MeshNormalMaterial',
    description: 'Geometry normal debug view for inspecting model surface direction.',
  },
  {
    id: 'matcap',
    label: 'Matcap',
    shortName: 'Matcap',
    family: 'MeshMatcapMaterial',
    description: 'Matcap-style baked lighting similar to common model previews.',
  },
];

export const texturePresets: TexturePreset[] = [
  {
    id: 'none',
    label: 'No map',
    description: 'Material color only.',
  },
  {
    id: 'checker',
    label: 'Checker',
    description: 'UV scale and distortion inspection pattern.',
  },
  {
    id: 'stripes',
    label: 'Stripes',
    description: 'Directional texture for reading seams and orientation.',
  },
  {
    id: 'milk-label',
    label: 'Milk label',
    description: 'Temporary procedural product label map.',
  },
  {
    id: 'flake-normal',
    label: 'Flake normal',
    description: 'Three.js examples FlakesTexture used as a normal map.',
  },
  {
    id: 'external-pbr',
    label: 'PBR maps',
    description: 'Imported milk carton albedo, normal, AO, metal, and roughness maps.',
  },
];

export const backgroundPresets: BackgroundPreset[] = [
  {
    id: 'dark-room',
    label: 'Dark room',
    description: 'High-contrast black room for reflective materials.',
  },
  {
    id: 'studio',
    label: 'Studio',
    description: 'Neutral room environment from Three.js examples.',
  },
  {
    id: 'warm-grid',
    label: 'Warm grid',
    description: 'Warm showcase floor with soft colored lights.',
  },
];

export const lightPresets: LightPreset[] = [
  {
    id: 'side-gloss',
    label: 'Side gloss',
    description: 'Strong side key light that reveals clearcoat and roughness.',
    settings: {
      key: 4.8,
      fill: 0.45,
      rim: 1.35,
    },
  },
  {
    id: 'back-rim',
    label: 'Back rim',
    description: 'Rim-heavy setup for silhouettes, transmission, and edges.',
    settings: {
      key: 1.6,
      fill: 0.35,
      rim: 3.8,
    },
  },
  {
    id: 'texture-check',
    label: 'Texture check',
    description: 'Balanced white light for inspecting labels and texture maps.',
    settings: {
      key: 3.2,
      fill: 1.2,
      rim: 0.7,
    },
  },
  {
    id: 'studio',
    label: 'Studio',
    description: 'Soft preview lighting for general model inspection.',
    settings: {
      key: 2.6,
      fill: 1.8,
      rim: 0.9,
    },
  },
];

export function getDefaultMaterialPreset() {
  return materialPresets[0];
}

export function getDefaultLightPreset() {
  return lightPresets[0];
}
