import { useRef, type ReactNode } from 'react';
import { SPACING } from '../../foundations/metrics';
import { useScrollbarHover } from '../../hooks/useScrollbarHover';
import { floatingViewport } from '../FloatingPopover/floatingPopover';

export const rowSize = parseFloat(SPACING[600]);
export const columnSize = 'calc(6 * var(--rds-space-600))';
export const indentSize = parseFloat(SPACING[300]);
export const popupGap = parseFloat(SPACING[85]);
export const submenuGap = parseFloat(SPACING[100]);

export function ScrollArea({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  useScrollbarHover(viewport);
  return (
    <div ref={viewport} className="rds-scroll" data-scroll-size="sm" data-slot="scroll-area-viewport" tabIndex={-1}>
      {children}
    </div>
  );
}

export function popupPadding() {
  if (typeof window === 'undefined') return submenuGap;
  const bounds = floatingViewport(submenuGap);
  return Math.min(submenuGap, Math.max(0, bounds.right - bounds.left));
}
