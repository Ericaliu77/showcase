import {
  Box,
  Camera,
  Eye,
  EyeOff,
  Gauge,
  Lightbulb,
  MonitorUp,
  Move3D,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  cloneLookDevState,
  getDefaultLookDevState,
  lookDevBackgrounds,
  lookDevPresets,
  type LookDevLightId,
  type LookDevLightSettings,
  type LookDevLightType,
  type LookDevPresetId,
  type LookDevState,
} from './lookDevPresets';
import { HelpTip } from './HelpTip';

type LookDevPanelProps = {
  state: LookDevState;
  open: boolean;
  onClose: () => void;
  onChange: (state: LookDevState) => void;
  onResetCamera: () => void;
  onCapture: () => void;
};

const lightLabels: Record<LookDevLightId, string> = {
  key: 'Key',
  fill: 'Fill',
  rim: 'Rim',
};

const lightDescriptions: Record<LookDevLightId, string> = {
  key: 'Main light that defines the visible shape and strongest highlights. Move or strengthen it to decide where the product feels lit from.',
  fill: 'Secondary light that softens shadows from the key light. Use it to keep dark faces readable without flattening all contrast.',
  rim: 'Back or side light that outlines edges and separates the model from the background. It is useful for white models, glass, and silhouette checks.',
};

const lightTypeLabels: Record<LookDevLightType, string> = {
  directional: 'Dir',
  point: 'Point',
  spot: 'Spot',
};

const lightTypeDescriptions: Record<LookDevLightType, string> = {
  directional: 'DirectionalLight behaves like distant sunlight: all rays share one direction and there is no distance falloff.',
  point: 'PointLight emits from one position in every direction. Distance and decay control how quickly it falls off.',
  spot: 'SpotLight emits a cone from one position toward a target. Angle and penumbra control cone width and edge softness.',
};

export function LookDevPanel({
  state,
  open,
  onClose,
  onChange,
  onResetCamera,
  onCapture,
}: LookDevPanelProps) {
  const applyPreset = (id: LookDevPresetId) => {
    const preset = lookDevPresets.find((entry) => entry.id === id);
    if (!preset) {
      return;
    }

    onChange(cloneLookDevState(preset.state));
  };

  const updateState = (nextState: Partial<LookDevState>) => {
    onChange({
      ...state,
      ...nextState,
      lights: {
        ...state.lights,
        ...nextState.lights,
      },
    });
  };

  const updateLight = (id: LookDevLightId, value: Partial<LookDevState['lights'][LookDevLightId]>) => {
    updateState({
      lights: {
        ...state.lights,
        [id]: {
          ...state.lights[id],
          ...value,
        },
      },
    });
  };

  const updateHelper = (id: keyof LookDevState['helpers'], value: boolean) => {
    updateState({
      helpers: {
        ...state.helpers,
        [id]: value,
      },
    });
  };

  return (
    <aside className={`lookdev-panel ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="lookdev-panel-header">
        <div>
          <p>Global tool</p>
          <strong>Look Dev</strong>
        </div>
        <button type="button" aria-label="Close look dev panel" onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      <div className="lookdev-scroll">
        <div className="lookdev-section">
          <div className="lookdev-heading">
            <Sparkles size={15} />
            <p>Presets</p>
            <HelpTip text="Presets are starting points for common rendering goals. They change background, environment, exposure, lights, and helper visibility together." />
          </div>
          <div className="lookdev-preset-grid">
            {lookDevPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                title={`${preset.workflow}: ${preset.description}`}
                onClick={() => applyPreset(preset.id)}
              >
                <strong>{preset.shortLabel}</strong>
                <span>{preset.workflow}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lookdev-section">
          <div className="lookdev-heading">
            <MonitorUp size={15} />
            <p>Background</p>
            <HelpTip text="Background controls the visual context behind the model. It affects contrast and how easy it is to read white, dark, glossy, or transparent materials." />
          </div>
          <div className="lookdev-segmented">
            {lookDevBackgrounds.map((background) => (
              <button
                className={background.id === state.background ? 'is-active' : ''}
                key={background.id}
                type="button"
                title={background.description}
                onClick={() => updateState({ background: background.id })}
              >
                {background.label}
              </button>
            ))}
          </div>
          <label className="lookdev-inline-toggle">
            <input
              checked={state.environment === 'room'}
              type="checkbox"
              onChange={(event) =>
                updateState({ environment: event.target.checked ? 'room' : 'none' })
              }
            />
            Environment
            <HelpTip text="Environment lighting adds image-based reflections and ambient contribution. Disable it to see only direct lights." />
          </label>
        </div>

        <div className="lookdev-section">
          <div className="lookdev-heading">
            <Lightbulb size={15} />
            <p>Lights</p>
            <HelpTip text="Lights are direct light sources. Material differences such as roughness, clearcoat, normals, and transmission are much easier to understand when the light setup changes." />
          </div>
          <label className="lookdev-inline-toggle">
            <input
              checked={state.performanceMode}
              type="checkbox"
              onChange={(event) => updateState({ performanceMode: event.target.checked })}
            />
            Performance mode
            <HelpTip text="Performance mode lowers pixel ratio and keeps expensive helpers off by default. Turn it off when you need sharper inspection." />
          </label>
          <div className="lookdev-slider-stack">
            {(['key', 'fill', 'rim'] as LookDevLightId[]).map((id) => (
              <LightControl
                id={id}
                key={id}
                settings={state.lights[id]}
                onChange={(value) => updateLight(id, value)}
              />
            ))}
          </div>
          <label className="lookdev-exposure">
            <span>
              Exposure
              <HelpTip text="Exposure changes renderer brightness after lighting and environment are calculated. Use it like camera exposure, not as a material fix." />
            </span>
            <input
              type="range"
              min="0.45"
              max="1.8"
              step="0.05"
              value={state.exposure}
              onChange={(event) => updateState({ exposure: Number(event.target.value) })}
            />
            <strong>{state.exposure.toFixed(2)}</strong>
          </label>
        </div>

        <div className="lookdev-section">
          <div className="lookdev-heading">
            <Move3D size={15} />
            <p>Helpers</p>
            <HelpTip text="Helpers are visual debugging tools from Three.js and this demo. They explain scene space, model bounds, and light positions without changing the material itself." />
          </div>
          <div className="lookdev-helper-grid">
            <label title="Custom labels showing key, fill, and rim light positions. Use them to understand the named lighting rig quickly.">
              <input
                checked={state.helpers.lightMarkers}
                type="checkbox"
                onChange={(event) => updateHelper('lightMarkers', event.target.checked)}
              />
              <Lightbulb size={14} />
              Markers
            </label>
            <label title="Three.js DirectionalLightHelper, PointLightHelper, and SpotLightHelper. These show the native helper geometry from Three.js.">
              <input
                checked={state.helpers.nativeLightHelpers}
                type="checkbox"
                onChange={(event) => updateHelper('nativeLightHelpers', event.target.checked)}
              />
              <Gauge size={14} />
              Native
            </label>
            <label title="Three.js AxesHelper for X/Y/Z orientation. Useful when learning position values and camera space.">
              <input
                checked={state.helpers.axes}
                type="checkbox"
                onChange={(event) => updateHelper('axes', event.target.checked)}
              />
              <Move3D size={14} />
              Axes
            </label>
            <label title="Three.js Box3Helper for the loaded model bounds. Useful for checking scale, model origin, and camera fit.">
              <input
                checked={state.helpers.boundingBox}
                type="checkbox"
                onChange={(event) => updateHelper('boundingBox', event.target.checked)}
              />
              <Box size={14} />
              Box
            </label>
          </div>
        </div>

        <div className="lookdev-actions">
          <button
            type="button"
            title="Restore the default product-dark LookDev state. This resets lights, background, exposure, and helpers."
            onClick={() => onChange(getDefaultLookDevState())}
          >
            <Sparkles size={14} />
            Preset
          </button>
          <button
            type="button"
            title="Reset the camera orbit target and view angle. It does not change material or light settings."
            onClick={onResetCamera}
          >
            <RotateCcw size={14} />
            Camera
          </button>
          <button
            type="button"
            title="Export the current WebGL canvas as a PNG. Use it to compare different material and light setups."
            onClick={onCapture}
          >
            <Camera size={14} />
            Capture
          </button>
        </div>
      </div>
    </aside>
  );
}

function LightControl({
  id,
  settings,
  onChange,
}: {
  id: LookDevLightId;
  settings: LookDevLightSettings;
  onChange: (value: Partial<LookDevLightSettings>) => void;
}) {
  const updatePosition = (axis: 0 | 1 | 2, value: number) => {
    const nextPosition: [number, number, number] = [...settings.position];
    nextPosition[axis] = value;
    onChange({ position: nextPosition });
  };

  return (
    <div className="lookdev-light-card">
      <div className="lookdev-light-header">
        <button
          className={settings.enabled ? 'is-active' : ''}
          type="button"
          onClick={() => onChange({ enabled: !settings.enabled })}
        >
          {settings.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
        </button>
        <strong>{lightLabels[id]}</strong>
        <HelpTip text={lightDescriptions[id]} />
        <select
          value={settings.type}
          onChange={(event) => onChange({ type: event.target.value as LookDevLightType })}
        >
          {(['directional', 'point', 'spot'] as LookDevLightType[]).map((type) => (
            <option key={type} title={lightTypeDescriptions[type]} value={type}>
              {lightTypeLabels[type]}
            </option>
          ))}
        </select>
        <input
          aria-label={`${lightLabels[id]} color`}
          type="color"
          value={settings.color}
          onChange={(event) => onChange({ color: event.target.value })}
        />
      </div>

      <label className="lookdev-light-slider">
        <span>
          Intensity
          <HelpTip text="Light intensity controls brightness from this light. PBR materials reveal roughness and clearcoat differences more clearly under varied intensity." />
        </span>
        <input
          type="range"
          min="0"
          max="6"
          step="0.1"
          value={settings.intensity}
          onChange={(event) => onChange({ intensity: Number(event.target.value) })}
        />
        <strong>{settings.intensity.toFixed(1)}</strong>
      </label>

      <div className="lookdev-vector-row">
        <span>
          XYZ:
          <HelpTip text="XYZ position moves the light in scene space. Position is most obvious on point and spot lights, but directional light direction also depends on position." />
        </span>
        {(['X', 'Y', 'Z'] as const).map((axis, index) => (
          <label key={axis}>
            <input
              aria-label={`${lightLabels[id]} ${axis} position`}
              type="number"
              min="-6"
              max="6"
              step="0.1"
              value={settings.position[index]}
              onChange={(event) => updatePosition(index as 0 | 1 | 2, Number(event.target.value))}
            />
          </label>
        ))}
      </div>

      {settings.type !== 'directional' ? (
        <div className="lookdev-light-pair">
          <label>
            <span>
              Distance
              <HelpTip text="Distance limits how far point and spot lights reach. A value of 0 means unlimited range in Three.js." />
            </span>
            <input
              type="number"
              min="0"
              max="30"
              step="0.5"
              value={settings.distance}
              onChange={(event) => onChange({ distance: Number(event.target.value) })}
            />
          </label>
          <label>
            <span>
              Decay
              <HelpTip text="Decay controls physical falloff. Higher values make light fade faster as objects move away." />
            </span>
            <input
              type="number"
              min="0"
              max="4"
              step="0.1"
              value={settings.decay}
              onChange={(event) => onChange({ decay: Number(event.target.value) })}
            />
          </label>
        </div>
      ) : null}

      {settings.type === 'spot' ? (
        <div className="lookdev-light-pair">
          <label>
            <span>
              Angle
              <HelpTip text="Angle controls the width of the spotlight cone in radians. Smaller values create a tighter beam." />
            </span>
            <input
              type="number"
              min="0.1"
              max="1.2"
              step="0.05"
              value={settings.angle}
              onChange={(event) => onChange({ angle: Number(event.target.value) })}
            />
          </label>
          <label>
            <span>
              Penumbra
              <HelpTip text="Penumbra softens the edge of the spotlight cone. Higher values make the cone edge less harsh." />
            </span>
            <input
              type="number"
              min="0"
              max="1"
              step="0.05"
              value={settings.penumbra}
              onChange={(event) => onChange({ penumbra: Number(event.target.value) })}
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
