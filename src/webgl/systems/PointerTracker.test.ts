import { describe, expect, it } from 'vitest';
import { PointerTracker } from './PointerTracker';

describe('PointerTracker', () => {
  it('normalizes client coordinates into WebGL clip space', () => {
    const tracker = new PointerTracker();

    tracker.setFromClientPoint(100, 25, 200, 100);

    const snapshot = tracker.snapshot();
    expect(snapshot.normalized.x).toBe(0);
    expect(snapshot.normalized.y).toBe(0.5);
  });

  it('smooths toward the target and exposes velocity', () => {
    const tracker = new PointerTracker();

    tracker.setFromClientPoint(100, 0, 200, 100);
    tracker.update(1 / 60);

    const snapshot = tracker.snapshot();
    expect(snapshot.current.x).toBeGreaterThan(0);
    expect(snapshot.current.x).toBeLessThanOrEqual(100);
    expect(snapshot.velocity.x).toBeGreaterThan(0);
  });
});
