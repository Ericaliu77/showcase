import * as THREE from 'three';

export class MouseTrail extends THREE.Line {
  private readonly positions: THREE.Vector3[] = [];
  private readonly geometryRef: THREE.BufferGeometry;

  constructor(length = 38) {
    const positions = Array.from({ length }, () => new THREE.Vector3());
    const geometry = new THREE.BufferGeometry().setFromPoints(positions);
    const material = new THREE.LineBasicMaterial({
      color: '#ff6b2b',
      transparent: true,
      opacity: 0.8,
    });

    super(geometry, material);
    this.positions = positions;
    this.geometryRef = geometry;
  }

  update(worldPointer: THREE.Vector3) {
    const head = worldPointer.clone();
    this.positions.pop();
    this.positions.unshift(head);
    this.geometryRef.setFromPoints(this.positions);
  }
}
