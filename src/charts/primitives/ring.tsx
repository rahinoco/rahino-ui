"use client";

import { chartMotion } from "./motion-recipe";
import {
  type MotionValue,
  m,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { solidSeriesColor } from "./series-color";
import { memo, useCallback } from "react";
import { arcPath } from "./arc-path";
import {
  getRingHitRadii,
  ringCssVars,
  ringProgress,
  useRingHover,
  useRingStable,
} from "./ring-context";
import { useEnterComplete } from "./use-enter-complete";
import { useMountProgress } from "./use-mount-progress";
import { useValueMorph } from "./use-value-morph";

export type RingLineCap = "round" | "butt";

export interface RingProps {
  index: number;
  color?: string;
  /** Progress-arc fill (`url(#…)` for patterns). Default: the ring data's `fill`, then `color` */
  fill?: string;
  animate?: boolean;
  showGlow?: boolean;
  lineCap?: RingLineCap;
}

function ringHoverScale(isHovered: boolean, isPushedOut: boolean): number {
  if (isHovered) {
    return 1.03;
  }
  if (isPushedOut) {
    return 1.02;
  }
  return 1;
}

function RingProgressPath({
  progressComplete,
  progressPath,
  animatedProgressPath,
  color,
}: {
  progressComplete: boolean;
  progressPath: string;
  animatedProgressPath: MotionValue<string>;
  color: string;
}) {
  if (progressComplete) {
    if (!progressPath) {
      return null;
    }
    return <path d={progressPath} fill={color} />;
  }
  return <m.path d={animatedProgressPath} fill={color} />;
}

/**
 * After the reveal, a new value tweens the progress arc (and radii); the
 * path is static again once the tween settles.
 */
function useRingProgressMorph({
  progress,
  radii,
  startAngle,
  arcRange,
  lineCap,
  enabled,
}: {
  progress: number;
  radii: { innerRadius: number; outerRadius: number };
  startAngle: number;
  arcRange: number;
  lineCap: RingProps["lineCap"];
  enabled: boolean;
}) {
  const { values, morphing } = useValueMorph(
    [progress, radii.innerRadius, radii.outerRadius],
    { enabled }
  );
  const path = useTransform(values, ([value = 0, inner = 0, outer = 0]) => {
    const currentEndAngle = startAngle + arcRange * value;
    if (currentEndAngle <= startAngle + 0.01) {
      return "";
    }
    const corner = lineCap === "round" ? (outer - inner) / 2 : 0;
    return arcPath(inner, outer, startAngle, currentEndAngle, corner);
  });
  return { morphing, path };
}

function RingRestingProgress({
  morph,
  progressPath,
  fill,
}: {
  morph: ReturnType<typeof useRingProgressMorph>;
  progressPath: string;
  fill: string;
}) {
  if (morph.morphing) {
    return <m.path d={morph.path} fill={fill} />;
  }
  return progressPath ? <path d={progressPath} fill={fill} /> : null;
}

export const Ring = memo(function Ring({
  index,
  color: colorProp,
  fill: fillProp,
  animate = true,
  showGlow = true,
  lineCap = "round",
}: RingProps) {
  const {
    data,
    getColor,
    getRingRadii,
    startAngle,
    endAngle,
    enterTransition,
    enterStaggerScale,
    animationKey,
    baseInnerRadius,
    strokeWidth,
    ringGap,
  } = useRingStable();
  const { hoveredIndex, setHoveredIndex } = useRingHover();
  const reducedMotion = useReducedMotion() ?? false;

  const expandDelay = index * 0.08 * enterStaggerScale;
  const expandProgress = useMountProgress(
    enterTransition,
    expandDelay,
    `${animationKey}-expand-${index}`
  );
  const expandComplete = useEnterComplete(expandProgress);

  const progressDelay = (0.6 + index * 0.1) * enterStaggerScale;
  const progressMount = useMountProgress(
    enterTransition,
    progressDelay,
    `${animationKey}-progress-${index}`
  );
  const progressComplete = useEnterComplete(progressMount);

  const ringData = data[index];
  const progress = ringProgress(ringData);
  const arcRange = endAngle - startAngle;

  const animatedProgressPath = useTransform(progressMount, (v) => {
    if (!ringData) {
      return "";
    }
    const currentEndAngle = startAngle + arcRange * progress * v;
    if (currentEndAngle <= startAngle + 0.01) {
      return "";
    }
    const radii = getRingRadii(index);
    const corner =
      lineCap === "round" ? (radii.outerRadius - radii.innerRadius) / 2 : 0;
    return arcPath(
      radii.innerRadius,
      radii.outerRadius,
      startAngle,
      currentEndAngle,
      corner
    );
  });

  const enterScale = useTransform(expandProgress, [0, 1], [0, 1]);

  const morph = useRingProgressMorph({
    arcRange,
    enabled: animate && expandComplete && progressComplete,
    lineCap,
    progress,
    radii: getRingRadii(index),
    startAngle,
  });

  const handleMouseEnter = useCallback(
    () => setHoveredIndex(index),
    [index, setHoveredIndex]
  );
  const handleMouseLeave = useCallback(
    () => setHoveredIndex(null),
    [setHoveredIndex]
  );

  if (!ringData) {
    return null;
  }

  const { innerRadius, outerRadius } = getRingRadii(index);
  const progressFill = fillProp ?? colorProp ?? ringData.fill ?? getColor(index);
  const color = solidSeriesColor(progressFill, colorProp, getColor(index));

  const isHovered = hoveredIndex === index;
  const isFaded = hoveredIndex !== null && hoveredIndex !== index;
  const isPushedOut = hoveredIndex !== null && hoveredIndex < index;

  const cornerRadius =
    lineCap === "round" ? (outerRadius - innerRadius) / 2 : 0;
  const bgPath = arcPath(
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    cornerRadius
  );
  const progressEndAngle = startAngle + arcRange * progress;
  const progressPath =
    progressEndAngle <= startAngle + 0.01
      ? ""
      : arcPath(
          innerRadius,
          outerRadius,
          startAngle,
          progressEndAngle,
          cornerRadius
        );

  const hoverScale = animate && !reducedMotion ? ringHoverScale(isHovered, isPushedOut) : 1;
  const layerOpacity = isFaded ? 0.35 : 1;
  const enterDone =
    !animate || reducedMotion || (expandComplete && progressComplete);

  const groupStyle = {
    transformOrigin: "0px 0px",
    filter: showGlow && isHovered ? `drop-shadow(0 0 12px ${color})` : "none",
  };

  // Static hit band (does not scale with hover) so the pointer can't fall
  // off the edge of a growing ring and flicker between hover states.
  const hitRadii = getRingHitRadii(
    index,
    baseInnerRadius,
    strokeWidth,
    ringGap
  );
  const hitboxPath = arcPath(
    hitRadii.innerRadius,
    hitRadii.outerRadius,
    startAngle,
    endAngle,
    0
  );
  const hitbox = (
    // biome-ignore lint/a11y/noStaticElementInteractions: SVG path used as hover hitbox for visualization
    <path
      d={hitboxPath}
      fill="transparent"
      onPointerEnter={handleMouseEnter}
      onPointerDown={handleMouseEnter}
      onPointerLeave={event => { if (event.pointerType !== "touch") handleMouseLeave(); }}
      onPointerCancel={handleMouseLeave}
      style={{ cursor: "pointer" }}
    />
  );

  if (enterDone) {
    return (
      <g>
        {hitbox}
        <m.g
          animate={{ scale: hoverScale, opacity: layerOpacity }}
          initial={false}
          pointerEvents="none"
          style={groupStyle}
          transition={{
            scale: { type: "spring", ...chartMotion.markEmphasis },
            opacity: { duration: animate && !reducedMotion ? 0.15 : 0 },
          }}
        >
          <path d={bgPath} fill={ringCssVars.ringBackground} />
          <RingRestingProgress
            fill={progressFill}
            morph={morph}
            progressPath={progressPath}
          />
        </m.g>
      </g>
    );
  }

  if (!expandComplete) {
    return (
      <g>
        {hitbox}
        <m.g
          pointerEvents="none"
          style={{
            ...groupStyle,
            scale: enterScale,
            opacity: layerOpacity,
          }}
        >
          <path d={bgPath} fill={ringCssVars.ringBackground} />
        </m.g>
      </g>
    );
  }

  return (
    <g>
      {hitbox}
      <m.g
        animate={{ scale: hoverScale, opacity: layerOpacity }}
        initial={false}
        pointerEvents="none"
        style={groupStyle}
        transition={{
          scale: { type: "spring", ...chartMotion.markEmphasis },
          opacity: { duration: animate && !reducedMotion ? 0.15 : 0 },
        }}
      >
        <path d={bgPath} fill={ringCssVars.ringBackground} />
        <RingProgressPath
          animatedProgressPath={animatedProgressPath}
          color={progressFill}
          progressComplete={progressComplete}
          progressPath={progressPath}
        />
      </m.g>
    </g>
  );
});

Ring.displayName = "Ring";

export default Ring;
