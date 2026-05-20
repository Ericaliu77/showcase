import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { FlakesTexture } from 'three/examples/jsm/textures/FlakesTexture.js';
import { createRenderer } from '../../webgl/core/createRenderer';
import { disposeObject } from '../../webgl/core/disposeObject';
import { getModelFitTransform } from '../modelFit';
import type {
  BackgroundPresetId,
  LightPresetId,
  MaterialPresetId,
  TexturePresetId,
} from '../materialPresets';
import { getDefaultLightPreset, lightPresets } from '../materialPresets';

export type MaterialTextureSceneState = {
  material: MaterialPresetId;
  texture: TexturePresetId;
  background: BackgroundPresetId;
  lightPreset: LightPresetId;
  showLights: boolean;
  lightIntensity: {
    key: number;
    fill: number;
    rim: number;
  };
  rotate: boolean;
};

export type MaterialTextureSceneOptions = {
  canvas: HTMLCanvasElement;
  modelUrl: string;
  onLoad?: () => void;
  onError?: (message: string) => void;
  onUvStatus?: (hasUv: boolean) => void;
};

export class MaterialTextureScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  private readonly controls: OrbitControls;
  private readonly clock = new THREE.Clock();
  private readonly pmremGenerator: THREE.PMREMGenerator;
  private readonly loader = new OBJLoader();
  private readonly modelRoot = new THREE.Group();
  private readonly referenceRoot = new THREE.Group();
  private readonly lightRig = new THREE.Group();
  private readonly lightMarkers = new THREE.Group();
  private readonly originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private readonly textureCache = new Map<string, THREE.Texture>();
  private readonly textureLoader = new THREE.TextureLoader();
  private readonly keyLight = new THREE.DirectionalLight('#ffffff', 4.8);
  private readonly fillLight = new THREE.PointLight('#8ddcff', 4.5, 8);
  private readonly rimLight = new THREE.SpotLight('#ff8a4e', 8, 10, Math.PI / 5, 0.45);
  private frameId = 0;
  private modelObject: THREE.Object3D | null = null;
  private modelHasUv = false;
  private width = 1;
  private height = 1;
  private currentState: MaterialTextureSceneState = {
    material: 'original',
    texture: 'external-pbr',
    background: 'dark-room',
    lightPreset: getDefaultLightPreset().id,
    showLights: true,
    lightIntensity: getDefaultLightPreset().settings,
    rotate: true,
  };

  constructor(private readonly options: MaterialTextureSceneOptions) {
    this.renderer = createRenderer(options.canvas);
    this.renderer.setClearColor('#f0ece2', 1);
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.camera.position.set(3.4, 2.1, 4.2);
    this.controls = new OrbitControls(this.camera, options.canvas);
    this.configureControls();
    this.configureLights();
    this.scene.add(
      this.modelRoot,
      this.referenceRoot,
      this.createGround(),
      this.createLights(),
    );
    this.applyBackground('dark-room');
    this.applyLightState();
  }

  start() {
    this.resize();
    window.addEventListener('resize', this.resize);
    this.loadModel();
    this.tick();
  }

  stop() {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.resize);
    this.controls.dispose();
    this.pmremGenerator.dispose();
    this.disposeGeneratedTextures();
    disposeObject(this.scene);
    this.renderer.dispose();
  }

  update(state: Partial<MaterialTextureSceneState>) {
    this.currentState = {
      ...this.currentState,
      ...state,
    };

    if (state.background) {
      this.applyBackground(state.background);
    }

    if (state.lightPreset) {
      const preset = lightPresets.find((entry) => entry.id === state.lightPreset);
      if (preset) {
        this.currentState.lightIntensity = preset.settings;
      }
    }

    if (state.lightPreset || state.lightIntensity || state.showLights !== undefined) {
      this.applyLightState();
    }

    if (state.material || state.texture) {
      this.applyMaterialPreset();
    }
  }

  resetCamera() {
    this.controls.target.set(0, 0.75, 0);
    this.camera.position.set(3.4, 2.1, 4.2);
    this.controls.update();
  }

  private loadModel() {
    this.loader.load(
      this.options.modelUrl,
      (object) => {
        this.modelObject = object;
        this.prepareModel(object);
        this.options.onUvStatus?.(this.modelHasUv);
        this.modelRoot.add(object);
        this.fitModel(object);
        this.createReferenceObjects();
        this.applyMaterialPreset();
        this.options.onLoad?.();
      },
      undefined,
      (error) => {
        this.options.onError?.(
          error instanceof Error ? error.message : 'Failed to load milk carton model',
        );
      },
    );
  }

  private prepareModel(root: THREE.Object3D) {
    root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) {
        return;
      }

      this.originalMaterials.set(child, child.material);
      this.modelHasUv = this.modelHasUv || Boolean(child.geometry.getAttribute('uv'));
      child.castShadow = true;
      child.receiveShadow = true;
    });
  }

  private fitModel(root: THREE.Object3D) {
    const box = new THREE.Box3().setFromObject(root);
    const transform = getModelFitTransform(box, 2.4);

    root.position.copy(transform.position);
    root.scale.setScalar(transform.scale);
    this.controls.target.copy(transform.target);
    this.controls.update();
  }

  private applyMaterialPreset() {
    if (!this.modelObject) {
      return;
    }

    const texture = this.createTextureForState();
    const pbrMaps =
      this.currentState.texture === 'external-pbr'
        ? this.createExternalPbrTextures()
        : undefined;
    const normalMap =
      this.currentState.texture === 'flake-normal'
        ? this.createFlakeNormalTexture()
        : pbrMaps?.normalMap
          ?? undefined;

    this.modelObject.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) {
        return;
      }

      if (this.currentState.material === 'original') {
        this.disposeActiveOverrideMaterial(child.material);
        child.material = this.createMaterial(texture, normalMap, pbrMaps);
        return;
      }

      this.disposeActiveOverrideMaterial(child.material);
      child.material = this.createMaterial(texture, normalMap, pbrMaps);
    });

    this.referenceRoot.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        this.disposeActiveOverrideMaterial(child.material);
        child.material = this.createMaterial(texture, normalMap, pbrMaps);
      }
    });
  }

  private disposeActiveOverrideMaterial(material: THREE.Material | THREE.Material[]) {
    const materials = Array.isArray(material) ? material : [material];
    const originalMaterials = new Set(
      Array.from(this.originalMaterials.values()).flatMap((entry) =>
        Array.isArray(entry) ? entry : [entry],
      ),
    );

    materials.forEach((entry) => {
      if (!originalMaterials.has(entry)) {
        entry.dispose();
      }
    });
  }

  private createMaterial(
    texture: THREE.Texture | undefined,
    normalMap: THREE.Texture | undefined,
    pbrMaps?: {
      map: THREE.Texture;
      aoMap: THREE.Texture;
      metalnessMap: THREE.Texture;
      roughnessMap: THREE.Texture;
      normalMap: THREE.Texture;
    },
  ) {
    const map =
      this.currentState.texture === 'flake-normal'
        ? undefined
        : pbrMaps?.map ?? texture;

    switch (this.currentState.material) {
      case 'standard':
        return new THREE.MeshStandardMaterial({
          color: '#f7ead2',
          map,
          normalMap,
          aoMap: pbrMaps?.aoMap,
          metalnessMap: pbrMaps?.metalnessMap,
          roughnessMap: pbrMaps?.roughnessMap,
          roughness: 0.88,
          metalness: 0,
        });
      case 'physical-clearcoat':
        return new THREE.MeshPhysicalMaterial({
          color: '#ffe0a8',
          map,
          normalMap,
          aoMap: pbrMaps?.aoMap,
          metalnessMap: pbrMaps?.metalnessMap,
          roughnessMap: pbrMaps?.roughnessMap,
          roughness: 0.18,
          metalness: 0.02,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
          sheen: 0.4,
          sheenColor: '#ffffff',
        });
      case 'physical-transmission':
        return new THREE.MeshPhysicalMaterial({
          color: '#d9f4ff',
          map,
          normalMap,
          aoMap: pbrMaps?.aoMap,
          roughnessMap: pbrMaps?.roughnessMap,
          roughness: 0.08,
          metalness: 0,
          transmission: 0.62,
          thickness: 0.75,
          ior: 1.38,
          transparent: true,
          opacity: 0.72,
        });
      case 'toon':
        return new THREE.MeshToonMaterial({
          color: '#ffcf4a',
          map,
        });
      case 'normal':
        return new THREE.MeshNormalMaterial();
      case 'matcap':
        return new THREE.MeshMatcapMaterial({
          color: '#ffdf94',
          matcap: this.createMatcapTexture(),
        });
      case 'original':
        return new THREE.MeshStandardMaterial({
          color: '#ffffff',
          map,
          normalMap,
          aoMap: pbrMaps?.aoMap,
          metalnessMap: pbrMaps?.metalnessMap,
          roughnessMap: pbrMaps?.roughnessMap,
          roughness: 0.62,
          metalness: 0.02,
        });
    }
  }

  private createTextureForState() {
    switch (this.currentState.texture) {
      case 'checker':
        return this.createCheckerTexture();
      case 'stripes':
        return this.createStripeTexture();
      case 'milk-label':
        return this.createMilkLabelTexture();
      case 'flake-normal':
      case 'external-pbr':
      case 'none':
        return undefined;
    }
  }

  private createExternalPbrTextures() {
    const basePath = '/models/milk-carton-pbr/';
    const map = this.loadExternalTexture('pbr-albedo', `${basePath}MilkCartonAlbedo.png`, true);
    const normalMap = this.loadExternalTexture(
      'pbr-normal',
      `${basePath}MilkCartonNormal.png`,
      false,
    );
    const aoMap = this.loadExternalTexture('pbr-ao', `${basePath}MilkCartonAO.png`, false);
    const metalnessMap = this.loadExternalTexture(
      'pbr-metal',
      `${basePath}MilkCartonMetal.png`,
      false,
    );
    const roughnessMap = this.loadExternalTexture(
      'pbr-rough',
      `${basePath}MilkCartonRough.png`,
      false,
    );

    return {
      map,
      normalMap,
      aoMap,
      metalnessMap,
      roughnessMap,
    };
  }

  private loadExternalTexture(key: string, url: string, color: boolean) {
    const cached = this.textureCache.get(key);
    if (cached) {
      return cached;
    }

    const texture = this.textureLoader.load(url);
    texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    this.textureCache.set(key, texture);
    return texture;
  }

  private createCheckerTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    if (!context) {
      return undefined;
    }

    const cells = 8;
    for (let y = 0; y < cells; y += 1) {
      for (let x = 0; x < cells; x += 1) {
        context.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#1d7f78';
        context.fillRect((x * 512) / cells, (y * 512) / cells, 512 / cells, 512 / cells);
      }
    }

    return this.trackTexture('checker', new THREE.CanvasTexture(canvas));
  }

  private createStripeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    if (!context) {
      return undefined;
    }

    context.fillStyle = '#f5ead6';
    context.fillRect(0, 0, 512, 512);
    for (let index = 0; index < 12; index += 1) {
      context.fillStyle = index % 2 === 0 ? '#ff6b2b' : '#1d7f78';
      context.fillRect(index * 44, 0, 24, 512);
    }

    return this.trackTexture('stripes', new THREE.CanvasTexture(canvas));
  }

  private createMilkLabelTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    if (!context) {
      return undefined;
    }

    context.fillStyle = '#fff8ea';
    context.fillRect(0, 0, 512, 512);
    context.fillStyle = '#107a8b';
    context.fillRect(0, 0, 512, 118);
    context.fillStyle = '#f1c84b';
    context.fillRect(0, 118, 512, 22);
    context.fillStyle = '#ef6a3a';
    context.fillRect(0, 384, 512, 128);
    context.fillStyle = '#ffffff';
    context.beginPath();
    context.arc(118, 254, 64, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#107a8b';
    context.beginPath();
    context.moveTo(116, 204);
    context.bezierCurveTo(80, 242, 74, 282, 116, 306);
    context.bezierCurveTo(158, 282, 152, 242, 116, 204);
    context.fill();
    context.fillStyle = '#171717';
    context.font = '900 72px sans-serif';
    context.textAlign = 'center';
    context.fillText('MILK', 306, 276);
    context.font = '700 28px sans-serif';
    context.fillText('whole milk', 306, 326);

    return this.trackTexture('milk-label', new THREE.CanvasTexture(canvas));
  }

  private createFlakeNormalTexture() {
    const cached = this.textureCache.get('flake-normal');
    if (cached) {
      return cached;
    }

    const texture = new THREE.CanvasTexture(new FlakesTexture());
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(9, 9);
    return this.trackTexture('flake-normal', texture);
  }

  private createMatcapTexture() {
    const cached = this.textureCache.get('matcap');
    if (cached) {
      return cached;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    if (!context) {
      return undefined;
    }

    const gradient = context.createRadialGradient(88, 70, 12, 128, 128, 138);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.28, '#ffd36f');
    gradient.addColorStop(0.72, '#8f4d30');
    gradient.addColorStop(1, '#171717');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);

    return this.trackTexture('matcap', new THREE.CanvasTexture(canvas));
  }

  private trackTexture(key: string, texture: THREE.Texture | undefined) {
    const cached = this.textureCache.get(key);
    if (cached) {
      return cached;
    }

    if (!texture) {
      return undefined;
    }

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.needsUpdate = true;
    this.textureCache.set(key, texture);
    return texture;
  }

  private disposeGeneratedTextures() {
    this.textureCache.forEach((texture) => texture.dispose());
    this.textureCache.clear();
  }

  private applyBackground(background: BackgroundPresetId) {
    this.scene.environment?.dispose();
    const floor = this.scene.getObjectByName('material-lab-floor') as
      | THREE.Mesh<THREE.CircleGeometry, THREE.MeshStandardMaterial>
      | undefined;
    const grid = this.scene.getObjectByName('material-lab-grid') as
      | THREE.GridHelper
      | undefined;

    if (background === 'studio') {
      this.renderer.setClearColor('#d8d0c1', 1);
      this.scene.background = new THREE.Color('#d8d0c1');
      this.scene.environment = this.pmremGenerator.fromScene(
        new RoomEnvironment(),
        0.04,
      ).texture;
      this.updateGround(floor, grid, '#8d8577', '#5c594f', '#d7a04e');
      return;
    }

    if (background === 'warm-grid') {
      this.renderer.setClearColor('#e7dccb', 1);
      this.scene.background = new THREE.Color('#e7dccb');
      this.scene.environment = null;
      this.updateGround(floor, grid, '#706b61', '#5b574f', '#ff6b2b');
      return;
    }

    this.renderer.setClearColor('#151615', 1);
    this.scene.background = new THREE.Color('#151615');
    this.updateGround(floor, grid, '#2b2d2b', '#484b46', '#ff8a4e');
    this.scene.environment = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.02).texture;
  }

  private updateGround(
    floor: THREE.Mesh<THREE.CircleGeometry, THREE.MeshStandardMaterial> | undefined,
    grid: THREE.GridHelper | undefined,
    floorColor: THREE.ColorRepresentation,
    gridColor: THREE.ColorRepresentation,
    accentColor: THREE.ColorRepresentation,
  ) {
    if (floor) {
      floor.material.color.set(floorColor);
    }

    if (grid) {
      const material = grid.material;
      const materials = Array.isArray(material) ? material : [material];
      materials[0]?.color.set(accentColor);
      materials[1]?.color.set(gridColor);
    }
  }

  private createGround() {
    const grid = new THREE.GridHelper(8, 24, '#ff6b2b', '#d3cdc0');
    grid.name = 'material-lab-grid';
    grid.position.y = -0.01;

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.2, 96),
      new THREE.MeshStandardMaterial({
        color: '#2b2d2b',
        roughness: 0.86,
        metalness: 0,
      }),
    );
    floor.name = 'material-lab-floor';
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;

    const group = new THREE.Group();
    group.add(floor, grid);
    return group;
  }

  private createLights() {
    const group = new THREE.Group();
    const ambient = new THREE.HemisphereLight('#fff5dd', '#324b4a', 0.55);

    group.add(ambient, this.lightRig, this.lightMarkers);
    return group;
  }

  private configureLights() {
    this.keyLight.name = 'Key';
    this.keyLight.position.set(-3.4, 4.2, 3.2);
    this.fillLight.name = 'Fill';
    this.fillLight.position.set(3.1, 2, 2.7);
    this.rimLight.name = 'Rim';
    this.rimLight.position.set(0.8, 3.4, -3.6);
    this.rimLight.target.position.set(0, 1.1, 0);

    this.lightRig.add(this.keyLight, this.fillLight, this.rimLight, this.rimLight.target);
    this.lightMarkers.add(
      this.createLightMarker('KEY', this.keyLight.position, '#ffffff'),
      this.createLightMarker('FILL', this.fillLight.position, '#8ddcff'),
      this.createLightMarker('RIM', this.rimLight.position, '#ff8a4e'),
    );
  }

  private applyLightState() {
    const { key, fill, rim } = this.currentState.lightIntensity;
    this.keyLight.intensity = key;
    this.fillLight.intensity = fill * 4.5;
    this.rimLight.intensity = rim * 3.2;
    this.lightMarkers.visible = this.currentState.showLights;
  }

  private createLightMarker(
    label: string,
    position: THREE.Vector3,
    color: THREE.ColorRepresentation,
  ) {
    const group = new THREE.Group();
    group.position.copy(position);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 18, 18),
      new THREE.MeshBasicMaterial({ color }),
    );
    const beam = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        position.clone().multiplyScalar(-1),
      ]),
      new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.44,
      }),
    );
    const labelSprite = this.createLabelSprite(label, color);
    labelSprite.position.set(0, 0.18, 0);
    group.add(sphere, beam, labelSprite);
    return group;
  }

  private createLabelSprite(label: string, color: THREE.ColorRepresentation) {
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 64;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = 'rgba(0, 0, 0, 0.62)';
      context.fillRect(0, 0, 192, 64);
      context.strokeStyle = new THREE.Color(color).getStyle();
      context.lineWidth = 4;
      context.strokeRect(2, 2, 188, 60);
      context.fillStyle = '#ffffff';
      context.font = '900 30px sans-serif';
      context.textAlign = 'center';
      context.fillText(label, 96, 42);
    }

    const texture = this.trackTexture(`label-${label}`, new THREE.CanvasTexture(canvas));
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
      }),
    );
    sprite.scale.set(0.42, 0.14, 1);
    return sprite;
  }

  private createReferenceObjects() {
    this.referenceRoot.clear();

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 48, 32),
      new THREE.MeshStandardMaterial({ color: '#ffffff' }),
    );
    sphere.position.set(-2.15, 0.36, -0.95);

    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.58, 0.58, 4, 4, 4),
      new THREE.MeshStandardMaterial({ color: '#ffffff' }),
    );
    box.position.set(2.15, 0.29, -0.95);
    box.rotation.set(0.2, 0.62, 0.05);

    const swatch = new THREE.Mesh(
      new THREE.PlaneGeometry(0.82, 0.56),
      new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide }),
    );
    swatch.position.set(0, 0.36, -2.05);
    swatch.rotation.x = -0.18;

    this.referenceRoot.add(sphere, box, swatch);
  }

  private configureControls() {
    this.controls.target.set(0, 0.75, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enableRotate = true;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.minDistance = 1.4;
    this.controls.maxDistance = 10;
    this.controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
    this.controls.update();
  }

  private readonly resize = () => {
    const rect = this.options.canvas.getBoundingClientRect();
    this.width = Math.max(rect.width, 1);
    this.height = Math.max(rect.height, 1);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height, false);
  };

  private readonly tick = () => {
    const delta = this.clock.getDelta();
    if (this.currentState.rotate && this.modelRoot.children.length > 0) {
      this.modelRoot.rotation.y += delta * 0.25;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.frameId = requestAnimationFrame(this.tick);
  };
}
