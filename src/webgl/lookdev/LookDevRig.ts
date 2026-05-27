import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  cloneLookDevState,
  getDefaultLookDevState,
  lookDevPresets,
  type LookDevBackgroundId,
  type LookDevLightId,
  type LookDevLightSettings,
  type LookDevState,
} from './lookDevPresets';

type LookDevRigOptions = {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
};

type GroundTargets = {
  floor?: THREE.Mesh<THREE.CircleGeometry, THREE.MeshStandardMaterial>;
  grid?: THREE.GridHelper;
};

export class LookDevRig {
  private readonly pmremGenerator: THREE.PMREMGenerator;
  private readonly root = new THREE.Group();
  private readonly lightMarkers = new THREE.Group();
  private readonly nativeHelpers = new THREE.Group();
  private readonly axesHelper = new THREE.AxesHelper(1.5);
  private readonly boundingBoxHelper = new THREE.Box3Helper(new THREE.Box3(), '#47d7ac');
  private readonly hemisphereLight = new THREE.HemisphereLight('#fff5dd', '#324b4a', 0.55);
  private readonly lights = {
    key: {
      directional: new THREE.DirectionalLight('#ffffff', 4.8),
      point: new THREE.PointLight('#ffffff', 4.8, 8),
      spot: new THREE.SpotLight('#ffffff', 4.8, 10, Math.PI / 5, 0.45),
    },
    fill: {
      directional: new THREE.DirectionalLight('#8ddcff', 4.5),
      point: new THREE.PointLight('#8ddcff', 4.5, 8),
      spot: new THREE.SpotLight('#8ddcff', 4.5, 8, Math.PI / 4, 0.45),
    },
    rim: {
      directional: new THREE.DirectionalLight('#ff8a4e', 8),
      point: new THREE.PointLight('#ff8a4e', 8, 10),
      spot: new THREE.SpotLight('#ff8a4e', 8, 10, Math.PI / 5, 0.45),
    },
  } satisfies Record<LookDevLightId, Record<LookDevLightSettings['type'], THREE.Light>>;
  private readonly lightHelpers = {
    key: {
      directional: new THREE.DirectionalLightHelper(this.lights.key.directional, 0.42),
      point: new THREE.PointLightHelper(this.lights.key.point, 0.28),
      spot: new THREE.SpotLightHelper(this.lights.key.spot),
    },
    fill: {
      directional: new THREE.DirectionalLightHelper(this.lights.fill.directional, 0.42),
      point: new THREE.PointLightHelper(this.lights.fill.point, 0.28),
      spot: new THREE.SpotLightHelper(this.lights.fill.spot),
    },
    rim: {
      directional: new THREE.DirectionalLightHelper(this.lights.rim.directional, 0.42),
      point: new THREE.PointLightHelper(this.lights.rim.point, 0.28),
      spot: new THREE.SpotLightHelper(this.lights.rim.spot),
    },
  } satisfies Record<LookDevLightId, Record<LookDevLightSettings['type'], THREE.Object3D>>;
  private environmentTexture: THREE.Texture | null = null;
  private environmentKey = '';
  private boundingTarget: THREE.Object3D | null = null;
  private state = getDefaultLookDevState();

  constructor(private readonly options: LookDevRigOptions) {
    this.pmremGenerator = new THREE.PMREMGenerator(options.renderer);
    this.configureLights();
    this.root.add(
      this.hemisphereLight,
      this.lightMarkers,
      this.nativeHelpers,
    );
    this.nativeHelpers.add(
      this.axesHelper,
      this.boundingBoxHelper,
    );
    (Object.keys(this.lights) as LookDevLightId[]).forEach((id) => {
      const lightGroup = this.lights[id];
      const helperGroup = this.lightHelpers[id];
      this.root.add(
        lightGroup.directional,
        lightGroup.point,
        lightGroup.spot,
        lightGroup.spot.target,
      );
      this.nativeHelpers.add(
        helperGroup.directional,
        helperGroup.point,
        helperGroup.spot,
      );
    });
    options.scene.add(this.root);
    this.applyState(this.state);
  }

  getState() {
    return cloneLookDevState(this.state);
  }

  applyPreset(id: string) {
    const preset = lookDevPresets.find((entry) => entry.id === id);
    if (!preset) {
      return;
    }

    this.applyState(preset.state);
  }

  applyState(nextState: Partial<LookDevState>) {
    const previousBackground = this.state.background;
    const previousEnvironment = this.state.environment;
    this.state = mergeState(this.state, nextState);
    this.applyBackground(
      this.state.background,
      previousBackground !== this.state.background || previousEnvironment !== this.state.environment,
    );
    this.applyLights();
    this.applyHelpers();
    this.options.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, this.state.performanceMode ? 1.15 : 1.75),
    );
    this.options.renderer.toneMappingExposure = this.state.exposure;
  }

  setHelpersVisible(visible: boolean) {
    this.applyState({
      helpers: {
        ...this.state.helpers,
        lightMarkers: visible,
        nativeLightHelpers: visible,
      },
    });
  }

  setBoundingTarget(target: THREE.Object3D | null) {
    this.boundingTarget = target;
    this.updateBoundingBox();
  }

  dispose() {
    this.disposeEnvironment();
    this.pmremGenerator.dispose();
    this.root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) {
        mesh.geometry.dispose();
      }

      const material = mesh.material;
      if (Array.isArray(material)) {
        material.forEach((entry) => entry.dispose());
      } else if (material) {
        material.dispose();
      }
    });
    this.options.scene.remove(this.root);
  }

  private configureLights() {
    (Object.keys(this.lights) as LookDevLightId[]).forEach((id) => {
      const label = id.toUpperCase();
      this.lights[id].directional.name = `${label} directional`;
      this.lights[id].point.name = `${label} point`;
      this.lights[id].spot.name = `${label} spot`;
      this.lights[id].spot.target.position.set(0, 1.1, 0);
    });

    this.lightMarkers.add(
      this.createLightMarker('KEY', '#ffffff'),
      this.createLightMarker('FILL', '#8ddcff'),
      this.createLightMarker('RIM', '#ff8a4e'),
    );
  }

  private applyLights() {
    (Object.keys(this.lights) as LookDevLightId[]).forEach((id, index) => {
      const settings = this.state.lights[id];
      const lights = this.lights[id];
      const helpers = this.lightHelpers[id];

      (Object.keys(lights) as LookDevLightSettings['type'][]).forEach((type) => {
        const light = lights[type];
        light.visible = settings.enabled && settings.type === type;
        light.intensity = settings.intensity * (id === 'fill' ? 4.5 : id === 'rim' ? 3.2 : 1);
        light.color.set(settings.color);
        light.position.set(...settings.position);

        if (light instanceof THREE.PointLight || light instanceof THREE.SpotLight) {
          light.distance = settings.distance;
          light.decay = settings.decay;
        }

        if (light instanceof THREE.SpotLight) {
          light.angle = settings.angle;
          light.penumbra = settings.penumbra;
        }

        helpers[type].visible =
          this.state.helpers.nativeLightHelpers && settings.enabled && settings.type === type;
      });

      const marker = this.lightMarkers.children[index];
      marker?.position.set(...settings.position);
      marker?.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshBasicMaterial) {
          child.material.color.set(settings.color);
        }
      });
    });

    (Object.keys(this.lightHelpers) as LookDevLightId[]).forEach((id) => {
      Object.values(this.lightHelpers[id]).forEach((helper) => {
        const maybeHelper = helper as THREE.Object3D & { update?: () => void };
        maybeHelper.update?.();
      });
    });
  }

  private applyHelpers() {
    this.lightMarkers.visible = this.state.helpers.lightMarkers;
    (Object.keys(this.lightHelpers) as LookDevLightId[]).forEach((id) => {
      const settings = this.state.lights[id];
      Object.entries(this.lightHelpers[id]).forEach(([type, helper]) => {
        helper.visible =
          this.state.helpers.nativeLightHelpers
          && settings.enabled
          && settings.type === type;
      });
    });
    this.axesHelper.visible = this.state.helpers.axes;
    this.boundingBoxHelper.visible = this.state.helpers.boundingBox;
    this.nativeHelpers.visible =
      this.state.helpers.nativeLightHelpers
      || this.state.helpers.axes
      || this.state.helpers.boundingBox;
    this.updateBoundingBox();
  }

  private updateBoundingBox() {
    if (!this.boundingTarget) {
      this.boundingBoxHelper.box.makeEmpty();
      return;
    }

    this.boundingBoxHelper.box.setFromObject(this.boundingTarget);
  }

  private applyBackground(background: LookDevBackgroundId, forceEnvironmentUpdate: boolean) {
    const targets = this.getGroundTargets();

    if (background === 'studio') {
      this.setBackground('#d8d0c1');
      this.applyEnvironment('room', 0.04, forceEnvironmentUpdate);
      this.updateGround(targets, '#8d8577', '#5c594f', '#d7a04e');
      return;
    }

    if (background === 'warm-grid') {
      this.setBackground('#e7dccb');
      this.applyEnvironment(this.state.environment, 0.03, forceEnvironmentUpdate);
      this.updateGround(targets, '#706b61', '#5b574f', '#ff6b2b');
      return;
    }

    if (background === 'white-check') {
      this.setBackground('#f3f0ea');
      this.applyEnvironment(this.state.environment, 0.035, forceEnvironmentUpdate);
      this.updateGround(targets, '#d9d2c4', '#8f887b', '#1d7f78');
      return;
    }

    this.setBackground('#151615');
    this.applyEnvironment(this.state.environment, 0.02, forceEnvironmentUpdate);
    this.updateGround(targets, '#2b2d2b', '#484b46', '#ff8a4e');
  }

  private setBackground(color: THREE.ColorRepresentation) {
    this.options.renderer.setClearColor(color, 1);
    this.options.scene.background = new THREE.Color(color);
  }

  private applyEnvironment(
    mode: LookDevState['environment'],
    blur: number,
    forceUpdate: boolean,
  ) {
    const key = `${mode}-${blur}`;
    if (!forceUpdate && this.environmentKey === key) {
      return;
    }

    this.disposeEnvironment();
    this.environmentKey = key;

    if (mode === 'none') {
      this.options.scene.environment = null;
      return;
    }

    const room = new RoomEnvironment();
    this.environmentTexture = this.pmremGenerator.fromScene(room, blur).texture;
    room.dispose();
    this.options.scene.environment = this.environmentTexture;
  }

  private disposeEnvironment() {
    if (this.environmentTexture) {
      this.environmentTexture.dispose();
      this.environmentTexture = null;
    }
    this.environmentKey = '';
  }

  private getGroundTargets(): GroundTargets {
    return {
      floor: this.options.scene.getObjectByName('material-lab-floor') as GroundTargets['floor'],
      grid: this.options.scene.getObjectByName('material-lab-grid') as GroundTargets['grid'],
    };
  }

  private updateGround(
    targets: GroundTargets,
    floorColor: THREE.ColorRepresentation,
    gridColor: THREE.ColorRepresentation,
    accentColor: THREE.ColorRepresentation,
  ) {
    if (targets.floor) {
      targets.floor.material.color.set(floorColor);
    }

    if (targets.grid) {
      const material = targets.grid.material;
      const materials = Array.isArray(material) ? material : [material];
      materials[0]?.color.set(accentColor);
      materials[1]?.color.set(gridColor);
    }
  }

  private createLightMarker(label: string, color: THREE.ColorRepresentation) {
    const group = new THREE.Group();
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 18, 18),
      new THREE.MeshBasicMaterial({ color }),
    );
    const beam = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, -1, 0),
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

    const texture = new THREE.CanvasTexture(canvas);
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
}

function mergeState(current: LookDevState, nextState: Partial<LookDevState>): LookDevState {
  return {
    ...current,
    ...nextState,
    lights: {
      key: { ...current.lights.key, ...nextState.lights?.key },
      fill: { ...current.lights.fill, ...nextState.lights?.fill },
      rim: { ...current.lights.rim, ...nextState.lights?.rim },
    },
  };
}
