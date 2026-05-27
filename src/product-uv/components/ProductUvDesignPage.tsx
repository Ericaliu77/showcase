import {
  ArrowLeft,
  Box,
  Focus,
  LocateFixed,
  MousePointer2,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Type,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  moveArtworkLayer,
  updateArtworkLayer,
  type ArtworkLayer,
  type CanvasPoint,
} from '../uvLayout';
import {
  createDefaultArtworkLayers,
  getFaceAtPoint,
  type ProductUvFaceId,
} from '../uvLayout';
import {
  defaultProductUvLighting,
  ProductUvDesignScene,
  type ProductUvLightingSettings,
} from '../scenes/ProductUvDesignScene';
import { drawProductTexture } from '../textureCanvas';
import '../styles/product-uv.css';

type PaperMaterialId = 'light' | 'kraft';

const paperMaterials: Array<{
  id: PaperMaterialId;
  label: string;
  url: string;
}> = [
  {
    id: 'light',
    label: 'Light',
    url: '/textures/product-uv/light-paper.jpg',
  },
  {
    id: 'kraft',
    label: 'Kraft',
    url: '/textures/product-uv/kraft-paper.jpg',
  },
];

export function ProductUvDesignPage() {
  const sceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const editorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const editorFrameRef = useRef<HTMLDivElement | null>(null);
  const toolsRef = useRef<HTMLElement | null>(null);
  const materialCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<ProductUvDesignScene | null>(null);
  const dragPointRef = useRef<CanvasPoint | null>(null);
  const panPointRef = useRef<{ x: number; y: number } | null>(null);
  const [layers, setLayers] = useState(() => createDefaultArtworkLayers());
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [activeFaceId, setActiveFaceId] = useState<ProductUvFaceId | null>('front');
  const [splitPercent, setSplitPercent] = useState(54);
  const [viewport, setViewport] = useState({ x: 0, y: 0, scale: 1 });
  const [editorSize, setEditorSize] = useState({ width: 0, height: 0 });
  const [toolsPosition, setToolsPosition] = useState({ x: 18, y: 18 });
  const [paperMaterialId, setPaperMaterialId] = useState<PaperMaterialId>('light');
  const [paperImage, setPaperImage] = useState<HTMLImageElement | null>(null);
  const [lighting, setLighting] = useState<ProductUvLightingSettings>(
    defaultProductUvLighting,
  );

  useEffect(() => {
    const material = paperMaterials.find((entry) => entry.id === paperMaterialId);
    if (!material) {
      return;
    }

    const image = new Image();
    image.onload = () => setPaperImage(image);
    image.src = material.url;
  }, [paperMaterialId]);

  useEffect(() => {
    if (!sceneCanvasRef.current || !materialCanvasRef.current) {
      return;
    }

    const scene = new ProductUvDesignScene({
      canvas: sceneCanvasRef.current,
      textureCanvas: materialCanvasRef.current,
    });

    sceneRef.current = scene;
    scene.start();

    return () => {
      scene.stop();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.updateLayers(layers);
  }, [layers]);

  useEffect(() => {
    sceneRef.current?.setActiveFace(activeFaceId);
  }, [activeFaceId]);

  useEffect(() => {
    sceneRef.current?.setPaperImage(paperImage);
  }, [paperImage]);

  useEffect(() => {
    sceneRef.current?.updateLighting(lighting);
  }, [lighting]);

  useEffect(() => {
    if (!editorCanvasRef.current) {
      return;
    }

    const canvas = editorCanvasRef.current;
    const width = Math.max(1, Math.floor(editorSize.width));
    const height = Math.max(1, Math.floor(editorSize.height));
    if (canvas.width !== width) {
      canvas.width = width;
    }
    if (canvas.height !== height) {
      canvas.height = height;
    }

    drawProductTexture(editorCanvasRef.current, {
      activeFaceId,
      layers,
      paperImage,
      viewport,
    });
  }, [activeFaceId, editorSize, layers, paperImage, viewport]);

  useEffect(() => {
    if (!editorFrameRef.current) {
      return;
    }

    const updateSize = () => {
      if (!editorFrameRef.current) {
        return;
      }
      setEditorSize({
        width: editorFrameRef.current.clientWidth,
        height: editorFrameRef.current.clientHeight,
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(editorFrameRef.current);
    return () => observer.disconnect();
  }, []);

  const selectedLayer =
    layers.find((layer) => layer.id === selectedLayerId) ?? layers[0];

  const updateSelectedLayer = (patch: Partial<ArtworkLayer>) => {
    setLayers((current) => updateArtworkLayer(current, selectedLayer.id, patch));
  };

  const getTexturePoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const canvasScaleX = canvas.width / rect.width;
    const canvasScaleY = canvas.height / rect.height;

    return {
      x: ((event.clientX - rect.left) * canvasScaleX - viewport.x) / viewport.scale,
      y: ((event.clientY - rect.top) * canvasScaleY - viewport.y) / viewport.scale,
    };
  };

  const getLayerAtPoint = (point: CanvasPoint) => {
    return (
      [...layers].reverse().find((layer) => {
        if (layer.type === 'shape') {
          return (
            point.x >= layer.x - layer.width / 2 &&
            point.x <= layer.x + layer.width / 2 &&
            point.y >= layer.y - layer.height / 2 &&
            point.y <= layer.y + layer.height / 2
          );
        }

        const estimatedWidth = Math.max(80, layer.text.length * layer.fontSize * 0.62);
        const estimatedHeight = layer.fontSize * 1.25;
        return (
          point.x >= layer.x - estimatedWidth / 2 &&
          point.x <= layer.x + estimatedWidth / 2 &&
          point.y >= layer.y - estimatedHeight / 2 &&
          point.y <= layer.y + estimatedHeight / 2
        );
      }) ?? null
    );
  };

  const handleTexturePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (panPointRef.current) {
      const point = { x: event.clientX, y: event.clientY };
      const lastPoint = panPointRef.current;
      panPointRef.current = point;
      setViewport((current) => ({
        ...current,
        x: current.x + point.x - lastPoint.x,
        y: current.y + point.y - lastPoint.y,
      }));
      return;
    }

    const point = getTexturePoint(event);
    const face = getFaceAtPoint(point);
    setActiveFaceId(face?.id ?? null);

    if (!dragPointRef.current) {
      return;
    }

    const lastPoint = dragPointRef.current;
    dragPointRef.current = point;
    setLayers((current) =>
      moveArtworkLayer(current, selectedLayer.id, {
        dx: point.x - lastPoint.x,
        dy: point.y - lastPoint.y,
      }),
    );
  };

  const handleTexturePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    if (event.altKey || event.button === 1 || event.shiftKey) {
      panPointRef.current = { x: event.clientX, y: event.clientY };
    } else {
      const texturePoint = getTexturePoint(event);
      const hitLayer = getLayerAtPoint(texturePoint);
      const canDragLayer = hitLayer && hitLayer.id === selectedLayerId;
      setSelectedLayerId(hitLayer?.id ?? null);
      dragPointRef.current = canDragLayer ? texturePoint : null;
      panPointRef.current = canDragLayer ? null : { x: event.clientX, y: event.clientY };
    }
  };

  const handleTexturePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.releasePointerCapture(event.pointerId);
    dragPointRef.current = null;
    panPointRef.current = null;
  };

  const handleTextureWheel = (event: React.WheelEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1;
    const rect = event.currentTarget.getBoundingClientRect();
    const canvasX = (event.clientX - rect.left) * (event.currentTarget.width / rect.width);
    const canvasY = (event.clientY - rect.top) * (event.currentTarget.height / rect.height);

    setViewport((current) => {
      const nextScale = Math.min(3, Math.max(0.45, current.scale * zoomFactor));
      const worldX = (canvasX - current.x) / current.scale;
      const worldY = (canvasY - current.y) / current.scale;
      return {
        x: canvasX - worldX * nextScale,
        y: canvasY - worldY * nextScale,
        scale: nextScale,
      };
    });
  };

  const zoomEditor = (zoomFactor: number) => {
    setViewport((current) => {
      const canvasX = editorSize.width / 2;
      const canvasY = editorSize.height / 2;
      const nextScale = Math.min(3, Math.max(0.45, current.scale * zoomFactor));
      const worldX = (canvasX - current.x) / current.scale;
      const worldY = (canvasY - current.y) / current.scale;
      return {
        x: canvasX - worldX * nextScale,
        y: canvasY - worldY * nextScale,
        scale: nextScale,
      };
    });
  };

  const resetEditorViewport = () => {
    setViewport({ x: 0, y: 0, scale: 1 });
  };

  const handleDividerPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    const shell = event.currentTarget.closest<HTMLElement>('.product-uv-shell');
    if (!shell) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);

    const handleMove = (moveEvent: PointerEvent) => {
      const rect = shell.getBoundingClientRect();
      const nextPercent = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(72, Math.max(28, nextPercent)));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleToolsPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    const frame = editorFrameRef.current;
    const tools = toolsRef.current;
    if (!frame || !tools) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    const startPoint = { x: event.clientX, y: event.clientY };
    const startPosition = { ...toolsPosition };

    const handleMove = (moveEvent: PointerEvent) => {
      const maxX = Math.max(12, frame.clientWidth - tools.offsetWidth - 12);
      const maxY = Math.max(12, frame.clientHeight - tools.offsetHeight - 12);
      setToolsPosition({
        x: Math.min(maxX, Math.max(12, startPosition.x + moveEvent.clientX - startPoint.x)),
        y: Math.min(maxY, Math.max(12, startPosition.y + moveEvent.clientY - startPoint.y)),
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  return (
    <main className="product-uv-page">
      <header className="product-uv-topbar">
        <a href="/#lab" className="product-uv-back">
          <ArrowLeft size={16} />
          Showcase
        </a>
        <div>
          <p>Product UV Design Lab</p>
          <strong>2D artwork editor with live Three.js preview</strong>
        </div>
        <span>Orbit / pan / zoom the model</span>
      </header>

      <section
        className="product-uv-shell"
        style={{ '--split-percent': `${splitPercent}%` } as React.CSSProperties}
      >
        <section className="product-uv-editor product-uv-panel">
          <FloatingTools
            paperMaterialId={paperMaterialId}
            selectedLayer={selectedLayer}
            setPaperMaterialId={setPaperMaterialId}
            toolsPosition={toolsPosition}
            toolsRef={toolsRef}
            onToolsPointerDown={handleToolsPointerDown}
            updateSelectedLayer={updateSelectedLayer}
          />
          <div className="product-uv-canvas-frame" ref={editorFrameRef}>
            <canvas
              ref={editorCanvasRef}
              onPointerDown={handleTexturePointerDown}
              onPointerMove={handleTexturePointer}
              onPointerUp={handleTexturePointerUp}
              onPointerCancel={handleTexturePointerUp}
              onWheel={handleTextureWheel}
              onPointerLeave={() => {
                dragPointRef.current = null;
                panPointRef.current = null;
                setActiveFaceId(null);
              }}
              aria-label="Editable packaging UV texture canvas"
            />
            <div className="product-uv-canvas-controls" aria-label="Canvas controls">
              <button type="button" onClick={() => zoomEditor(1.12)} aria-label="Zoom in">
                <Plus size={15} />
              </button>
              <button type="button" onClick={() => zoomEditor(0.88)} aria-label="Zoom out">
                <Minus size={15} />
              </button>
              <button type="button" onClick={resetEditorViewport} aria-label="Reset canvas">
                <LocateFixed size={15} />
              </button>
            </div>
            <canvas ref={materialCanvasRef} hidden aria-hidden="true" />
          </div>
        </section>

        <button
          aria-label="Resize 2D and 3D panels"
          className="product-uv-divider"
          type="button"
          onPointerDown={handleDividerPointerDown}
        />

        <section className="product-uv-preview product-uv-panel">
          <button
            className="product-uv-floating-reset"
            type="button"
            onClick={() => sceneRef.current?.resetCamera()}
          >
            <RotateCcw size={16} />
          </button>
          <LightingPanel
            lighting={lighting}
            resetLighting={() => setLighting(defaultProductUvLighting)}
            updateLighting={(patch) =>
              setLighting((current) => ({
                ...current,
                ...patch,
              }))
            }
          />
          <div className="product-uv-scene-frame">
            <canvas ref={sceneCanvasRef} aria-label="Live 3D packaging preview" />
          </div>
        </section>
      </section>
    </main>
  );
}

function LightingPanel({
  lighting,
  resetLighting,
  updateLighting,
}: {
  lighting: ProductUvLightingSettings;
  resetLighting: () => void;
  updateLighting: (patch: Partial<ProductUvLightingSettings>) => void;
}) {
  return (
    <aside className="product-uv-light-panel">
      <div className="product-uv-light-heading">
        <SlidersHorizontal size={15} />
        <p>Lighting</p>
        <button type="button" onClick={resetLighting}>
          Reset
        </button>
      </div>
      <LightingSlider
        label="Exposure"
        max={1.8}
        min={0.3}
        step={0.01}
        value={lighting.exposure}
        onChange={(exposure) => updateLighting({ exposure })}
      />
      <LightingSlider
        label="Ambient"
        max={4}
        min={0}
        step={0.01}
        value={lighting.ambient}
        onChange={(ambient) => updateLighting({ ambient })}
      />
      <LightingSlider
        label="Hemisphere"
        max={3}
        min={0}
        step={0.01}
        value={lighting.hemisphere}
        onChange={(hemisphere) => updateLighting({ hemisphere })}
      />
      <LightingSlider
        label="Key"
        max={3}
        min={0}
        step={0.01}
        value={lighting.key}
        onChange={(key) => updateLighting({ key })}
      />
      <LightingSlider
        label="Fill"
        max={3}
        min={0}
        step={0.01}
        value={lighting.fill}
        onChange={(fill) => updateLighting({ fill })}
      />
      <LightingSlider
        label="Bottom"
        max={3}
        min={0}
        step={0.01}
        value={lighting.underside}
        onChange={(underside) => updateLighting({ underside })}
      />
      <LightingSlider
        label="Roughness"
        max={1}
        min={0.2}
        step={0.01}
        value={lighting.roughness}
        onChange={(roughness) => updateLighting({ roughness })}
      />
    </aside>
  );
}

function LightingSlider({
  label,
  max,
  min,
  onChange,
  step,
  value,
}: {
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  step: number;
  value: number;
}) {
  return (
    <label className="product-uv-light-slider">
      <span>
        {label}
        <strong>{value.toFixed(2)}</strong>
      </span>
      <input
        max={max}
        min={min}
        step={step}
        type="range"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function FloatingTools({
  onToolsPointerDown,
  paperMaterialId,
  selectedLayer,
  setPaperMaterialId,
  toolsPosition,
  toolsRef,
  updateSelectedLayer,
}: {
  onToolsPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
  paperMaterialId: PaperMaterialId;
  selectedLayer: ArtworkLayer;
  setPaperMaterialId: (id: PaperMaterialId) => void;
  toolsPosition: { x: number; y: number };
  toolsRef: React.RefObject<HTMLElement | null>;
  updateSelectedLayer: (patch: Partial<ArtworkLayer>) => void;
}) {
  return (
    <aside
      className="product-uv-tools"
      ref={toolsRef}
      style={{ left: toolsPosition.x, top: toolsPosition.y }}
    >
      <div className="product-uv-panel-heading" onPointerDown={onToolsPointerDown}>
        <MousePointer2 size={16} />
        <p>Tools</p>
      </div>
      <div className="product-uv-tool-grid">
        <button type="button" className="is-active">
          <Type size={16} />
          Text
        </button>
        <button type="button">
          <Box size={16} />
          Shape
        </button>
        <button type="button">
          <Focus size={16} />
          Face
        </button>
      </div>

      <div className="product-uv-material-switch">
        {paperMaterials.map((material) => (
          <button
            className={material.id === paperMaterialId ? 'is-active' : ''}
            key={material.id}
            type="button"
            onClick={() => setPaperMaterialId(material.id)}
          >
            {material.label}
          </button>
        ))}
      </div>

      {selectedLayer.type === 'text' ? (
        <input
          aria-label="Text"
          className="product-uv-floating-text"
          value={selectedLayer.text}
          onChange={(event) => updateSelectedLayer({ text: event.target.value })}
        />
      ) : null}
      <p className="product-uv-viewport-hint">Drag pane / wheel zoom</p>
    </aside>
  );
}
