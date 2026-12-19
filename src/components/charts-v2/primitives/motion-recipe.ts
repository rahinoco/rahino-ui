import type { Transition } from "framer-motion";
import { DURATION, EASING } from "../../../foundations/metrics";

// Framer Motion uses seconds. Keep chart-only tuning local to this recipe.
export const chartMotion = {
  enterMs: Number.parseFloat(DURATION.presentation),
  enterEase: EASING.standard,
  feedback: Number.parseFloat(DURATION.feedback) / 1000,
  dissolve: Number.parseFloat(DURATION.dissolve) / 1000,
  axisShift: { duration: 0.4, ease: "easeInOut" },
  tooltipFade: 0.1,
  barFade: 0.12,
  tracking: { stiffness: 300, damping: 30 },
  panel: { stiffness: 100, damping: 20 },
  highlight: { stiffness: 180, damping: 28 },
  markEmphasis: { stiffness: 400, damping: 25 },
  radarPoint: { stiffness: 300, damping: 20 },
} as const;

/** Delay between concentric grid rings, seconds. */
export const GRID_RING_STAGGER_S = 0.08;
/** Grid rings scale (and fade) in from the center. */
export const GRID_RING_SPRING: Transition = {
  type: "spring",
  stiffness: 100,
  damping: 15,
  mass: 1,
};
/** Delay between spokes, seconds. */
export const GRID_SPOKE_STAGGER_S = 0.05;
/** Spokes extend from their inner end outward. */
export const GRID_SPOKE_SPRING: Transition = {
  type: "spring",
  stiffness: 80,
  damping: 15,
  mass: 1,
};
/** Delay between value (level) labels, seconds. */
export const GRID_VALUE_LABEL_STAGGER_S = 0.06;
/** Delay between angle (category) labels, seconds. */
export const GRID_ANGLE_LABEL_STAGGER_S = 0.08;
/** Angle label fade duration, seconds. */
export const GRID_ANGLE_LABEL_FADE_S = 0.5;

// Durations and delays use seconds unless the name ends in Ms.
export const motionSettings = {
  axisDelay: 0.3,
  axisEndDelay: 0.6,
  axisEnter: 0.6,
  columnStagger: 0.08,
  dataUpdateMs: 500,
  dependencyEnter: 0.7,
  dependencyFade: 0.25,
  dependencyLead: 0.05,
  dependencyTip: 0.2,
  drawEase: [0.32, 0.72, 0, 1],
  fallback: { stiffness: 60, damping: 20 },
  gridDelay: 0.05,
  gridEnter: 0.9,
  gridStagger: 0.03,
  halo: { stiffness: 420, damping: 28 },
  introMs: 2600,
  labelDelay: 0.1,
  labelEnter: 0.5,
  labelStagger: 0.05,
  layerFade: 0.42,
  layerFadeMs: 420,
  loadingCycle: 2.2,
  loadingLabelExit: 0.45,
  loadingLabelDropPx: 30,
  loopPauseMs: 280,
  morphEase: [0.85, 0, 0.15, 1],
  panelEnter: { stiffness: 300, damping: 25 },
  panelSize: { stiffness: 500, damping: 45 },
  radarEmphasis: 0.2,
  releaseEase: [0.22, 1, 0.36, 1],
  rowStagger: 0.035,
  settleEase: [0.23, 1, 0.32, 1],
  sweepSeconds: 2,
  swell: { stiffness: 420, damping: 32, mass: 0.6 },
  taskExpand: 0.6,
  taskGrow: 0.9,
  taskDelay: 0.15,
  taskEnter: 1.1,
  taskFeedback: 0.12,
  terminalFade: 0.28,
  tickAttack: { stiffness: 700, damping: 28 },
  tickDelay: 0.1,
  tickEnter: 1.4,
  tickHover: { stiffness: 420, damping: 32 },
  tickRelease: 0.75,
  ticker: { stiffness: 400, damping: 35 },
  tipDelay: 0.55,
  todayEnter: 0.4,
  tooltipHideMs: 120,
  trackEnter: 0.45,
  viewportShift: 0.45,
  weekendDelay: 0.2,
  zoom: 0.3,
} as const;
