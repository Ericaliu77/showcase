import { ArrowUpRight, Github, Mail, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';
import { chunkIntoColumns } from '../content/experimentColumns';
import { experiments } from '../content/experiments';
import { projects } from '../content/projects';
import { HomeScene } from '../webgl/scenes/HomeScene';
import { CityWhiteModelPage } from '../city/components/CityWhiteModelPage';
import { MaterialTexturePage } from '../material-lab/components/MaterialTexturePage';
import { ProductUvDesignPage } from '../product-uv/components/ProductUvDesignPage';
import { PortfolioDemoPage } from '../lab/components/PortfolioDemoPage';
import { labDemos, type LabDemoId } from '../lab/demoCatalog';

const navItems = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Lab', href: '#lab' },
  { label: 'Contact', href: '#contact' },
];

function App() {
  const labMatch = window.location.pathname.match(/^\/lab\/([^/]+)$/);
  const labDemoId = labMatch?.[1] as LabDemoId | undefined;

  if (window.location.pathname === '/lab/city-white-model') {
    return <CityWhiteModelPage />;
  }

  if (window.location.pathname === '/lab/material-texture-model') {
    return <MaterialTexturePage />;
  }

  if (window.location.pathname === '/lab/product-uv-design-lab') {
    return <ProductUvDesignPage />;
  }

  if (labDemoId && labDemoId in labDemos) {
    return <PortfolioDemoPage demoId={labDemoId} />;
  }

  return <HomePage />;
}

function HomePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const projectTags = useMemo(
    () => Array.from(new Set(projects.flatMap((project) => project.tags))).slice(0, 6),
    [],
  );
  const experimentColumns = useMemo(() => chunkIntoColumns(experiments, 2), []);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.08,
      wheelMultiplier: 0.9,
    });
    let frame = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };

    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    const scene = new HomeScene(canvasRef.current);
    scene.start();

    return () => scene.stop();
  }, []);

  return (
    <main>
      <header className="site-header" aria-label="Primary navigation">
        <a className="brand" href="#hero" aria-label="Go to hero">
          Yanan.Lab
        </a>
        <nav className="nav-pill">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="contact-pill" href="mailto:hello@example.com">
          <Mail size={16} />
          Get in touch
        </a>
      </header>

      <section id="hero" className="hero-section">
        <canvas
          className="hero-background-canvas"
          ref={canvasRef}
          aria-label="Interactive WebGL pointer field background"
        />
        <div className="hero-atmosphere" aria-hidden="true" />
        <div className="hero-copy">
          <p className="eyebrow">React / TypeScript / Three.js</p>
          <h1>WebGL interface engineer</h1>
          <p className="hero-lede">
            I build frontend systems where interaction, rendering, and product UI
            meet. This showcase starts as a lightweight WebGL lab and grows through
            focused experiments.
          </p>
          <div className="hero-actions">
            <a className="primary-link" href="#work">
              View work
              <ArrowUpRight size={18} />
            </a>
            <a className="secondary-link" href="#lab">
              Open lab
            </a>
          </div>
        </div>
        <div className="visual-caption">
          <Sparkles size={16} />
          Raw Three.js pointer field
        </div>
      </section>

      <section id="about" className="section-shell about-section">
        <div>
          <p className="eyebrow">About</p>
          <h2>Three.js-first portfolio foundation.</h2>
        </div>
        <div className="about-grid">
          <p>
            The site treats React as the content and interface shell, while the
            visual layer is a raw Three.js system. That keeps room for particle
            trails, shader transitions, physics, postprocessing, and custom render
            loops.
          </p>
          <div className="tag-cloud">
            {projectTags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </section>

      <section id="work" className="section-shell">
        <div className="section-heading">
          <p className="eyebrow">Work</p>
          <h2>Case studies and build notes.</h2>
        </div>
        <div className="project-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.id}>
              <div className="project-orb" />
              <p className="project-status">{project.status}</p>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <div className="project-tags">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="lab" className="section-shell lab-section">
        <div className="section-heading">
          <p className="eyebrow">Lab</p>
          <h2>Visual slots for future WebGL work.</h2>
        </div>
        <div className="experiment-gallery">
          {experimentColumns.map((column, columnIndex) => (
            <div className="experiment-column" key={column.map((experiment) => experiment.id).join('-')}>
              {column.map((experiment, itemIndex) => {
                const experimentIndex = columnIndex * 2 + itemIndex;

                return (
                  <a
                    className={`experiment-card experiment-card--${experiment.preview.size}`}
                    href={experiment.href ?? '#lab'}
                    key={experiment.id}
                    style={{ '--preview-tone': experiment.preview.tone } as React.CSSProperties}
                  >
                    <div className={`experiment-preview experiment-preview--${experiment.preview.pattern}`}>
                      <span className="experiment-index">{String(experimentIndex + 1).padStart(2, '0')}</span>
                      <span className="experiment-preview-title">{experiment.preview.title}</span>
                    </div>
                    <div className="experiment-copy">
                      <div className="experiment-meta">
                        <span>{experiment.renderer}</span>
                        <ArrowUpRight size={16} />
                      </div>
                      <h3>{experiment.name}</h3>
                      <p>{experiment.description}</p>
                    </div>
                  </a>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="section-shell contact-section">
        <p className="eyebrow">Contact</p>
        <h2>Let&apos;s build interaction systems that feel engineered and alive.</h2>
        <div className="contact-actions">
          <a href="mailto:hello@example.com">
            <Mail size={18} />
            Mail
          </a>
          <a href="https://github.com/" target="_blank" rel="noreferrer">
            <Github size={18} />
            GitHub
          </a>
        </div>
      </section>
    </main>
  );
}

export default App;
