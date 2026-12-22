import { cloneElement, useEffect, useId, useState, type HTMLAttributes, type ReactElement, type RefObject } from 'react';

import { LAYER } from '../../foundations/metrics';
import './Tooltip.css';

export const TOOLTIP_PLACEMENTS = ['block-start', 'block-end', 'inline-start', 'inline-end'] as const;
export type TooltipPlacement = (typeof TOOLTIP_PLACEMENTS)[number];

export interface TooltipProps {
  content: string;
  placement?: TooltipPlacement;
  children: ReactElement<{ 'aria-describedby'?: string }>;
}

/** Controlled tooltip for custom triggers. Keep it mounted so changes to open can animate in both directions. */
export function TooltipPopup({ open, placement, surfaceId, popupRef, className, children, style, ...props }: HTMLAttributes<HTMLSpanElement> & {
  open: boolean;
  placement?: TooltipPlacement;
  surfaceId?: string;
  popupRef?: RefObject<HTMLSpanElement | null>;
}) {
  return (
    <span {...props} ref={popupRef}
      className={['rds-tooltip__positioner', className].filter(Boolean).join(' ')}
      data-placement={placement} data-open={open} style={{ zIndex: LAYER.floating, ...style }}
    >
      <span className="rds-tooltip__surface" data-open={open} id={surfaceId} role={surfaceId ? 'tooltip' : undefined}>
        {children}
      </span>
    </span>
  );
}

export function Tooltip({ content, placement = 'block-start', children }: TooltipProps) {
  const id = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = (hovered || focused) && !dismissed && Boolean(content.trim());

  useEffect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') setDismissed(true);
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [open]);

  if (!content.trim()) return children;

  return (
    <span
      className="rds-tooltip"
      onPointerEnter={event => {
        if (event.pointerType === 'touch') return;
        setHovered(true);
        setDismissed(false);
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerCancel={() => setHovered(false)}
      onFocus={event => {
        if (!event.target.matches(':focus-visible')) return;
        setFocused(true);
        setDismissed(false);
      }}
      onBlur={() => setFocused(false)}
    >
      {cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' '),
      })}
      <TooltipPopup open={open} placement={placement} surfaceId={id}>{content}</TooltipPopup>
    </span>
  );
}
