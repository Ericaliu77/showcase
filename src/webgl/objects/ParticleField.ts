import * as THREE from 'three';

export class ParticleField extends THREE.Points {
  private readonly materialRef: THREE.PointsMaterial;
  private readonly basePositions: Float32Array;

  constructor(count = 950) {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let index = 0; index < count; index += 1) {
      const radius = 2.4 + Math.random() * 2.8;
      const angle = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * 3.1;

      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = height;
      positions[index * 3 + 2] = Math.sin(angle) * radius;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: new THREE.Color('#4aa8ff'),
      size: 0.018,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    super(geometry, material);
    this.materialRef = material;
    this.basePositions = positions.slice();
  }

  update(time: number, pointer: THREE.Vector2, velocity: THREE.Vector2) {
    const position = this.geometry.getAttribute('position') as THREE.BufferAttribute;
    const velocityScale = Math.min(velocity.length() * 0.00035, 0.35);

    for (let index = 0; index < position.count; index += 1) {
      const x = this.basePositions[index * 3];
      const y = this.basePositions[index * 3 + 1];
      const z = this.basePositions[index * 3 + 2];
      const phase = time * 0.42 + index * 0.035;

      position.setXYZ(
        index,
        x + Math.sin(phase + pointer.x * 2.0) * (0.05 + velocityScale),
        y + Math.cos(phase + pointer.y * 2.0) * 0.04,
        z + Math.sin(phase * 0.7) * (0.05 + velocityScale),
      );
    }

    position.needsUpdate = true;
    this.rotation.y = time * 0.035 + pointer.x * 0.18;
    this.materialRef.opacity = 0.5 + velocityScale;
  }
}
