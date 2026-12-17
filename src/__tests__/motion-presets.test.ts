import { describe, it, expect } from 'vitest';
import {
  SPRING_DEFAULT,
  SPRING_MOMENTUM,
  projectVelocity,
  rubberband,
} from '@/lib/motion-presets';

describe('Apple Design motion presets & physics helpers', () => {
  it('defines critically damped default and momentum springs', () => {
    expect(SPRING_DEFAULT).toMatchObject({ type: 'spring', bounce: 0, duration: 0.38 });
    expect(SPRING_MOMENTUM).toMatchObject({ type: 'spring', bounce: 0.2, duration: 0.4 });
  });

  it('projects exponential momentum forward proportionally to velocity', () => {
    const slow = projectVelocity(500);
    const fast = projectVelocity(2000);
    expect(slow).toBeCloseTo(249.5, 1);
    expect(fast).toBeCloseTo(998, 1);
    expect(fast).toBeGreaterThan(slow);
    expect(projectVelocity(-1000)).toBeCloseTo(-499, 1);
  });

  it('clamps overshoot asymptotically via rubberband', () => {
    const small = rubberband(20, 400);
    const large = rubberband(400, 400);
    const huge = rubberband(4000, 400);

    expect(small).toBeGreaterThan(0);
    expect(large).toBeGreaterThan(small);
    expect(huge).toBeLessThan(400);
    expect(rubberband(-100, 400)).toBeLessThan(0);
  });
});
