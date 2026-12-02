import { clsx } from 'clsx';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { FULL_RADIUS_CSS, LAYER } from '../foundations/metrics';

export interface FloatingActionBarProps extends Omit<ComponentPropsWithoutRef<'div'>, 'role' | 'aria-label'> {
  'aria-label': string;
  /** Shorthand for a localized selection count. Use FloatingActionBarText for other content. */
  summary?: { count: string; label: string };
  /** Shorthand for a separate final action group. */
  trailingActions?: ReactNode;
  placement?: 'viewport' | 'container';
  /** Opt in only after validating every action state over the actual backdrop. */
  backdrop?: 'unknown' | 'controlled';
}

export function FloatingActionBarText({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return <span {...props} className={clsx('rds-floating-action-bar__text', className)} />;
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
  summary,
  children,
  trailingActions,
  placement = 'viewport',
  backdrop = 'unknown',
  className,
  style,
  ...props
}: FloatingActionBarProps) {
  return (
    <div
      {...props}
      className={clsx('rds-floating-action-bar', className)}
      role="group"
      aria-label={label}
      data-placement={placement}
      style={{ borderRadius: FULL_RADIUS_CSS, zIndex: LAYER.floating, ...style }}
    >
      <div className="rds-floating-action-bar__surface" data-backdrop={backdrop}>
        {summary && (
          <FloatingActionBarText role="status">
            <strong><bdi>{summary.count}</bdi></strong>{' '}{summary.label}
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
