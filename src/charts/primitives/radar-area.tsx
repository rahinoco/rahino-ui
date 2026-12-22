"use client";

import { chartMotion, motionSettings } from "./motion-recipe";
import type { MotionValue } from "framer-motion";
import { m, useTransform } from "framer-motion";
import { memo, useEffect, useMemo } from "react";
import { radarCssVars, useRadarHover, useRadarStable } from "./radar-context";
import { useValueMorph } from "./use-value-morph";
import { useEnterComplete } from "./use-enter-complete";
import { useMountProgress } from "./use-mount-progress";

export interface RadarAreaProps {
  /** Index of this area in the data array */
  index: number;
  /** Optional color override */
  color?: string;
  /** Show data point circles. Default: true */
  showPoints?: boolean;
  /** Show stroke outline on the polygon. Default: true */
  showStroke?: boolean;
  /** Set to false for an outline-only series. */
  showFill?: boolean;
  /** Show glow effect on hover. Default: false */
  showGlow?: boolean;
  /** Additional class name */
  className?: string;
}

function getStrokeWidth(isHovered: boolean): number {
  return isHovered ? 3 : 2;
}

function positionsToPath(positions: { x: number; y: number }[]): string {
  if (positions.length === 0) {
    return "";
  }
  return `M ${positions.map((p) => `${p.x},${p.y}`).join(" L ")} Z`;
}

const RadarPoint = memo(function RadarPoint({
  positions,
  index,
  target,
  color,
  isHovered,
  animate,
  metricKey,
  enterComplete,
}: {
  positions: MotionValue<{ x: number; y: number }[]>;
  index: number;
  target: { x: number; y: number };
  color: string;
  isHovered: boolean;
  animate: boolean;
  metricKey: string;
  enterComplete: boolean;
}) {
  const cx = useTransform(positions, points => points[index]?.x ?? target.x);
  const cy = useTransform(positions, points => points[index]?.y ?? target.y);

  if (enterComplete) {
    return (
      <m.circle
        animate={{ r: isHovered ? 6 : 4 }}
        initial={false}
        transition={animate ? { type: "spring", ...chartMotion.radarPoint } : { duration: 0 }}
        cx={target.x}
        cy={target.y}
        fill={color}
        key={metricKey}
        pointerEvents="none"
        r={isHovered ? 6 : 4}
        stroke={radarCssVars.background}
        strokeWidth={2}
      />
    );
  }

  return (
    <m.circle
      cx={cx}
      cy={cy}
      fill={color}
      key={metricKey}
      pointerEvents="none"
      r={isHovered ? 6 : 4}
      stroke={radarCssVars.background}
      strokeWidth={2}
      transition={{
        r: { type: "spring", ...chartMotion.radarPoint },
      }}
    />
  );
});

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: radar area enter/hover branches mirror pie slice
export const RadarArea = memo(function RadarArea({
  index,
  color: colorProp,
  showPoints = true,
  showStroke = true,
  showFill = true,
  showGlow = false,
  className = "",
}: RadarAreaProps) {
  const {
    data,
    metrics,
    levels,
    animate,
    enterDurationMs,
    staggerScale,
    enterTransition,
    motionReplayKey,
    getColor,
    getPointPosition,
    registerPointSeries,
  } = useRadarStable();
  const { hoveredIndex, setHoveredIndex, onAreaEnter, onAreaLeave } =
    useRadarHover();

  useEffect(() => {
    registerPointSeries?.(index, showPoints);
    return () => {
      registerPointSeries?.(index, false);
    };
  }, [index, registerPointSeries, showPoints]);

  const durationFactor = enterDurationMs / 1100;
  const areaData = data[index];

  const targetPositions = useMemo(() => {
    if (!areaData) {
      return metrics.map(() => ({ x: 0, y: 0 }));
    }
    return metrics.map((metric, i) => {
      const value = areaData.values[metric.key] ?? 0;
      return getPointPosition(i, value);
    });
  }, [metrics, areaData, getPointPosition]);

  const staticPath = useMemo(
    () => positionsToPath(targetPositions),
    [targetPositions]
  );

  const gridStagger = 0.08 * staggerScale * durationFactor;
  const campaignBaseDelay = (levels * gridStagger + 0.2) * durationFactor;
  const campaignStagger = 0.15 * staggerScale * durationFactor;
  const animationDelay = campaignBaseDelay + index * campaignStagger;

  const mountProgress = useMountProgress(
    enterTransition,
    animationDelay,
    `${motionReplayKey}-${index}`
  );
  const completed = useEnterComplete(mountProgress);
  const enterComplete = !animate || completed;
  const morph = useValueMorph(targetPositions.flatMap(({ x, y }) => [x, y]), { enabled: animate && completed });

  const animatedPositions = useTransform(mountProgress, (t) =>
    targetPositions.map((p) => ({ x: p.x * t, y: p.y * t }))
  );

  const morphedPositions = useTransform(morph.values, values => targetPositions.map((_, i) => ({ x: values[i * 2] ?? 0, y: values[i * 2 + 1] ?? 0 })));
  const isStatic = enterComplete && !morph.morphing;
  const positions = enterComplete ? morphedPositions : animatedPositions;
  const pathD = useTransform(positions, positionsToPath);

  if (!areaData) {
    return null;
  }

  const color = colorProp || getColor(index);
  const isHovered = hoveredIndex === index;
  const isOtherHovered = hoveredIndex !== null && hoveredIndex !== index;

  return (
    <m.g
      animate={{
        opacity: isOtherHovered ? 0.3 : 1,
        scale: animate && isHovered ? 1.05 : 1,
      }}
      className={className}
      data-radar-index={index}
      initial={{ opacity: animate ? 0 : 1 }}
      onMouseEnter={(event) =>
        onAreaEnter ? onAreaEnter(index, event) : setHoveredIndex(index)
      }
      onMouseLeave={(event) =>
        onAreaLeave ? onAreaLeave(index, event) : setHoveredIndex(null)
      }
      style={{ transformOrigin: "0px 0px", cursor: "pointer" }}
      transition={{
        opacity: { duration: animate ? 0.15 : 0 },
        scale: { type: "spring", ...chartMotion.markEmphasis },
      }}
    >
      {isStatic ? (
        <path
          d={staticPath}
          fill={showFill ? color : "transparent"}
          fillOpacity={isHovered ? 0.35 : 0.15}
          stroke={showStroke ? color : "none"}
          strokeLinejoin="round"
          strokeWidth={showStroke ? getStrokeWidth(isHovered) : 0}
          style={{
            filter:
              showGlow && isHovered ? `drop-shadow(0 0 12px ${color})` : "none",
          }}
        />
      ) : (
        <m.path
          key={enterComplete ? "update" : "enter"}
          animate={{
            fillOpacity: isHovered ? 0.35 : 0.15,
            strokeWidth: showStroke ? getStrokeWidth(isHovered) : 0,
          }}
          d={pathD}
          fill={showFill ? color : "transparent"}
          initial={false}
          stroke={showStroke ? color : "none"}
          strokeLinejoin="round"
          style={{
            filter:
              showGlow && isHovered ? `drop-shadow(0 0 12px ${color})` : "none",
          }}
          transition={{
            fillOpacity: { duration: motionSettings.radarEmphasis },
            strokeWidth: { duration: motionSettings.radarEmphasis },
          }}
        />
      )}

      {showPoints &&
        metrics.map((metric, i) => {
          const target = targetPositions[i];
          if (!target) {
            return null;
          }
          return (
            <RadarPoint
              animate={animate}
              color={color}
              enterComplete={isStatic}
              isHovered={isHovered}
              metricKey={metric.key}
              positions={positions}
              index={i}
              key={`${metric.key}-${isStatic ? "static" : enterComplete ? "update" : "enter"}`}
              target={target}
            />
          );
        })}
    </m.g>
  );
});

RadarArea.displayName = "RadarArea";

export default RadarArea;
