import * as THREE from 'three';
import { createRenderer } from '../core/createRenderer';
import { disposeObject } from '../core/disposeObject';
import { ParticleField } from '../objects/ParticleField';
import { MouseTrail } from '../objects/MouseTrail';
import { ShaderOrb } from '../objects/ShaderOrb';
import { PointerTracker } from '../systems/PointerTracker';

export class HomeScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  private readonly clock = new THREE.Clock();
  private readonly pointer = new PointerTracker();
  private readonly pointerWorld = new THREE.Vector3();
  private readonly orb = new ShaderOrb();
  private readonly particles = new ParticleField();
  private readonly trail = new MouseTrail();
  private frameId = 0;
  private width = 1;
  private height = 1;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = createRenderer(canvas);
    this.renderer.setClearColor('#04090c', 1);
    this.camera.position.set(0, 0.1, 8.2);
    this.scene.add(this.createLights(), this.orb, this.particles, this.trail);
    this.orb.position.set(0, 0.05, -0.7);
    this.orb.scale.setScalar(1.55);
    this.particles.position.set(0, 0, -0.7);
    this.particles.scale.setScalar(1.25);
  }

  start() {
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.handlePointerMove);
    this.tick();
  }

  stop() {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    disposeObject(this.scene);
    this.renderer.dispose();
  }

  private readonly resize = () => {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(rect.width, 1);
    this.height = Math.max(rect.height, 1);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height, false);
  };

  private readonly handlePointerMove = (event: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.setFromClientPoint(
      event.clientX - rect.left,
      event.clientY - rect.top,
      this.width,
      this.height,
    );
  };

  private readonly tick = () => {
    const delta = this.clock.getDelta();
    const elapsed = this.clock.elapsedTime;
    this.pointer.update(delta);

    const pointer = this.pointer.snapshot();
    this.orb.update(elapsed, pointer.normalized);
    this.particles.update(elapsed, pointer.normalized, pointer.velocity);
    this.trail.update(this.getPointerWorldPosition(pointer.normalized));

    this.camera.position.x = pointer.normalized.x * 0.22;
    this.camera.position.y = 0.1 + pointer.normalized.y * 0.13;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
    this.frameId = requestAnimationFrame(this.tick);
  };

  private createLights() {
    const group = new THREE.Group();
    const key = new THREE.DirectionalLight('#a9eaff', 2.4);
    const fill = new THREE.PointLight('#0a7cc7', 28, 12);
    const rim = new THREE.PointLight('#d7ff64', 8, 9);
    const ambient = new THREE.AmbientLight('#8bc9d8', 0.9);

    key.position.set(3, 4, 5);
    fill.position.set(-3, -1, 3);
    rim.position.set(2.5, -1.8, 2);
    group.add(key, fill, rim, ambient);

    return group;
  }

  private getPointerWorldPosition(pointer: THREE.Vector2) {
    const distance = Math.abs(this.camera.position.z - 0.75);
    const visibleHeight =
      2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2) * distance;
    const visibleWidth = visibleHeight * this.camera.aspect;

    this.pointerWorld.set(
      pointer.x * visibleWidth * 0.5,
      pointer.y * visibleHeight * 0.5,
      0.75,
    );

    return this.pointerWorld;
  }
}
