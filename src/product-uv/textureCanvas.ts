import {
  boxUvFaces,
  type ArtworkLayer,
  type ProductUvFaceId,
  UV_CANVAS_SIZE,
} from './uvLayout';

export type DrawArtworkOptions = {
  activeFaceId?: ProductUvFaceId | null;
  layers: ArtworkLayer[];
  paperImage?: HTMLImageElement | null;
  viewport?: {
    x: number;
    y: number;
    scale: number;
  };
};

export function drawProductTexture(
  canvas: HTMLCanvasElement,
  options: DrawArtworkOptions,
) {
  drawTexture(canvas, options, { showOverlay: true });
}

export function drawCleanProductTexture(
  canvas: HTMLCanvasElement,
  options: DrawArtworkOptions,
) {
  drawTexture(canvas, options, { showOverlay: false });
}

function drawTexture(
  canvas: HTMLCanvasElement,
  { activeFaceId, layers, paperImage, viewport }: DrawArtworkOptions,
  { showOverlay }: { showOverlay: boolean },
) {
  if (!showOverlay) {
    canvas.width = UV_CANVAS_SIZE;
    canvas.height = UV_CANVAS_SIZE;
  }

  const context = canvas.getContext('2d');
  if (!context) {
    return;
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#f7f8fa';
  context.fillRect(0, 0, canvas.width, canvas.height);

  if (showOverlay) {
    drawCanvasGrid(context, canvas.width, canvas.height, viewport);
  }

  context.save();
  if (showOverlay && viewport) {
    context.translate(viewport.x, viewport.y);
    context.scale(viewport.scale, viewport.scale);
  }

  boxUvFaces.forEach((face) => {
    const isActive = face.id === activeFaceId;
    context.save();
    drawUvIsland(
      context,
      face.rect.x,
      face.rect.y,
      face.rect.width,
      face.rect.height,
      isActive,
      paperImage,
      showOverlay,
    );

    if (showOverlay) {
      context.fillStyle = isActive ? '#ffb000' : '#c9c9c9';
      context.font = '700 18px Inter, Arial, sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(
        face.label.toUpperCase(),
        face.rect.x + face.rect.width / 2,
        face.rect.y + 28,
      );
    }
    context.restore();
  });

  layers.forEach((layer) => {
    context.save();
    context.translate(layer.x, layer.y);
    context.rotate((layer.rotation * Math.PI) / 180);

    if (layer.type === 'text') {
      context.fillStyle = layer.color;
      context.font = `${layer.weight} ${layer.fontSize}px Inter, Arial, sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(layer.text, 0, 0);
    } else {
      context.fillStyle = layer.color;
      drawRoundedRect(
        context,
        -layer.width / 2,
        -layer.height / 2,
        layer.width,
        layer.height,
        layer.radius,
      );
      context.fill();
    }

    context.restore();
  });

  context.restore();
}

function drawUvIsland(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  isActive: boolean,
  paperImage?: HTMLImageElement | null,
  showOverlay = true,
) {
  if (paperImage?.complete && paperImage.naturalWidth > 0) {
    context.save();
    context.beginPath();
    context.rect(x, y, width, height);
    context.clip();
    context.filter = showOverlay ? 'none' : 'contrast(1.18) saturate(1.16) brightness(0.94)';
    context.drawImage(paperImage, x, y, width, height);
    context.filter = 'none';
    if (isActive) {
      context.fillStyle = 'rgba(255, 107, 43, 0.08)';
      context.fillRect(x, y, width, height);
    }
    context.restore();
  } else {
    context.fillStyle = isActive ? '#fff4ef' : '#ffffff';
    context.fillRect(x, y, width, height);
  }

  if (showOverlay) {
    context.strokeStyle = isActive ? '#ff6b2b' : '#171717';
    context.lineWidth = isActive ? 4 : 2.5;
    context.strokeRect(x, y, width, height);

    context.strokeStyle = isActive ? 'rgba(255, 107, 43, 0.46)' : 'rgba(23, 23, 23, 0.28)';
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + width, y + height);
    context.moveTo(x + width, y);
    context.lineTo(x, y + height);
    context.stroke();

    const points = [
      [x, y],
      [x + width, y],
      [x + width, y + height],
      [x, y + height],
    ];
    points.forEach(([pointX, pointY]) => {
      context.fillStyle = isActive ? '#ff6b2b' : '#171717';
      context.beginPath();
      context.arc(pointX, pointY, isActive ? 7 : 5, 0, Math.PI * 2);
      context.fill();
    });
  }
}

function drawCanvasGrid(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  viewport?: DrawArtworkOptions['viewport'],
) {
  context.save();
  const zoom = viewport?.scale ?? 1;
  const baseStep = 28;
  const step = baseStep * zoom;
  const offsetX = viewport ? viewport.x % step : 0;
  const offsetY = viewport ? viewport.y % step : 0;

  context.fillStyle = 'rgba(23, 23, 23, 0.14)';
  for (let x = offsetX; x <= width; x += step) {
    for (let y = offsetY; y <= height; y += step) {
      context.beginPath();
      context.arc(x, y, 1.15, 0, Math.PI * 2);
      context.fill();
    }
  }

  context.restore();
}

function drawRoundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const safeRadius = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.lineTo(x + width - safeRadius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  context.lineTo(x + width, y + height - safeRadius);
  context.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  context.lineTo(x + safeRadius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  context.lineTo(x, y + safeRadius);
  context.quadraticCurveTo(x, y, x + safeRadius, y);
}
