import {
  ArrowLeft,
  ChevronDown,
  Camera,
  MapPin,
  Image,
  Palette,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HelpTip } from '../../webgl/lookdev/HelpTip';
import { LookDevPanel } from '../../webgl/lookdev/LookDevPanel';
import { getDefaultLookDevState } from '../../webgl/lookdev/lookDevPresets';
import type { AssetReport } from '../assetMetrics';
import {
  materialPresets,
  texturePresets,
  type MaterialPresetId,
  type TexturePresetId,
} from '../materialPresets';
import {
  type ModelHotspot,
  MaterialTextureScene,
  type MaterialTextureSceneState,
} from '../scenes/MaterialTextureScene';
import '../styles/material-lab.css';

const defaultState: MaterialTextureSceneState = {
  material: 'original',
  texture: 'external-pbr',
  lookDev: getDefaultLookDevState(),
  rotate: false,
};

const modelHotspots: ModelHotspot[] = [
  {
    id: 'cap',
    label: 'Cap',
    summary: 'Top seal and folded carton detail.',
  },
  {
    id: 'label',
    label: 'Label',
    summary: 'Main albedo panel and product branding.',
  },
  {
    id: 'base',
    label: 'Base',
    summary: 'Package base, scale, and roughness response.',
  },
];

export function MaterialTexturePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<MaterialTextureScene | null>(null);
  const [state, setState] = useState(defaultState);
  const [status, setStatus] = useState('Loading milk carton OBJ');
  const [hasModelUv, setHasModelUv] = useState<boolean | null>(null);
  const [assetReport, setAssetReport] = useState<AssetReport | null>(null);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [lookDevOpen, setLookDevOpen] = useState(true);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    const scene = new MaterialTextureScene({
      canvas: canvasRef.current,
      modelUrl: '/models/milk-carton-pbr/milk-carton.obj',
      onLoad: () => setStatus('Model ready'),
      onError: (message) => setStatus(message),
      onUvStatus: setHasModelUv,
      onAssetReport: setAssetReport,
    });

    sceneRef.current = scene;
    scene.start();

    return () => {
      scene.stop();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.update(state);
  }, [state]);

  const selectedMaterial = materialPresets.find(
    (preset) => preset.id === state.material,
  );
  const selectedTexture = texturePresets.find((preset) => preset.id === state.texture);

  const handleCapture = () => {
    const dataUrl = sceneRef.current?.captureImage();
    if (!dataUrl) {
      return;
    }

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'milk-carton-viewer-capture.png';
    link.click();
  };

  return (
    <main className="material-page">
      <div className="material-scene">
        <canvas ref={canvasRef} aria-label="Milkbox material and texture lab" />
      </div>

      <header className="material-topbar">
        <a href="/#lab" className="material-back">
          <ArrowLeft size={16} />
          Showcase
        </a>
        <div>
          <p>Product Model Viewer</p>
          <strong>Milk carton look-dev showcase</strong>
        </div>
        <span>Left drag rotate / Right drag pan / Wheel zoom</span>
        <button
          className="material-lookdev-button"
          type="button"
          aria-expanded={lookDevOpen}
          onClick={() => setLookDevOpen((current) => !current)}
        >
          <Sparkles size={15} />
          Look Dev
        </button>
      </header>

      <section className="material-panel material-panel-left">
        <div className="material-panel-title">
          <p>Model side</p>
          <strong>Material & Asset</strong>
        </div>
        <div className="material-panel-scroll">
          <div className="material-capability-strip">
            <span title="Physically based rendering materials react to light, environment, roughness, and maps.">PBR</span>
            <span title="UV coordinates decide how 2D textures are placed on the 3D model.">UV QA</span>
            <span title="Light rig controls are handled in the global LookDev panel.">Light rig</span>
            <span title="Hotspots focus the camera on specific model parts.">Hotspots</span>
          </div>
          <MaterialControls state={state} setState={setState} />
          <div className="material-inline-status">
            <div title="Model load and current material state. This helps separate asset loading problems from material settings.">
              <p>{status}</p>
              <strong>{selectedMaterial?.label ?? 'Material'}</strong>
            </div>
            <div title="Current texture map mode. Texture choice affects color, UV reading, normal detail, and PBR channel response.">
              <p>Texture</p>
              <strong>{selectedTexture?.label ?? 'Texture'}</strong>
            </div>
          </div>
          <AssetInspector report={assetReport} />
          <HotspotInspector
            hotspots={modelHotspots}
            onFocus={(id) => sceneRef.current?.focusHotspot(id)}
          />
        </div>
      </section>

      <section className="material-panel material-panel-right">
        <div className="material-panel-title">
          <p>Surface side</p>
          <strong>Texture & View</strong>
        </div>
        <div className="material-panel-scroll">
          <TextureControls
            state={state}
            setState={setState}
            onResetCamera={() => sceneRef.current?.resetCamera()}
            onCapture={handleCapture}
            onOpenLookDev={() => setLookDevOpen(true)}
          />
        </div>
      </section>

      <LookDevPanel
        state={state.lookDev}
        open={lookDevOpen}
        onClose={() => setLookDevOpen(false)}
        onChange={(lookDev) => setState((current) => ({ ...current, lookDev }))}
        onResetCamera={() => sceneRef.current?.resetCamera()}
        onCapture={handleCapture}
      />

      {state.texture === 'external-pbr' && hasModelUv === false ? (
        <section className="material-uv-note">
          <Image size={15} />
          <div>
            <p>UV missing</p>
            <strong>Active model needs UVs for aligned labels.</strong>
          </div>
        </section>
      ) : null}

      <section className={`material-mobile-drawer ${controlsOpen ? 'is-open' : ''}`}>
        <button
          className="material-drawer-toggle"
          type="button"
          aria-expanded={controlsOpen}
          onClick={() => setControlsOpen((current) => !current)}
        >
          <div>
            <p>{status}</p>
            <strong>
              {selectedMaterial?.label} / {selectedTexture?.label} / Look Dev
            </strong>
          </div>
          <ChevronDown size={18} />
        </button>

        <div className="material-drawer-content">
          <MaterialControls state={state} setState={setState} compact />
          <TextureControls
            state={state}
            setState={setState}
            onResetCamera={() => sceneRef.current?.resetCamera()}
            onCapture={handleCapture}
            onOpenLookDev={() => setLookDevOpen(true)}
          />
        </div>
      </section>
    </main>
  );
}

function HotspotInspector({
  hotspots,
  onFocus,
}: {
  hotspots: ModelHotspot[];
  onFocus: (id: string) => void;
}) {
  return (
    <div className="material-hotspot-inspector">
        <div className="material-panel-heading">
          <MapPin size={16} />
          <p>Hotspots</p>
          <HelpTip text="Hotspots are named points on the model. Click one to move the camera toward that detail." />
        </div>
      <div className="material-hotspot-list">
        {hotspots.map((hotspot) => (
          <button
            key={hotspot.id}
            type="button"
            title={hotspot.summary}
            onClick={() => onFocus(hotspot.id)}
          >
            <strong>{hotspot.label}</strong>
            <span>{hotspot.summary}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AssetInspector({ report }: { report: AssetReport | null }) {
  const rows = report
    ? [
        ['Format', report.format],
        ['UV', report.hasUv ? 'OK' : 'Missing'],
        ['Normal', report.hasNormal ? 'OK' : 'Missing'],
        ['Textures', `${report.textureCount} x ${report.textureSize}`],
        ['Meshes', report.meshCount.toString()],
        ['Vertices', report.vertexCount.toLocaleString()],
        ['Triangles', report.triangleCount.toLocaleString()],
        ['Load', `${report.loadTimeMs}ms`],
      ]
    : [
        ['Format', '--'],
        ['UV', '--'],
        ['Textures', '--'],
        ['Load', '--'],
      ];

  return (
    <div className="material-asset-inspector">
      <div className="material-panel-heading">
        <Image size={16} />
        <p>Asset QA</p>
        <HelpTip text="Asset QA summarizes model readiness: format, UVs, normals, texture count, mesh count, triangle count, and load time." />
      </div>
      {report ? (
        <div className={`material-readiness ${report.webReady ? 'is-ready' : 'is-warning'}`}>
          <span>{report.webReady ? 'Web ready' : 'Needs review'}</span>
        </div>
      ) : null}
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

type ControlProps = {
  state: MaterialTextureSceneState;
  setState: React.Dispatch<React.SetStateAction<MaterialTextureSceneState>>;
  compact?: boolean;
};

function MaterialControls({ state, setState, compact = false }: ControlProps) {
  return (
    <>
      <div className="material-panel-heading">
        <Palette size={16} />
        <p>Material response</p>
        <HelpTip text="Material response switches the Three.js material class. Use it to compare how PBR, physical, toon, normal, and matcap materials react to the same model and lights." />
      </div>
      <div className="material-control-grid">
        {materialPresets.map((preset) => (
          <button
            className={preset.id === state.material ? 'is-active' : ''}
            key={preset.id}
            type="button"
            title={`${preset.family}: ${preset.description}`}
            aria-label={`${preset.label}. ${preset.description}`}
            onClick={() =>
              setState((current) => ({
                ...current,
                material: preset.id as MaterialPresetId,
              }))
            }
          >
            <strong>{preset.label}</strong>
            {!compact ? <span>{preset.shortName}</span> : null}
          </button>
        ))}
      </div>
    </>
  );
}

function TextureControls({
  state,
  setState,
  onResetCamera,
  onCapture,
  onOpenLookDev,
}: ControlProps & {
  onResetCamera: () => void;
  onCapture: () => void;
  onOpenLookDev: () => void;
}) {
  return (
    <>
      <div className="material-panel-heading">
        <Image size={16} />
        <p>Surface</p>
        <HelpTip text="Surface controls choose which texture or map is applied. Use them to inspect UVs, labels, normal detail, and imported PBR texture channels." />
      </div>
      <div className="material-control-list">
        {texturePresets.map((preset) => (
          <button
            className={preset.id === state.texture ? 'is-active' : ''}
            key={preset.id}
            type="button"
            title={preset.description}
            aria-label={`${preset.label}. ${preset.description}`}
            onClick={() =>
              setState((current) => ({
                ...current,
                texture: preset.id as TexturePresetId,
              }))
            }
          >
            <strong>{preset.label}</strong>
          </button>
        ))}
      </div>

      <div className="material-action-row">
        <label>
          <input
            checked={state.rotate}
            type="checkbox"
            title="Auto rotate continuously animates the model. It is useful for presentation but costs more GPU than still inspection."
            onChange={(event) =>
              setState((current) => ({
                ...current,
                rotate: event.target.checked,
              }))
            }
          />
          Auto rotate
        </label>
        <button
          type="button"
          title="Reset camera returns orbit controls to the default product-view angle."
          onClick={onResetCamera}
        >
          <RotateCcw size={14} />
          Reset
        </button>
        <button
          type="button"
          title="Capture exports the current WebGL canvas as a PNG for visual comparison."
          onClick={onCapture}
        >
          <Camera size={14} />
          Capture
        </button>
        <button
          type="button"
          title="Open the global LookDev panel for background, lighting, helpers, and exposure controls."
          onClick={onOpenLookDev}
        >
          <Sparkles size={14} />
          Look Dev
        </button>
      </div>
    </>
  );
}
