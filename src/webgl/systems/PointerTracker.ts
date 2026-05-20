import * as THREE from 'three';

export type PointerSnapshot = {
  current: THREE.Vector2;
  target: THREE.Vector2;
  velocity: THREE.Vector2;
  normalized: THREE.Vector2;
};

export class PointerTracker {
  private readonly current = new THREE.Vector2();
  private readonly target = new THREE.Vector2();
  private readonly previous = new THREE.Vector2();
  private readonly velocity = new THREE.Vector2();
  private readonly normalized = new THREE.Vector2();

  setFromClientPoint(clientX: number, clientY: number, width: number, height: number) {
    const safeWidth = Math.max(width, 1);
    const safeHeight = Math.max(height, 1);

    this.target.set(clientX, clientY);
    this.normalized.set(
      (clientX / safeWidth) * 2 - 1,
      -(clientY / safeHeight) * 2 + 1,
    );
  }

  update(deltaSeconds: number) {
    const smoothing = 1 - Math.pow(0.0001, Math.max(deltaSeconds, 0.001));

    this.previous.copy(this.current);
    this.current.lerp(this.target, smoothing);
    this.velocity
      .copy(this.current)
      .sub(this.previous)
      .multiplyScalar(1 / Math.max(deltaSeconds, 0.001));
  }

  snapshot(): PointerSnapshot {
    return {
      current: this.current.clone(),
      target: this.target.clone(),
      velocity: this.velocity.clone(),
      normalized: this.normalized.clone(),
    };
  }
}
