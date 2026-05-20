import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import Stats from 'three/examples/jsm/libs/stats.module.js';
import { createRenderer } from '../../webgl/core/createRenderer';
import { disposeObject } from '../../webgl/core/disposeObject';
import type { CityBuildingInstance } from '../data/buildingTransforms';
import {
  buildInstancedBuildingProxy,
  getBuildingColor,
} from '../geometry/instancedBuildingProxy';

export type CitySceneSelection = {
  building: CityBuildingInstance | null;
};

export type CityWhiteModelSceneOptions = {
  canvas: HTMLCanvasElement;
  buildings: CityBuildingInstance[];
  onSelect?: (selection: CitySceneSelection) => void;
  onHover?: (selection: CitySceneSelection) => void;
};

export class CityWhiteModelScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(48, 1, 0.1, 20000);
  private readonly clock = new THREE.Clock();
  private readonly controls: OrbitControls;
  private readonly stats: Stats;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2(99, 99);
  private readonly sceneBounds: CitySceneBounds;
  private readonly buildingMesh: THREE.InstancedMesh;
  private readonly hoverColor = new THREE.Color('#d8fff2');
  private readonly selectedColor = new THREE.Color('#f5d35d');
  private readonly temporaryColor = new THREE.Color();
  private readonly changedInstanceIds = new Set<number>();
  private frameId = 0;
  private width = 1;
  private height = 1;
  private hoveredId: number | null = null;
  private selectedId: number | null = null;
  private lastHoverRaycastAt = 0;
  private lastPointerDown = new THREE.Vector2();
  private currentPointer = new THREE.Vector2();
  private pointerMoved = false;

  constructor(private readonly options: CityWhiteModelSceneOptions) {
    this.sceneBounds = computeSceneBounds(options.buildings);
    this.renderer = createRenderer(options.canvas);
    this.renderer.setClearColor('#071719', 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.camera.position.copy(this.getDefaultCameraPosition());
    this.controls = new OrbitControls(this.camera, options.canvas);
    this.stats = new Stats();
    this.configureControls();
    this.configureStats();

    this.buildingMesh = this.createBuildingMesh(options.buildings);
    this.scene.add(
      this.createGround(),
      this.createRoadGrid(),
      this.createLights(),
      this.buildingMesh,
      this.createMarker(),
    );
  }

  start() {
    this.resize();
    window.addEventListener('resize', this.resize);
    this.options.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.options.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.options.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.options.canvas.addEventListener('pointerleave', this.handlePointerLeave);
    this.options.canvas.addEventListener('click', this.handleClick);
    this.tick();
  }

  stop() {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.resize);
    this.options.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.options.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.options.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.options.canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    this.options.canvas.removeEventListener('click', this.handleClick);
    this.controls.dispose();
    this.stats.dom.remove();
    disposeObject(this.scene);
    this.renderer.dispose();
  }

  private createBuildingMesh(buildings: CityBuildingInstance[]) {
    return buildInstancedBuildingProxy(buildings);
  }

  private readonly resize = () => {
    const rect = this.options.canvas.getBoundingClientRect();
    this.width = Math.max(rect.width, 1);
    this.height = Math.max(rect.height, 1);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height, false);
  };

  private readonly handlePointerMove = (event: PointerEvent) => {
    const now = performance.now();
    const rect = this.options.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / this.width) * 2 - 1;
    this.pointer.y = -(((event.clientY - rect.top) / this.height) * 2 - 1);

    this.currentPointer.set(event.clientX, event.clientY);
    if (this.lastPointerDown.distanceTo(this.currentPointer) > 4) {
      this.pointerMoved = true;
    }

    if (now - this.lastHoverRaycastAt < 48) {
      return;
    }

    this.lastHoverRaycastAt = now;
    this.updateHover();
  };

  private readonly handlePointerDown = (event: PointerEvent) => {
    this.lastPointerDown.set(event.clientX, event.clientY);
    this.pointerMoved = false;
  };

  private readonly handlePointerUp = () => {
    window.setTimeout(() => {
      this.pointerMoved = false;
    }, 0);
  };

  private readonly handlePointerLeave = () => {
    this.pointer.set(99, 99);
    this.setHovered(null);
  };

  private readonly handleClick = () => {
    if (this.pointerMoved) {
      return;
    }

    this.selectedId = this.hoveredId;
    this.refreshInteractiveBuildingColors();
    this.options.onSelect?.({
      building:
        this.selectedId === null ? null : this.options.buildings[this.selectedId],
    });
  };

  private updateHover() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const [hit] = this.raycaster.intersectObject(this.buildingMesh);
    this.setHovered(this.getBuildingIndexFromHit(hit));
  }

  private setHovered(instanceId: number | null) {
    if (this.hoveredId === instanceId) {
      return;
    }

    this.hoveredId = instanceId;
    this.refreshInteractiveBuildingColors();
    this.options.onHover?.({
      building:
        this.hoveredId === null ? null : this.options.buildings[this.hoveredId],
    });
  }

  private refreshInteractiveBuildingColors() {
    const idsToRefresh = new Set(this.changedInstanceIds);

    if (this.hoveredId !== null) {
      idsToRefresh.add(this.hoveredId);
    }

    if (this.selectedId !== null) {
      idsToRefresh.add(this.selectedId);
    }

    idsToRefresh.forEach((instanceId) => {
      const building = this.options.buildings[instanceId];

      if (!building) {
        return;
      }

      this.temporaryColor.copy(getBuildingColor(building));

      if (instanceId === this.selectedId) {
        this.temporaryColor.lerp(this.selectedColor, 0.55);
      } else if (instanceId === this.hoveredId) {
        this.temporaryColor.lerp(this.hoverColor, 0.42);
      }

      this.buildingMesh.setColorAt(instanceId, this.temporaryColor);
    });

    this.changedInstanceIds.clear();

    if (this.hoveredId !== null) {
      this.changedInstanceIds.add(this.hoveredId);
    }

    if (this.selectedId !== null) {
      this.changedInstanceIds.add(this.selectedId);
    }

    if (this.buildingMesh.instanceColor) {
      this.buildingMesh.instanceColor.needsUpdate = true;
    }
  }

  private readonly tick = () => {
    this.clock.getDelta();
    this.stats.begin();
    this.controls.update();

    this.renderer.render(this.scene, this.camera);
    this.stats.end();
    this.frameId = requestAnimationFrame(this.tick);
  };

  focusSelectedBuilding() {
    if (this.selectedId === null) {
      this.resetCamera();
      return;
    }

    const building = this.options.buildings[this.selectedId];
    const focusDistance = Math.max(
      building.width,
      building.depth,
      building.height * 1.2,
      90,
    );
    this.controls.target.set(building.x, building.height * 0.48, building.z);
    this.camera.position.set(
      building.x + focusDistance,
      building.height + focusDistance * 1.2,
      building.z + focusDistance,
    );
    this.controls.update();
  }

  resetCamera() {
    this.controls.target.set(0, this.sceneBounds.maxHeight * 0.08, 0);
    this.camera.position.copy(this.getDefaultCameraPosition());
    this.controls.update();
  }

  private configureControls() {
    this.controls.target.set(0, this.sceneBounds.maxHeight * 0.08, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enableRotate = true;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.screenSpacePanning = false;
    this.controls.minDistance = 35;
    this.controls.maxDistance = this.sceneBounds.radius * 4;
    this.controls.minPolarAngle = THREE.MathUtils.degToRad(12);
    this.controls.maxPolarAngle = THREE.MathUtils.degToRad(86);
    this.controls.update();
  }

  private configureStats() {
    this.stats.showPanel(0);
    this.stats.dom.classList.add('city-stats-panel');
    this.options.canvas.parentElement?.appendChild(this.stats.dom);
  }

  private createGround() {
    const group = new THREE.Group();
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(
        this.sceneBounds.width + 900,
        this.sceneBounds.depth + 900,
      ),
      new THREE.MeshStandardMaterial({
        color: '#082123',
        roughness: 0.96,
        metalness: 0.0,
      }),
    );

    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -0.2;
    plane.receiveShadow = true;
    group.add(plane);

    return group;
  }

  private createRoadGrid() {
    const group = new THREE.Group();
    const material = new THREE.LineBasicMaterial({
      color: '#1e5957',
      transparent: true,
      opacity: 0.62,
    });
    const accentMaterial = new THREE.LineBasicMaterial({
      color: '#3ce0ce',
      transparent: true,
      opacity: 0.72,
    });
    const xStart = Math.floor((this.sceneBounds.minX - 280) / 160) * 160;
    const xEnd = Math.ceil((this.sceneBounds.maxX + 280) / 160) * 160;
    const zStart = Math.floor((this.sceneBounds.minZ - 280) / 160) * 160;
    const zEnd = Math.ceil((this.sceneBounds.maxZ + 280) / 160) * 160;

    for (let x = xStart; x <= xEnd; x += 160) {
      group.add(this.createLine(x, zStart, x, zEnd, material));
    }

    for (let z = zStart; z <= zEnd; z += 160) {
      group.add(this.createLine(xStart, z, xEnd, z, material));
    }

    group.add(this.createLine(xStart, 0, xEnd, 0, accentMaterial));
    group.add(this.createLine(0, zStart, 0, zEnd, accentMaterial));

    return group;
  }

  private createLine(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    material: THREE.LineBasicMaterial,
  ) {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x1, 0.4, z1),
      new THREE.Vector3(x2, 0.4, z2),
    ]);

    return new THREE.Line(geometry, material);
  }

  private createLights() {
    const group = new THREE.Group();
    const ambient = new THREE.HemisphereLight('#cffff8', '#082123', 1.75);
    const key = new THREE.DirectionalLight('#effffb', 3.8);
    const fill = new THREE.DirectionalLight('#4affdf', 0.72);
    const shadowRange = Math.min(this.sceneBounds.radius * 1.15, 5200);

    key.position.set(
      this.sceneBounds.minX - 600,
      Math.max(this.sceneBounds.maxHeight * 3, 720),
      this.sceneBounds.maxZ + 900,
    );
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -shadowRange;
    key.shadow.camera.right = shadowRange;
    key.shadow.camera.top = shadowRange;
    key.shadow.camera.bottom = -shadowRange;
    key.shadow.camera.near = 20;
    key.shadow.camera.far = Math.max(this.sceneBounds.maxHeight * 5, 1800);
    key.shadow.bias = -0.00008;
    key.shadow.normalBias = 0.028;
    fill.position.set(
      this.sceneBounds.maxX + 520,
      Math.max(this.sceneBounds.maxHeight, 240),
      this.sceneBounds.minZ - 520,
    );
    group.add(ambient, key, fill);

    return group;
  }

  private createMarker() {
    const geometry = new THREE.ConeGeometry(8, 18, 4);
    const material = new THREE.MeshBasicMaterial({ color: '#62ffd1' });
    const marker = new THREE.Mesh(geometry, material);
    marker.position.set(18, Math.min(this.sceneBounds.maxHeight + 34, 470), -15);
    marker.rotation.y = Math.PI / 4;
    return marker;
  }

  private getDefaultCameraPosition() {
    return new THREE.Vector3(
      this.sceneBounds.radius * 0.52,
      Math.max(this.sceneBounds.maxHeight * 1.5, this.sceneBounds.radius * 0.5),
      this.sceneBounds.radius * 0.78,
    );
  }

  private getBuildingIndexFromHit(hit: THREE.Intersection | undefined) {
    if (hit?.instanceId === undefined) {
      return null;
    }

    return hit.instanceId;
  }
}

type CitySceneBounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  width: number;
  depth: number;
  radius: number;
  maxHeight: number;
};

function computeSceneBounds(buildings: CityBuildingInstance[]): CitySceneBounds {
  if (!buildings.length) {
    return {
      minX: -300,
      maxX: 300,
      minZ: -260,
      maxZ: 260,
      width: 600,
      depth: 520,
      radius: 460,
      maxHeight: 180,
    };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let maxHeight = 180;

  buildings.forEach((building) => {
    minX = Math.min(minX, building.x - building.width / 2);
    maxX = Math.max(maxX, building.x + building.width / 2);
    minZ = Math.min(minZ, building.z - building.depth / 2);
    maxZ = Math.max(maxZ, building.z + building.depth / 2);
    maxHeight = Math.max(maxHeight, building.height);
  });

  const width = Math.max(maxX - minX, 600);
  const depth = Math.max(maxZ - minZ, 520);

  return {
    minX,
    maxX,
    minZ,
    maxZ,
    width,
    depth,
    radius: Math.max(Math.hypot(width, depth) * 0.55, 460),
    maxHeight,
  };
}
