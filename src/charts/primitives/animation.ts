import type { Transition } from "framer-motion";

import { chartMotion, GRID_RING_STAGGER_S } from "./motion-recipe";

export const DEFAULT_ANIMATION_EASING = chartMotion.enterEase;
export const DEFAULT_ANIMATION_DURATION_MS = chartMotion.enterMs;
const easing = DEFAULT_ANIMATION_EASING.slice("cubic-bezier(".length, -1).split(",").map(Number) as [number, number, number, number];

/** Default enter transition — uses the RDS presentation duration. */
export const DEFAULT_CHART_ENTER_TRANSITION: Transition = {
  type: "tween",
  duration: DEFAULT_ANIMATION_DURATION_MS / 1000,
  ease: easing,
};

/**
 * Clip-path width reveal must use tween — spring does not reliably animate SVG width.
 */
export function clipRevealTransition(enterTransition?: Transition): Transition {
  if (enterTransition?.type === "tween") {
    return {
      ...enterTransition,
      ease: enterTransition.ease ?? DEFAULT_CHART_ENTER_TRANSITION.ease,
    };
  }

  const duration =
    typeof enterTransition?.duration === "number"
      ? enterTransition.duration
      : DEFAULT_ANIMATION_DURATION_MS / 1000;

  return {
    type: "tween",
    duration,
    ease: DEFAULT_CHART_ENTER_TRANSITION.ease,
  };
}

/*
 * Polar grid enter — the radar chart standard (RadarGrid / RadarAxis /
 * RadarLabels), shared by the radial and ring charts so every circular grid
 * draws in the same way: rings grow out of the center one after another,
 * spokes extend outward, then labels fade in.
 */

export {
  GRID_RING_STAGGER_S,
  GRID_RING_SPRING,
  GRID_SPOKE_STAGGER_S,
  GRID_SPOKE_SPRING,
  GRID_VALUE_LABEL_STAGGER_S,
  GRID_ANGLE_LABEL_STAGGER_S,
  GRID_ANGLE_LABEL_FADE_S,
} from "./motion-recipe";

/** Labels start once half of the `ringCount` grid rings have started. */
export function gridLabelDelay(
  ringCount: number,
  ringStagger: number = GRID_RING_STAGGER_S
): number {
  return ringCount * ringStagger * 0.5;
}
