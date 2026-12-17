import type { Transition, Variants } from 'motion/react';

/**
 * Critically damped spring (zero overshoot) for UI transitions,
 * segmented stepper pill, and status banners.
 */
export const SPRING_DEFAULT: Transition = {
  type: 'spring',
  bounce: 0,
  duration: 0.38,
};

/**
 * Momentum-driven spring (subtle bounce) reserved exclusively
 * for releasing a flicked/dragged Inspector Sheet.
 */
export const SPRING_MOMENTUM: Transition = {
  type: 'spring',
  bounce: 0.2,
  duration: 0.4,
};

/**
 * Apple WWDC "Designing Fluid Interfaces" exponential momentum projection.
 */
export function projectVelocity(
  velocityPxPerSec: number,
  decelerationRate = 0.998
): number {
  return ((velocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Progressive resistance beyond boundaries (rubber-banding).
 */
export function rubberband(
  overshoot: number,
  dimension: number,
  constant = 0.55
): number {
  if (dimension <= 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/**
 * Interruptible horizontal step transition variants (GPU-composited x & opacity only).
 */
export const stepVariants: Variants = {
  enter: (direction: 1 | -1) => ({
    x: direction > 0 ? 36 : -36,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: 1 | -1) => ({
    x: direction > 0 ? -36 : 36,
    opacity: 0,
  }),
};
