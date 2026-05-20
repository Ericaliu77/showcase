import { ArrowLeft, FileText, RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { labDemos, type LabDemoId } from '../demoCatalog';
import { PortfolioDemoScene } from '../scenes/PortfolioDemoScene';
import '../styles/lab-demo.css';

type PortfolioDemoPageProps = {
  demoId: LabDemoId;
};

export function PortfolioDemoPage({ demoId }: PortfolioDemoPageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<PortfolioDemoScene | null>(null);
  const demo = labDemos[demoId];
  const Icon = demo.icon;

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    const scene = new PortfolioDemoScene({
      canvas: canvasRef.current,
      mode: demoId,
    });

    sceneRef.current = scene;
    scene.start();

    return () => {
      scene.stop();
      sceneRef.current = null;
    };
  }, [demoId]);

  return (
    <main className="lab-demo-page" style={{ '--demo-accent': demo.accent } as React.CSSProperties}>
      <section className="lab-demo-stage">
        <canvas ref={canvasRef} aria-label={`${demo.title} WebGL scene`} />
      </section>

      <header className="lab-demo-topbar">
        <a href="/#lab" className="lab-demo-back">
          <ArrowLeft size={16} />
          Showcase
        </a>
        <div>
          <p>{demo.eyebrow}</p>
          <strong>{demo.title}</strong>
        </div>
        <span>Left drag rotate / Right drag pan / Wheel zoom</span>
      </header>

      <section className="lab-demo-copy">
        <div className="lab-demo-title-row">
          <Icon size={20} />
          <p>{demo.eyebrow}</p>
        </div>
        <h1>{demo.title}</h1>
        <p>{demo.summary}</p>
        <div className="lab-demo-actions">
          <button type="button" onClick={() => sceneRef.current?.resetCamera()}>
            <RotateCcw size={14} />
            Reset camera
          </button>
          <a href="/#lab" title="See docs/webgl-demo-references.md in the project">
            <FileText size={14} />
            Reference notes
          </a>
        </div>
      </section>

      <aside className="lab-demo-panel">
        <div className="lab-demo-metrics">
          {demo.metrics.map((metric) => (
            <div key={metric.label}>
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
            </div>
          ))}
        </div>
        <div className="lab-demo-notes">
          {demo.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      </aside>

      {demoId === 'scroll-scene-director' ? (
        <section className="lab-demo-scroll-track" aria-hidden="true">
          <span>Intro</span>
          <span>Inspect</span>
          <span>Focus</span>
          <span>Resolve</span>
        </section>
      ) : null}
    </main>
  );
}
