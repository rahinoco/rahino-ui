import { clsx } from 'clsx';
import { useId } from 'react';
import type { ProgressSize, ProgressStatus } from '../Progress';

export type ProgressStateStatus = Exclude<ProgressStatus, 'neutral'> | 'unidentified';
export type ProgressStateVariant = 'stroke' | 'fill' | 'pulse';

export interface ProgressStateProps {
  status: ProgressStateStatus;
  size?: ProgressSize;
  variant?: ProgressStateVariant;
  /** Override the status color while retaining the glyph. */
  tone?: 'brand' | 'neutral';
  /** Supply an accessible name when the icon conveys status without nearby text. */
  label?: string;
  'aria-describedby'?: string;
  className?: string;
}

// Lucide Clock, CircleCheck, CircleAlert, and CircleX (ISC), without the common outer circle.
const glyphPaths = {
  info: 'M12 6v6l4 2',
  success: 'm9 12 2 2 4-4',
  warning: 'M12 8v4m0 4h.01',
  error: 'm15 9-6 6m0-6 6 6',
  unidentified: null,
} satisfies Record<ProgressStateStatus, string | null>;

const cutoutScales = { info: 1, success: 1.21, warning: 1.1, error: 1.1, unidentified: 1 } satisfies Record<ProgressStateStatus, number>;

export function ProgressState({
  status, size = 'md', variant = 'stroke', tone, label, 'aria-describedby': describedBy, className,
}: ProgressStateProps) {
  const maskId = useId();
  const glyph = glyphPaths[status];
  const cutoutScale = cutoutScales[status];
  const cutoutTransform = cutoutScale === 1 ? undefined : `translate(12 12) scale(${cutoutScale}) translate(-12 -12)`;

  return (
    <svg className={clsx('rds-progress-state', className)} viewBox="0 0 24 24"
      data-status={status} data-size={size} data-variant={variant} data-tone={tone} focusable="false"
      role={label ? 'img' : undefined} aria-label={label} aria-describedby={label ? describedBy : undefined}
      aria-hidden={label ? undefined : true} strokeLinecap="round" strokeLinejoin="round">
      {variant === 'pulse' ? (
        <g fill="currentColor">
          <circle cx="12" cy="12" r="6" />
          <circle className="rds-progress-state__pulse" cx="12" cy="12" r="10" fill="none" stroke="currentColor" />
        </g>
      ) : variant === 'fill' ? (
        <>
          {glyph && <defs>
            {/* Mask values control coverage only. The glyph reveals the surface underneath. */}
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
              <rect width="24" height="24" fill="white" />
              <path d={glyph} fill="none" stroke="black" transform={cutoutTransform} />
            </mask>
          </defs>}
          <circle cx="12" cy="12" r="10" fill="currentColor" stroke="currentColor" mask={glyph ? `url(#${maskId})` : undefined} />
        </>
      ) : (
        <g fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="10" />
          {glyph && <path d={glyph} />}
        </g>
      )}
    </svg>
  );
}
