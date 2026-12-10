import { clsx } from 'clsx';
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { FULL_RADIUS_CSS, LAYER } from '../foundations/metrics';

export interface FloatingActionBarProps extends Omit<ComponentPropsWithoutRef<'div'>, 'role' | 'aria-label'> {
  'aria-label': string;
  /** Keep the bar mounted and toggle this prop to animate its visibility. Omit for a static bar. */
  open?: boolean;
  /** Shorthand for a localized selection count. Use FloatingActionBarText for other content. */
  summary?: { count: string; label: string };
  /** Shorthand for a separate final action group. */
  trailingActions?: ReactNode;
  /** Render a separate dismiss control at the inline start, with rounded rectangular surfaces. */
  dismissAction?: ReactNode;
  placement?: 'viewport' | 'container';
  /** Opt in only after validating every action state over the actual backdrop. */
  backdrop?: 'unknown' | 'controlled';
}

export function FloatingActionBarText({
  className,
  children,
  collapsibleLabel,
  ...props
}: ComponentPropsWithoutRef<'span'> & { collapsibleLabel?: string }) {
  return (
    <span {...props} className={clsx('rds-floating-action-bar__text', className)}>
      {children}
      {collapsibleLabel && (
        <>
          <span className="rds-floating-action-bar__collapsible-label" aria-hidden="true">{' '}{collapsibleLabel}</span>
          <span className="sr-only">{' '}{collapsibleLabel}</span>
        </>
      )}
    </span>
  );
}

export interface FloatingActionBarGroupProps extends ComponentPropsWithoutRef<'div'> {
  /** Draw a separator at the logical start of this group. */
  divided?: boolean;
}

export function FloatingActionBarGroup({ divided = false, children, className, ...props }: FloatingActionBarGroupProps) {
  return (
    <div {...props} className={clsx('rds-floating-action-bar__group', className)} data-divider={divided || undefined}>
      <div className="rds-floating-action-bar__group-content">{children}</div>
    </div>
  );
}

export function FloatingActionBar({
  'aria-label': label,
  open,
  summary,
  children,
  trailingActions,
  dismissAction,
  placement = 'viewport',
  backdrop = 'unknown',
  className,
  inert,
  style,
  ...props
}: FloatingActionBarProps) {
  const split = Boolean(dismissAction);
  const barRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const bar = barRef.current;
    const surface = surfaceRef.current;
    if (!bar || !surface || open === false || !surface.querySelector('.rds-floating-action-bar__collapsible-label')) return;
    const dismiss = split ? bar.firstElementChild : null;

    const updateDensity = () => {
      const availableWidth = bar.getBoundingClientRect().width;
      if (!availableWidth) return;

      const focused = bar.ownerDocument.activeElement?.closest('[data-adaptive-action]');
      const fits = (density: 'full' | 'medium') => {
        bar.dataset.measureSummary = '';
        bar.dataset.barDensity = density;
        const main = surface.getBoundingClientRect();
        const close = dismiss?.getBoundingClientRect() ?? main;
        return Math.max(close.right, main.right) - Math.min(close.left, main.left) <= availableWidth;
      };

      const density = fits('full') ? 'full' : fits('medium') ? 'medium' : 'compact';
      bar.dataset.barDensity = density;
      delete bar.dataset.measureSummary;
      const variant = density === 'compact' ? 'icon' : 'label';
      if (focused && bar.contains(focused)) {
        focused.querySelector<HTMLElement>(`[data-action-variant="${variant}"]`)?.focus({ preventScroll: true });
      }
    };

    updateDensity();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateDensity);
    observer.observe(bar);
    observer.observe(surface);
    if (dismiss) observer.observe(dismiss);
    return () => observer.disconnect();
  });

  return (
    <div
      {...props}
      ref={barRef}
      className={clsx('rds-floating-action-bar', className)}
      role="group"
      aria-label={label}
      data-layout={split ? 'split' : undefined}
      data-open={open}
      data-placement={placement}
      inert={open === false || inert}
      style={{ borderRadius: split ? 'var(--rds-radius-group)' : FULL_RADIUS_CSS, zIndex: LAYER.floating, ...style }}
    >
      {split && (
        <div className="rds-floating-action-bar__surface rds-floating-action-bar__dismiss" data-backdrop={backdrop}>
          {dismissAction}
        </div>
      )}
      <div ref={surfaceRef} className="rds-floating-action-bar__surface" data-backdrop={backdrop}>
        {summary && (
          <FloatingActionBarText role="status" collapsibleLabel={summary.label}>
            <strong><bdi>{summary.count}</bdi></strong>
          </FloatingActionBarText>
        )}
        {summary || trailingActions ? (
          <>
            {children && <FloatingActionBarGroup divided={Boolean(summary)}>{children}</FloatingActionBarGroup>}
            {trailingActions && (
              <FloatingActionBarGroup divided={Boolean(summary || children)}>{trailingActions}</FloatingActionBarGroup>
            )}
          </>
        ) : children}
      </div>
    </div>
  );
}
