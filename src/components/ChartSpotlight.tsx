import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { SpotlightGradient } from './SpotlightGradient';
import './chart-spotlight.css';

type SpotlightTarget = { x: number; y: number; color: string };
export type ChartSpotlightOptions = {
  intensity: 'soft' | 'standard';
  color: 'series' | `var(--rds-color-data-${string})`;
};

const SpotlightContext = createContext<ChartSpotlightOptions | null>(null);
export const ChartSpotlightProvider = SpotlightContext.Provider;

export function ChartSpotlight({ target, intensity, layerRef }: {
  target?: SpotlightTarget;
  layerRef?: RefObject<SVGSVGElement | null>;
  intensity: 'soft' | 'standard';
}) {
  const id = useId();
  const gradientId = `${id}-gradient`;
  const [frame, setFrame] = useState<{ point?: SpotlightTarget; moving: boolean }>({ moving: false });
  const { point, moving } = frame;
  if (target && (target.x !== point?.x || target.y !== point?.y || target.color !== point?.color)) {
    setFrame({ point: target, moving: point !== undefined });
  }
  const x = `${(point?.x ?? 0) * 100}%`;
  const y = `${(point?.y ?? 0) * 100}%`;
  const fill = `url(#${gradientId})`;

  return (
    <svg ref={layerRef} className="rds-chart__spotlight" aria-hidden="true" focusable="false" data-tracking={moving || undefined}
      style={{ "--recipe-spotlight-color": point?.color } as CSSProperties}>
      <defs>
        <SpotlightGradient id={gradientId} />
      </defs>
      <g className="rds-chart__spotlight-light" data-active={target !== undefined || undefined} data-intensity={intensity}
        onTransitionEnd={event => {
          if (event.target === event.currentTarget && event.propertyName === 'opacity' && !target) {
            setFrame({ moving: false });
          }
        }}>
        <g className="rds-chart__spotlight-position" data-moving={moving || undefined} style={{ transform: `translate(${x}, ${y})` }}>
          <circle className="rds-chart__spotlight-beam" fill={fill} />
          <circle className="rds-chart__spotlight-core" fill={fill} />
        </g>
      </g>
    </svg>
  );
}


type Position = { x: number; y: number; ink?: string };
type LayerProps = {
  seriesColor?: string | ((target: Element) => string | undefined);
  /** Fractional coordinates relative to the chart, or omit for free pointer tracking. */
  points?: readonly Position[];
};

export function ChartSpotlightLayer(props: LayerProps) {
  const options = useContext(SpotlightContext);
  return options && <TrackingLayer {...options} {...props} />;
}

function TrackingLayer({ color, intensity, points, seriesColor }: ChartSpotlightOptions & LayerProps) {
  const layer = useRef<SVGSVGElement>(null);
  const [cursor, setCursor] = useState<Position>();
  const resolveInk = typeof seriesColor === 'function' ? seriesColor : undefined;
  useEffect(() => {
    const svg = layer.current!;
    const host = svg.closest('.rds-compact-chart') ?? svg.parentElement!;
    function move(event: Event) {
      const { clientX, clientY } = event as PointerEvent;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      const ink = event.target instanceof Element ? resolveInk?.(event.target) : undefined;
      setCursor(x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y, ink } : undefined);
    }
    const clear = () => setCursor(undefined);
    host.addEventListener('pointermove', move, true);
    host.addEventListener('pointerleave', clear);
    host.addEventListener('pointercancel', clear);
    return () => {
      host.removeEventListener('pointermove', move, true);
      host.removeEventListener('pointerleave', clear);
      host.removeEventListener('pointercancel', clear);
    };
  }, [resolveInk]);
  const point = points ? points.reduce<typeof cursor>((best, p) => {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) return best;
    if (!cursor || !best) return best ?? p;
    return Math.abs(p.y - cursor.y) < Math.abs(best.y - cursor.y) ? p : best;
  }, undefined) : cursor;
  const ink = point?.ink ?? (typeof seriesColor === 'string' ? seriesColor : 'var(--chart-1)');
  return <ChartSpotlight layerRef={layer} intensity={intensity}
    target={point && { ...point, color: color === 'series' ? ink : color }} />;
}
