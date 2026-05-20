import { ArrowLeft, Database, Focus, Layers, Radio, RotateCcw, Ruler } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CityBuildingInstance } from '../data/buildingTransforms';
import { loadCityDataset, type LoadedCityDataset } from '../data/loadCityDataset';
import { CityWhiteModelScene } from '../scenes/CityWhiteModelScene';
import '../styles/city.css';

type SceneState = {
  dataset: LoadedCityDataset | null;
  hovered: CityBuildingInstance | null;
  selected: CityBuildingInstance | null;
  error: string | null;
  sceneReady: boolean;
};

export function CityWhiteModelPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<CityWhiteModelScene | null>(null);
  const [state, setState] = useState<SceneState>({
    dataset: null,
    hovered: null,
    selected: null,
    error: null,
    sceneReady: false,
  });

  useEffect(() => {
    let disposed = false;

    loadCityDataset()
      .then((dataset) => {
        if (!disposed) {
          setState((current) => ({ ...current, dataset }));
        }
      })
      .catch((error: unknown) => {
        if (!disposed) {
          setState((current) => ({
            ...current,
            error:
              error instanceof Error
                ? error.message
                : 'Failed to load city dataset',
          }));
        }
      });

    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    if (!canvasRef.current || !state.dataset) {
      return;
    }

    setState((current) => ({ ...current, sceneReady: false }));
    const scene = new CityWhiteModelScene({
      canvas: canvasRef.current,
      buildings: state.dataset.buildings,
      onHover: ({ building }) => {
        setState((current) => ({ ...current, hovered: building }));
      },
      onSelect: ({ building }) => {
        setState((current) => ({ ...current, selected: building }));
      },
    });

    sceneRef.current = scene;
    scene.start();
    setState((current) => ({ ...current, sceneReady: true }));

    return () => {
      scene.stop();
      sceneRef.current = null;
    };
  }, [state.dataset]);

  const metrics = useMemo(() => {
    const buildings = state.dataset?.buildings ?? [];
    const totalHeight = buildings.reduce((sum, building) => sum + building.height, 0);
    const averageHeight = buildings.length ? totalHeight / buildings.length : 0;
    const maxHeight = buildings.reduce(
      (max, building) => Math.max(max, building.height),
      0,
    );

    return {
      count: buildings.length,
      totalFootprints: state.dataset?.totalFootprints ?? 0,
      averageHeight,
      maxHeight,
      active: state.selected ?? state.hovered ?? buildings[0] ?? null,
    };
  }, [state.dataset, state.hovered, state.selected]);

  return (
    <main className="city-page">
      <div className="city-scene">
        <canvas ref={canvasRef} aria-label="City white model GIS scene" />
        {state.error ? <div className="city-error">{state.error}</div> : null}
        {!state.error && !state.sceneReady ? (
          <div className="city-loading">
            {state.dataset ? 'Building geometry' : 'Loading city dataset'}
          </div>
        ) : null}
      </div>

      <header className="city-topbar">
        <a href="/#lab" className="city-back">
          <ArrowLeft size={16} />
          Showcase
        </a>
        <div>
          <p>GIS White Model Demo</p>
          <strong>{state.dataset?.label ?? 'Loading city dataset'}</strong>
        </div>
        <span>Left drag rotate / Right drag pan / Wheel zoom</span>
      </header>

      <section className="city-panel city-panel-left">
        <p className="city-panel-title">运行数据</p>
        <div className="city-metrics">
          <Metric label="渲染实例" value={metrics.count.toString()} suffix="栋" />
          <Metric
            label="数据总量"
            value={metrics.totalFootprints.toString()}
            suffix="栋"
          />
          <Metric
            label="平均高度"
            value={metrics.averageHeight.toFixed(1)}
            suffix="m"
          />
        </div>
        <div className="city-mini-chart" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, index) => (
            <span
              key={index}
              style={{ height: `${22 + ((index * 17) % 68)}%` }}
            />
          ))}
        </div>
      </section>

      <section className="city-panel city-panel-right">
        <p className="city-panel-title">对象详情</p>
        <div className="city-active-card">
          <p>{metrics.active?.source ?? 'No source'}</p>
          <h1>{metrics.active?.name ?? 'Hover building'}</h1>
          <dl>
            <div>
              <dt>高度</dt>
              <dd>{metrics.active ? `${metrics.active.height.toFixed(1)}m` : '--'}</dd>
            </div>
            <div>
              <dt>层数</dt>
              <dd>{metrics.active?.levels ?? '--'}</dd>
            </div>
            <div>
              <dt>占地</dt>
              <dd>
                {metrics.active
                  ? `${(metrics.active.width * metrics.active.depth).toFixed(0)}m²`
                  : '--'}
              </dd>
            </div>
          </dl>
        </div>
        <div className="city-camera-actions">
          <button type="button" onClick={() => sceneRef.current?.focusSelectedBuilding()}>
            <Focus size={14} />
            聚焦选中
          </button>
          <button type="button" onClick={() => sceneRef.current?.resetCamera()}>
            <RotateCcw size={14} />
            重置视角
          </button>
        </div>
        <div className="city-tools">
          <span><Layers size={14} /> Buildings</span>
          <span><Ruler size={14} /> Packed InstancedMesh</span>
          <span><Radio size={14} /> Interaction</span>
          <span><Database size={14} /> {state.dataset?.source ?? 'Loading source'}</span>
        </div>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
  suffix,
}: {
  label: string;
  value: string;
  suffix: string;
}) {
  return (
    <div className="city-metric">
      <span>{label}</span>
      <strong>
        {value}
        <small>{suffix}</small>
      </strong>
    </div>
  );
}
