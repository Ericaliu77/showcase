import * as THREE from 'three';
import { TrackballControls } from 'three/examples/jsm/controls/TrackballControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createRenderer } from '../../webgl/core/createRenderer';
import { disposeObject } from '../../webgl/core/disposeObject';
import { drawCleanProductTexture } from '../textureCanvas';
import {
  boxUvFaces,
  createDefaultArtworkLayers,
  type ArtworkLayer,
  type ProductUvFaceId,
  UV_CANVAS_SIZE,
} from '../uvLayout';

export type ProductUvDesignSceneOptions = {
  canvas: HTMLCanvasElement;
  textureCanvas: HTMLCanvasElement;
  paperImage?: HTMLImageElement | null;
};

export type ProductUvLightingSettings = {
  exposure: number;
  ambient: number;
  hemisphere: number;
  key: number;
  fill: number;
  underside: number;
  roughness: number;
};

export const defaultProductUvLighting: ProductUvLightingSettings = {
  exposure: 0.94,
  ambient: 2.45,
  hemisphere: 1.25,
  key: 0.95,
  fill: 0.72,
  underside: 0.9,
  roughness: 0.82,
};

export class ProductUvDesignScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  private readonly controls: TrackballControls;
  private readonly clock = new THREE.Clock();
  private readonly texture: THREE.CanvasTexture;
  private readonly material: THREE.MeshStandardMaterial;
  private readonly boxMesh: THREE.Mesh;
  private readonly faceOverlays = new Map<ProductUvFaceId, THREE.Mesh>();
  private readonly layers = createDefaultArtworkLayers();
  private activeFaceId: ProductUvFaceId | null = 'front';
  private frameId = 0;
  private readonly resizeObserver: ResizeObserver;
  private readonly lights = {
    ambient: new THREE.AmbientLight('#fff7ec', defaultProductUvLighting.ambient),
    hemisphere: new THREE.HemisphereLight(
      '#ffffff',
      '#efe1c7',
      defaultProductUvLighting.hemisphere,
    ),
    key: new THREE.DirectionalLight('#fff5df', defaultProductUvLighting.key),
    fill: new THREE.DirectionalLight('#f4fbff', defaultProductUvLighting.fill),
    underside: new THREE.DirectionalLight('#fff0d2', defaultProductUvLighting.underside),
  };
  private width = 1;
  private height = 1;

  constructor(private readonly options: ProductUvDesignSceneOptions) {
    this.renderer = createRenderer(options.canvas, {
      preserveDrawingBuffer: true,
    });
    this.renderer.toneMappingExposure = defaultProductUvLighting.exposure;
    this.renderer.shadowMap.enabled = false;
    this.renderer.setClearColor('#d2d2d2', 1);

    drawCleanProductTexture(options.textureCanvas, {
      activeFaceId: this.activeFaceId,
      layers: this.layers,
      paperImage: this.options.paperImage,
    });

    this.texture = new THREE.CanvasTexture(options.textureCanvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;

    this.material = new THREE.MeshStandardMaterial({
      map: this.texture,
      roughness: defaultProductUvLighting.roughness,
      metalness: 0,
      color: '#fff7ea',
    });

    this.boxMesh = new THREE.Mesh(createPackagingBoxGeometry(), this.material);
    this.boxMesh.castShadow = false;
    this.boxMesh.receiveShadow = false;

    this.camera.position.set(4.7, 1.2, 5.7);
    this.controls = new TrackballControls(this.camera, options.canvas);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.configureControls();
    this.scene.add(this.boxMesh, this.createLightRig());
    this.createFaceOverlays();
    this.applyActiveFace('front');
  }

  start() {
    this.resize();
    window.addEventListener('resize', this.resize);
    this.resizeObserver.observe(this.options.canvas);
    this.tick();
  }

  stop() {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.resize);
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.texture.dispose();
    disposeObject(this.scene);
    this.renderer.dispose();
  }

  getLayers() {
    return this.layers.map((layer) => ({ ...layer }));
  }

  updateLayers(layers: ArtworkLayer[]) {
    this.layers.splice(0, this.layers.length, ...layers);
    this.redrawTexture();
  }

  setActiveFace(faceId: ProductUvFaceId | null) {
    this.activeFaceId = faceId;
    this.applyActiveFace(faceId);
    this.redrawTexture();
  }

  setPaperImage(paperImage: HTMLImageElement | null) {
    this.options.paperImage = paperImage;
    this.redrawTexture();
  }

  updateLighting(settings: ProductUvLightingSettings) {
    this.renderer.toneMappingExposure = settings.exposure;
    this.lights.ambient.intensity = settings.ambient;
    this.lights.hemisphere.intensity = settings.hemisphere;
    this.lights.key.intensity = settings.key;
    this.lights.fill.intensity = settings.fill;
    this.lights.underside.intensity = settings.underside;
    this.material.roughness = settings.roughness;
    this.material.needsUpdate = true;
  }

  resetCamera() {
    this.controls.target.set(-0.2, -0.14, 0);
    this.camera.position.set(4.7, 1.2, 5.7);
    this.controls.update();
  }

  private redrawTexture() {
    drawCleanProductTexture(this.options.textureCanvas, {
      activeFaceId: this.activeFaceId,
      layers: this.layers,
      paperImage: this.options.paperImage,
    });
    this.texture.needsUpdate = true;
  }

  private configureControls() {
    this.controls.target.set(-0.2, -0.14, 0);
    this.controls.rotateSpeed = 3.2;
    this.controls.zoomSpeed = 1.05;
    this.controls.panSpeed = 0;
    this.controls.noPan = true;
    this.controls.staticMoving = false;
    this.controls.dynamicDampingFactor = 0.11;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 8;
  }

  private createLightRig() {
    const group = new THREE.Group();
    this.lights.key.position.set(-3, 4, 4);
    this.lights.fill.position.set(4, -2, 3);
    this.lights.underside.position.set(0, -4, 2.2);

    group.add(
      this.lights.ambient,
      this.lights.hemisphere,
      this.lights.key,
      this.lights.fill,
      this.lights.underside,
    );
    return group;
  }

  private createFaceOverlays() {
    const overlays: Array<{
      id: ProductUvFaceId;
      position: THREE.Vector3;
      rotation: THREE.Euler;
      size: [number, number];
    }> = [
      {
        id: 'front',
        position: new THREE.Vector3(0, 0, 0.761),
        rotation: new THREE.Euler(0, 0, 0),
        size: [3.4, 0.72],
      },
      {
        id: 'back',
        position: new THREE.Vector3(0, 0, -0.761),
        rotation: new THREE.Euler(0, Math.PI, 0),
        size: [3.4, 0.72],
      },
      {
        id: 'left',
        position: new THREE.Vector3(-1.711, 0, 0),
        rotation: new THREE.Euler(0, -Math.PI / 2, 0),
        size: [1.5, 0.72],
      },
      {
        id: 'right',
        position: new THREE.Vector3(1.711, 0, 0),
        rotation: new THREE.Euler(0, Math.PI / 2, 0),
        size: [1.5, 0.72],
      },
      {
        id: 'top',
        position: new THREE.Vector3(0, 0.371, 0),
        rotation: new THREE.Euler(-Math.PI / 2, 0, 0),
        size: [3.4, 1.5],
      },
      {
        id: 'bottom',
        position: new THREE.Vector3(0, -0.371, 0),
        rotation: new THREE.Euler(Math.PI / 2, 0, 0),
        size: [3.4, 1.5],
      },
    ];

    overlays.forEach((overlay) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(...overlay.size),
        new THREE.MeshBasicMaterial({
          color: '#ff6b2b',
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      mesh.position.copy(overlay.position);
      mesh.rotation.copy(overlay.rotation);
      this.faceOverlays.set(overlay.id, mesh);
      this.scene.add(mesh);
    });
  }

  private applyActiveFace(faceId: ProductUvFaceId | null) {
    this.faceOverlays.forEach((mesh, id) => {
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = id === faceId ? 0.18 : 0;
    });
  }

  private resize = () => {
    const rect = this.options.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height, false);
    this.controls.handleResize();
  };

  private tick = () => {
    const elapsed = this.clock.getElapsedTime();
    this.boxMesh.rotation.y = Math.sin(elapsed * 0.35) * 0.025;
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.frameId = requestAnimationFrame(this.tick);
  };
}

function createPackagingBoxGeometry() {
  const geometry = new RoundedBoxGeometry(3.4, 0.72, 1.5, 3, 0.08);
  const uvAttribute = geometry.getAttribute('uv') as THREE.BufferAttribute;
  const faceIds: ProductUvFaceId[] = [
    'right',
    'left',
    'top',
    'bottom',
    'front',
    'back',
  ];

  const positionAttribute = geometry.getAttribute('position') as THREE.BufferAttribute;
  const normalAttribute = geometry.getAttribute('normal') as THREE.BufferAttribute;

  faceIds.forEach((faceId, faceIndex) => {
    const rect = boxUvFaces.find((face) => face.id === faceId)?.rect;
    if (!rect) {
      return;
    }

    const u0 = rect.x / UV_CANVAS_SIZE;
    const u1 = (rect.x + rect.width) / UV_CANVAS_SIZE;
    const v0 = 1 - (rect.y + rect.height) / UV_CANVAS_SIZE;
    const v1 = 1 - rect.y / UV_CANVAS_SIZE;
    const firstVertex = faceIndex * uvAttribute.count / faceIds.length;
    const vertexCount = uvAttribute.count / faceIds.length;
    const axis = getFaceUvAxes(faceId);

    for (let index = firstVertex; index < firstVertex + vertexCount; index += 1) {
      const localU = normalizeAxisPosition(
        positionAttribute.getComponent(index, axis.uComponent),
        axis.uMin,
        axis.uMax,
      );
      const localV = normalizeAxisPosition(
        positionAttribute.getComponent(index, axis.vComponent),
        axis.vMin,
        axis.vMax,
      );
      const normalX = normalAttribute.getX(index);
      const normalY = normalAttribute.getY(index);
      const normalZ = normalAttribute.getZ(index);
      const blend = Math.min(
        0.08,
        Math.max(0, (1 - Math.max(Math.abs(normalX), Math.abs(normalY), Math.abs(normalZ))) * 0.12),
      );

      uvAttribute.setXY(
        index,
        THREE.MathUtils.lerp(u0, u1, THREE.MathUtils.clamp(localU, blend, 1 - blend)),
        THREE.MathUtils.lerp(v0, v1, THREE.MathUtils.clamp(localV, blend, 1 - blend)),
      );
    }
  });

  uvAttribute.needsUpdate = true;
  return geometry;
}

function normalizeAxisPosition(value: number, min: number, max: number) {
  return (value - min) / (max - min);
}

function getFaceUvAxes(faceId: ProductUvFaceId) {
  switch (faceId) {
    case 'left':
    case 'right':
      return { uComponent: 2, uMin: -0.75, uMax: 0.75, vComponent: 1, vMin: -0.36, vMax: 0.36 };
    case 'top':
    case 'bottom':
      return { uComponent: 0, uMin: -1.7, uMax: 1.7, vComponent: 2, vMin: -0.75, vMax: 0.75 };
    case 'front':
    case 'back':
    default:
      return { uComponent: 0, uMin: -1.7, uMax: 1.7, vComponent: 1, vMin: -0.36, vMax: 0.36 };
  }
}
