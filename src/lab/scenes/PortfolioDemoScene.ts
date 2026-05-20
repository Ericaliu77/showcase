import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createRenderer } from '../../webgl/core/createRenderer';
import { disposeObject } from '../../webgl/core/disposeObject';
import type { LabDemoId } from '../demoCatalog';

type PortfolioDemoSceneOptions = {
  canvas: HTMLCanvasElement;
  mode: LabDemoId;
};

const modeColors: Record<LabDemoId, string> = {
  'scroll-scene-director': '#d7ff64',
  'gpgpu-particles': '#7ce0ff',
  'postprocessing-playground': '#ff6b2b',
};

export class PortfolioDemoScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);
  private readonly controls: OrbitControls;
  private readonly clock = new THREE.Clock();
  private readonly group = new THREE.Group();
  private readonly particleMaterial: THREE.ShaderMaterial;
  private readonly mainMaterial: THREE.ShaderMaterial;
  private readonly mode: LabDemoId;
  private frameId = 0;
  private scrollProgress = 0;

  constructor(private readonly options: PortfolioDemoSceneOptions) {
    this.mode = options.mode;
    this.renderer = createRenderer(options.canvas);
    this.renderer.setClearColor('#05090c', 1);
    this.camera.position.set(0, 2.2, 12);
    this.controls = new OrbitControls(this.camera, options.canvas);
    this.configureControls();

    this.mainMaterial = this.createMainMaterial();
    this.particleMaterial = this.createParticleMaterial();
    this.group.add(this.createHeroObject(), this.createParticleSystem(), this.createGrid());
    this.scene.add(this.group, this.createLights());
  }

  start() {
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('scroll', this.handleScroll, { passive: true });
    this.tick();
  }

  stop() {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('scroll', this.handleScroll);
    this.controls.dispose();
    disposeObject(this.scene);
    this.renderer.dispose();
  }

  resetCamera() {
    this.camera.position.set(0, 2.2, 12);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  private readonly resize = () => {
    const rect = this.options.canvas.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  };

  private readonly handleScroll = () => {
    const scrollable = Math.max(document.body.scrollHeight - window.innerHeight, 1);
    this.scrollProgress = THREE.MathUtils.clamp(window.scrollY / scrollable, 0, 1);
  };

  private readonly tick = () => {
    const elapsed = this.clock.elapsedTime;
    const progress = this.mode === 'scroll-scene-director' ? this.scrollProgress : 0.45;
    const accent = new THREE.Color(modeColors[this.mode]);

    this.mainMaterial.uniforms.uTime.value = elapsed;
    this.mainMaterial.uniforms.uProgress.value = progress;
    this.particleMaterial.uniforms.uTime.value = elapsed;
    this.particleMaterial.uniforms.uProgress.value = progress;

    if (this.mode === 'scroll-scene-director') {
      this.group.rotation.y = progress * Math.PI * 1.3 + elapsed * 0.08;
      this.group.position.y = THREE.MathUtils.lerp(-0.5, 0.9, progress);
      this.camera.position.z = THREE.MathUtils.lerp(13, 7.2, progress);
      this.camera.position.x = THREE.MathUtils.lerp(-2.2, 2.2, progress);
      this.camera.lookAt(0, 0, 0);
    } else {
      this.group.rotation.y += 0.0028;
      this.group.rotation.x = Math.sin(elapsed * 0.22) * 0.12;
    }

    if (this.mode === 'postprocessing-playground') {
      this.renderer.toneMappingExposure = 1.08 + Math.sin(elapsed * 0.8) * 0.1;
    }

    this.scene.background = new THREE.Color('#05090c').lerp(accent, 0.02);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.frameId = requestAnimationFrame(this.tick);
  };

  private configureControls() {
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 24;
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  private createHeroObject() {
    const geometry =
      this.mode === 'postprocessing-playground'
        ? new THREE.TorusKnotGeometry(1.65, 0.42, 180, 18)
        : new THREE.IcosahedronGeometry(2.05, 32);
    const mesh = new THREE.Mesh(geometry, this.mainMaterial);
    mesh.castShadow = true;
    return mesh;
  }

  private createParticleSystem() {
    const count = this.mode === 'gpgpu-particles' ? 12000 : 4200;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    for (let index = 0; index < count; index += 1) {
      const radius = 2.8 + Math.random() * 5.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      positions[index * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[index * 3 + 1] = Math.cos(phi) * radius * 0.72;
      positions[index * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
      seeds[index] = Math.random();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    return new THREE.Points(geometry, this.particleMaterial);
  }

  private createGrid() {
    const grid = new THREE.GridHelper(18, 18, '#243a3f', '#142025');
    grid.position.y = -2.6;
    grid.material.opacity = 0.34;
    grid.material.transparent = true;
    return grid;
  }

  private createLights() {
    const group = new THREE.Group();
    const ambient = new THREE.HemisphereLight('#dffcff', '#071113', 1.2);
    const key = new THREE.DirectionalLight(modeColors[this.mode], 3.4);
    const fill = new THREE.PointLight('#ffffff', 18, 24);
    key.position.set(4, 6, 5);
    fill.position.set(-4, 1.5, 5);
    group.add(ambient, key, fill);
    return group;
  }

  private createMainMaterial() {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uAccent: { value: new THREE.Color(modeColors[this.mode]) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        uniform float uTime;
        uniform float uProgress;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vec3 displaced = position + normal * (sin(position.y * 4.0 + uTime) * 0.08);
          displaced += normal * uProgress * 0.28;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        uniform vec3 uAccent;
        uniform float uTime;
        uniform float uProgress;

        void main() {
          float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.0);
          float bands = smoothstep(0.18, 0.96, sin(vPosition.y * 7.0 + uTime * 1.4) * 0.5 + 0.5);
          vec3 base = mix(vec3(0.04, 0.08, 0.09), uAccent, 0.28 + bands * 0.18);
          vec3 color = base + uAccent * fresnel * (0.55 + uProgress * 0.35);
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });
  }

  private createParticleMaterial() {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uAccent: { value: new THREE.Color(modeColors[this.mode]) },
      },
      vertexShader: `
        attribute float aSeed;
        varying float vSeed;
        uniform float uTime;
        uniform float uProgress;

        void main() {
          vSeed = aSeed;
          vec3 p = position;
          float wave = sin(uTime * (0.45 + aSeed) + length(position) * 1.4);
          p.xz *= 1.0 + wave * 0.055 + uProgress * 0.08;
          p.y += cos(uTime * 0.8 + aSeed * 8.0) * 0.28;
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (2.0 + aSeed * 2.4) * (10.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying float vSeed;
        uniform vec3 uAccent;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float alpha = 1.0 - smoothstep(0.08, 0.5, length(uv));
          vec3 color = mix(vec3(0.46, 0.88, 1.0), uAccent, vSeed);
          gl_FragColor = vec4(color, alpha * 0.72);
        }
      `,
    });
  }
}
