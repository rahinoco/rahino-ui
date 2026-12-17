import { clsx } from 'clsx';
import { useId, useRef, type ComponentPropsWithoutRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import type { ColorTokenName } from '../foundations/context';
import { SpotlightGradient } from './SpotlightGradient';
import './card.css';

export const CARD_SPOTLIGHT_INTENSITIES = { subtle: 10, soft: 20, medium: 35, strong: 50 } as const;
export const CARD_SPOTLIGHT_RADII = { small: 80, medium: 160, large: 240, extraLarge: 360 } as const;

export type CardSpotlightColor = Extract<ColorTokenName, `rds.color.${string}`> | `var(--rds-color-${string})`;
export type CardSpotlightPosition = 'cursor' | 'fixed' | { x: number; y: number };

export interface CardProps extends ComponentPropsWithoutRef<'div'> {
  children?: ReactNode;
  className?: string;
  padding?: boolean;
  spotlight?: boolean;
  spotlightColor?: CardSpotlightColor;
  /** Layer strength from 0 to 100. Defaults to soft. */
  spotlightIntensity?: number | keyof typeof CARD_SPOTLIGHT_INTENSITIES;
  /** Radius in pixels. Defaults to medium. */
  spotlightRadius?: number | keyof typeof CARD_SPOTLIGHT_RADII;
  /** A fixed point uses physical percentages from the top left. 'fixed' centers the light. */
  spotlightPosition?: CardSpotlightPosition;
  /** Animation speed multiplier. A value of 0 makes the effect instantaneous. */
  spotlightSpeed?: number;
}

function finite(value: number, fallback: number) {
  return Number.isFinite(value) ? value : fallback;
}

function percentage(value: number, fallback: number) {
  return Math.min(100, Math.max(0, finite(value, fallback)));
}

/** Soft surface card — borderless by default. */
export default function Card({
  children, className, padding = true, spotlight = false,
  spotlightColor = 'rds.color.data.categorical.01', spotlightIntensity = 'soft',
  spotlightRadius = 'medium', spotlightPosition = 'cursor', spotlightSpeed = 1,
  onPointerEnter, onPointerMove, onPointerLeave, onPointerCancel, ...props
}: CardProps) {
  const gradientId = useId();
  const overlay = useRef<HTMLDivElement>(null);
  const classes = twMerge(clsx('bg-bg-surface w-full rounded-[var(--rds-radius-16)]', padding && 'p-6', className));
  const intensity = typeof spotlightIntensity === 'number'
    ? percentage(spotlightIntensity, CARD_SPOTLIGHT_INTENSITIES.soft)
    : CARD_SPOTLIGHT_INTENSITIES[spotlightIntensity];
  const radius = typeof spotlightRadius === 'number'
    ? Math.max(0, finite(spotlightRadius, CARD_SPOTLIGHT_RADII.medium))
    : CARD_SPOTLIGHT_RADII[spotlightRadius];
  const speed = Math.max(0, finite(spotlightSpeed, 1));
  const fixed = typeof spotlightPosition === 'object' ? spotlightPosition : { x: 50, y: 50 };
  const cursor = spotlightPosition === 'cursor';
  const showSpotlight = spotlight && props.dangerouslySetInnerHTML == null;

  function moveLight(event: PointerEvent<HTMLDivElement>) {
    const layer = overlay.current;
    if (!layer || !cursor || event.pointerType === 'touch') return;
    const bounds = layer.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = percentage((event.clientX - bounds.left) / bounds.width * 100, 50);
    const y = percentage((event.clientY - bounds.top) / bounds.height * 100, 50);
    layer.style.setProperty('--recipe-card-spotlight-pointer', `translate3d(${x}%, ${y}%, 0)`);
  }

  function hideLight(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'touch') overlay.current?.removeAttribute('data-active');
  }

  return <div {...props} className={clsx(classes, showSpotlight && 'rds-card--spotlight')}
    onPointerEnter={showSpotlight ? event => {
      if (event.pointerType !== 'touch') {
        moveLight(event);
        overlay.current?.setAttribute('data-active', '');
      }
      onPointerEnter?.(event);
    } : onPointerEnter}
    onPointerMove={showSpotlight ? event => {
      if (overlay.current?.hasAttribute('data-active')) moveLight(event);
      onPointerMove?.(event);
    } : onPointerMove}
    onPointerLeave={showSpotlight ? event => { hideLight(event); onPointerLeave?.(event); } : onPointerLeave}
    onPointerCancel={showSpotlight ? event => { hideLight(event); onPointerCancel?.(event); } : onPointerCancel}>
    {props.dangerouslySetInnerHTML != null ? children : <>{showSpotlight && <div
      ref={overlay} className="rds-card__spotlight" aria-hidden="true" data-cursor={cursor || undefined} style={{
      '--recipe-spotlight-color': spotlightColor.startsWith('var(')
        ? spotlightColor : `var(--${spotlightColor.replaceAll('.', '-')})`,
      '--recipe-card-spotlight-strength': intensity / 100,
      '--recipe-card-spotlight-diameter': `${radius * 2}px`,
      '--recipe-card-spotlight-time-factor': speed ? 1 / speed : 0,
      '--recipe-card-spotlight-fixed': `translate3d(${percentage(fixed.x, 50)}%, ${percentage(fixed.y, 50)}%, 0)`,
    } as CSSProperties}>
      <div className="rds-card__spotlight-position">
        <svg className="rds-card__spotlight-light" viewBox="0 0 2 2" focusable="false">
          <defs><SpotlightGradient id={gradientId} /></defs>
          <circle cx="1" cy="1" r="1" fill={`url(#${gradientId})`} />
        </svg>
      </div>
    </div>}
    {children}</>}
  </div>;
}
