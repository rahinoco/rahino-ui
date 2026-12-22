import { motionSettings } from "./motion-recipe";
/** Grow + exit timeline for `LineLoadingPulse` (seconds). */
export const LINE_LOADING_PULSE_CYCLE_S = motionSettings.loadingCycle;

/** Idle gap before the loading line pulse restarts (milliseconds). */
export const LINE_LOADING_LOOP_PAUSE_MS = motionSettings.loopPauseMs;

/** Loading label exit on loading → ready (seconds). */
export const LOADING_LABEL_EXIT_S = motionSettings.loadingLabelExit;

/** Loading label drops this many pixels while exiting. */
export const LOADING_LABEL_EXIT_Y_PX = motionSettings.loadingLabelDropPx;

export const LINE_LOADING_PULSE_EASE = [...motionSettings.morphEase] as const;
