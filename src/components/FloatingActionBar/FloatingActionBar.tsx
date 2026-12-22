import { clsx } from 'clsx';
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { EASING } from '../../foundations/canonical/Motion';
import { FULL_RADIUS_CSS, LAYER } from '../../foundations/metrics';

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
  /** Container placement overlays the nearest positioned ancestor. */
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
    if (!bar || !surface || open === false) return;
    const dismiss = split ? bar.querySelector<HTMLElement>('.rds-floating-action-bar__dismiss') : null;

    const adaptive = surface.querySelector('.rds-floating-action-bar__collapsible-label');
    if (!adaptive) return;

    const updateDensity = () => {
      const availableWidth = bar.getBoundingClientRect().width;
      if (!availableWidth) return;

      const focused = bar.ownerDocument.activeElement?.closest('[data-adaptive-action]');
      const fits = (density: 'full' | 'medium') => {
        bar.dataset.measureSummary = '';
        bar.dataset.barDensity = density;
        const gap = dismiss ? parseFloat(getComputedStyle(bar).columnGap) : 0;
        return surface.offsetWidth + (dismiss?.offsetWidth ?? 0) + gap <= availableWidth;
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

  const motion = useRef<Animation[]>([]);
  const previousOpen = useRef<boolean | undefined>(undefined);
  useLayoutEffect(() => {
    const bar = barRef.current;
    const surface = surfaceRef.current;
    const dismiss = bar?.firstElementChild;
    const active = motion.current;
    const wasOpen = previousOpen.current;
    previousOpen.current = open;
    if (!bar || !surface || !dismiss || !split || open === undefined || !bar.animate ||
        bar.closest('[data-reduce-motion="on"]') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      active.forEach(animation => animation.cancel());
      motion.current = [];
      return;
    }

    // Reversing in flight also preserves the current position on rapid selection changes.
    if (active.some(animation => animation.playState === 'running')) {
      active.forEach(animation => animation.reverse());
      return;
    }
    if (!open && !wasOpen) return;

    const style = getComputedStyle(bar);
    const travel = parseFloat(style.getPropertyValue('--rds-motion-duration-conceal'));
    const fadeStart = parseFloat(style.getPropertyValue('--rds-motion-duration-reveal'));
    const duration = fadeStart + parseFloat(style.getPropertyValue('--rds-motion-duration-dissolve'));
    if (!duration || !travel) return;
    const options: KeyframeAnimationOptions = { duration, direction: open ? 'reverse' : 'normal' };
    const bounds = bar.getBoundingClientRect();
    const center = (part: Element) => {
      const rect = part.getBoundingClientRect();
      return bounds.left + bounds.width / 2 - rect.left - rect.width / 2;
    };
    const slide = style.direction === 'rtl' ? 25 : -25;
    const folded = {
      translate: `calc(${center(surface)}px + ${slide}%)`,
      clipPath: `inset(0 ${50 + slide}% 0 ${50 - slide}% round var(--rds-radius-group))`,
    };
    const centered = { translate: `${center(dismiss)}px` };
    const arrival = travel / duration;
    motion.current = [
      bar.animate([
        { visibility: 'visible', opacity: 1 },
        { visibility: 'visible', opacity: 1, offset: fadeStart / duration, easing: EASING.exit },
        { visibility: 'visible', opacity: 0 },
      ], options),
      dismiss.animate([
        { translate: '0px', easing: EASING.exit },
        { ...centered, offset: arrival },
        centered,
      ], options),
      surface.animate([
        { translate: '0px', clipPath: 'inset(-100% -10%)', easing: EASING.exit },
        { ...folded, offset: arrival },
        folded,
      ], options),
    ];
  }, [open, split]);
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
      <div ref={surfaceRef} className="rds-floating-action-bar__surface rds-scroll rds-scroll-sm" data-backdrop={backdrop}>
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
