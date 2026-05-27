export type ProductUvFaceId = 'top' | 'left' | 'front' | 'right' | 'back' | 'bottom';

export type UvRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ProductUvFace = {
  id: ProductUvFaceId;
  label: string;
  rect: UvRect;
};

export type ArtworkLayerBase = {
  id: string;
  faceId: ProductUvFaceId;
  x: number;
  y: number;
  rotation: number;
  color: string;
};

export type TextArtworkLayer = ArtworkLayerBase & {
  type: 'text';
  text: string;
  fontSize: number;
  weight: number;
};

export type ShapeArtworkLayer = ArtworkLayerBase & {
  type: 'shape';
  width: number;
  height: number;
  radius: number;
};

export type ArtworkLayer = TextArtworkLayer | ShapeArtworkLayer;

export type CanvasPoint = {
  x: number;
  y: number;
};

export type CanvasDelta = {
  dx: number;
  dy: number;
};

export const UV_CANVAS_SIZE = 1024;

export const boxUvFaces: ProductUvFace[] = [
  {
    id: 'top',
    label: 'Top',
    rect: { x: 232, y: 192, width: 416, height: 144 },
  },
  {
    id: 'left',
    label: 'Left',
    rect: { x: 56, y: 368, width: 144, height: 176 },
  },
  {
    id: 'front',
    label: 'Front',
    rect: { x: 232, y: 368, width: 416, height: 176 },
  },
  {
    id: 'right',
    label: 'Right',
    rect: { x: 680, y: 368, width: 144, height: 176 },
  },
  {
    id: 'back',
    label: 'Back',
    rect: { x: 600, y: 576, width: 416, height: 176 },
  },
  {
    id: 'bottom',
    label: 'Bottom',
    rect: { x: 232, y: 576, width: 336, height: 144 },
  },
];

export function getFaceAtPoint(point: CanvasPoint) {
  return (
    boxUvFaces.find((face) => {
      const { rect } = face;

      return (
        point.x >= rect.x &&
        point.x <= rect.x + rect.width &&
        point.y >= rect.y &&
        point.y <= rect.y + rect.height
      );
    }) ?? null
  );
}

export function createDefaultArtworkLayers(): ArtworkLayer[] {
  return [
    {
      id: 'brand-title',
      type: 'text',
      faceId: 'front',
      text: 'YANAN LAB',
      x: 440,
      y: 452,
      rotation: 0,
      color: '#171717',
      fontSize: 44,
      weight: 800,
    },
    {
      id: 'front-band',
      type: 'shape',
      faceId: 'front',
      x: 440,
      y: 494,
      rotation: 0,
      color: '#ff6b2b',
      width: 220,
      height: 28,
      radius: 18,
    },
    {
      id: 'micro-copy',
      type: 'text',
      faceId: 'front',
      text: 'CANVAS TEXTURE',
      x: 440,
      y: 530,
      rotation: 0,
      color: '#4a4a4a',
      fontSize: 16,
      weight: 700,
    },
  ];
}

export function updateArtworkLayer(
  layers: ArtworkLayer[],
  id: string,
  patch: Partial<ArtworkLayer>,
) {
  return layers.map((layer) =>
    layer.id === id
      ? ({
          ...layer,
          ...patch,
        } as ArtworkLayer)
      : layer,
  );
}

export function moveArtworkLayer(layers: ArtworkLayer[], id: string, delta: CanvasDelta) {
  return layers.map((layer) =>
    layer.id === id
      ? {
          ...layer,
          x: layer.x + delta.dx,
          y: layer.y + delta.dy,
        }
      : layer,
  );
}

export function getArtworkSummary(layers: ArtworkLayer[]) {
  return {
    textLayers: layers.filter((layer) => layer.type === 'text').length,
    shapeLayers: layers.filter((layer) => layer.type === 'shape').length,
    activeFaces: Array.from(new Set(layers.map((layer) => layer.faceId))).sort(),
  };
}
