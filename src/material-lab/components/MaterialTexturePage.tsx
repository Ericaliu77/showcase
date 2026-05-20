import {
  ArrowLeft,
  Box,
  ChevronDown,
  Image,
  Lightbulb,
  Palette,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  backgroundPresets,
  getDefaultLightPreset,
  lightPresets,
  materialPresets,
  texturePresets,
  type BackgroundPresetId,
  type LightPresetId,
  type MaterialPresetId,
  type TexturePresetId,
} from '../materialPresets';
import {
  MaterialTextureScene,
  type MaterialTextureSceneState,
} from '../scenes/MaterialTextureScene';
import '../styles/material-lab.css';

const defaultState: MaterialTextureSceneState = {
  material: 'original',
  texture: 'external-pbr',
  background: 'dark-room',
  lightPreset: getDefaultLightPreset().id,
  showLights: true,
  lightIntensity: getDefaultLightPreset().settings,
  rotate: true,
};

export function MaterialTexturePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<MaterialTextureScene | null>(null);
  const [state, setState] = useState(defaultState);
  const [status, setStatus] = useState('Loading milk carton OBJ');
  const [hasModelUv, setHasModelUv] = useState<boolean | null>(null);
  const [controlsOpen, setControlsOpen] = useState(false);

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
  const selectedBackground = backgroundPresets.find(
    (preset) => preset.id === state.background,
  );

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
          <p>Material / Texture Demo</p>
          <strong>Milkbox material lab</strong>
        </div>
        <span>Left drag rotate / Right drag pan / Wheel zoom</span>
      </header>

      <section className="material-panel material-panel-left">
        <MaterialControls state={state} setState={setState} />
      </section>

      <section className="material-panel material-panel-right">
        <TextureControls
          state={state}
          setState={setState}
          onResetCamera={() => sceneRef.current?.resetCamera()}
        />
        <LightControls state={state} setState={setState} />
      </section>

      <section className="material-panel material-panel-bottom">
        <div className="material-status-card">
          <Box size={18} />
          <div>
            <p>{status}</p>
            <strong>{selectedMaterial?.label ?? 'Material'}</strong>
            <span>{selectedMaterial?.description}</span>
          </div>
        </div>
        <div className="material-status-card">
          <Image size={18} />
          <div>
            <p>Active texture</p>
            <strong>{selectedTexture?.label ?? 'Texture'}</strong>
            <span>{selectedTexture?.description}</span>
          </div>
        </div>
        {state.texture === 'external-pbr' && hasModelUv === false ? (
          <div className="material-status-card material-warning-card">
            <Image size={18} />
            <div>
              <p>UV missing</p>
              <strong>Active model needs UVs</strong>
              <span>PBR labels need UV coordinates before they can align.</span>
            </div>
          </div>
        ) : null}
      </section>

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
              {selectedMaterial?.label} / {selectedTexture?.label} /{' '}
              {selectedBackground?.label}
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
            compact
          />
          <LightControls state={state} setState={setState} compact />
        </div>
      </section>
    </main>
  );
}

function LightControls({ state, setState, compact = false }: ControlProps) {
  return (
    <>
      <div className="material-panel-heading material-background-heading">
        <Lightbulb size={16} />
        <p>Lights</p>
      </div>
      <div className="material-segmented material-light-presets">
        {lightPresets.map((preset) => (
          <button
            className={preset.id === state.lightPreset ? 'is-active' : ''}
            key={preset.id}
            type="button"
            onClick={() =>
              setState((current) => ({
                ...current,
                lightPreset: preset.id as LightPresetId,
                lightIntensity: preset.settings,
              }))
            }
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="material-action-row">
        <label>
          <input
            checked={state.showLights}
            type="checkbox"
            onChange={(event) =>
              setState((current) => ({
                ...current,
                showLights: event.target.checked,
              }))
            }
          />
          Show lights
        </label>
      </div>

      <div className="material-slider-stack">
        {(['key', 'fill', 'rim'] as const).map((id) => (
          <label key={id}>
            <span>{id}</span>
            <input
              type="range"
              min="0"
              max={compact ? '4' : '6'}
              step="0.1"
              value={state.lightIntensity[id]}
              onChange={(event) =>
                setState((current) => ({
                  ...current,
                  lightPreset: 'studio',
                  lightIntensity: {
                    ...current.lightIntensity,
                    [id]: Number(event.target.value),
                  },
                }))
              }
            />
            <strong>{state.lightIntensity[id].toFixed(1)}</strong>
          </label>
        ))}
      </div>
    </>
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
        <p>Materials</p>
      </div>
      <div className="material-control-grid">
        {materialPresets.map((preset) => (
          <button
            className={preset.id === state.material ? 'is-active' : ''}
            key={preset.id}
            type="button"
            onClick={() =>
              setState((current) => ({
                ...current,
                material: preset.id as MaterialPresetId,
              }))
            }
          >
            <strong>{preset.label}</strong>
            {!compact ? <span>{preset.family}</span> : null}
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
  compact = false,
}: ControlProps & { onResetCamera: () => void }) {
  return (
    <>
      <div className="material-panel-heading">
        <Image size={16} />
        <p>Texture maps</p>
      </div>
      <div className="material-control-list">
        {texturePresets.map((preset) => (
          <button
            className={preset.id === state.texture ? 'is-active' : ''}
            key={preset.id}
            type="button"
            onClick={() =>
              setState((current) => ({
                ...current,
                texture: preset.id as TexturePresetId,
              }))
            }
          >
            <strong>{preset.label}</strong>
            {!compact ? <span>{preset.description}</span> : null}
          </button>
        ))}
      </div>

      <div className="material-panel-heading material-background-heading">
        <Sparkles size={16} />
        <p>Backgrounds</p>
      </div>
      <div className="material-segmented">
        {backgroundPresets.map((preset) => (
          <button
            className={preset.id === state.background ? 'is-active' : ''}
            key={preset.id}
            type="button"
            onClick={() =>
              setState((current) => ({
                ...current,
                background: preset.id as BackgroundPresetId,
              }))
            }
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="material-action-row">
        <label>
          <input
            checked={state.rotate}
            type="checkbox"
            onChange={(event) =>
              setState((current) => ({
                ...current,
                rotate: event.target.checked,
              }))
            }
          />
          Auto rotate
        </label>
        <button type="button" onClick={onResetCamera}>
          <RotateCcw size={14} />
          Reset
        </button>
      </div>
    </>
  );
}
