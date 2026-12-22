import { useLayoutEffect, type RefObject } from 'react';
import { floatingViewport, observeFloatingPosition } from '../FloatingPopover/floatingPopover';

export function usePickerPosition(
  mounted: boolean,
  trigger: RefObject<HTMLButtonElement | null>,
  panel: RefObject<HTMLDivElement | null>,
) {
  useLayoutEffect(() => {
    const popup = panel.current;
    const anchor = trigger.current?.closest<HTMLElement>('.rds-input__field');
    if (!mounted || !popup || !anchor) return;
    popup.showPopover();
    const position = () => {
      const field = anchor.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(popup).getPropertyValue('--rds-space-100')) || 0;
      const bounds = floatingViewport(gap);
      const below = bounds.bottom - field.bottom - gap;
      const above = field.top - bounds.top - gap;
      const up = below < popup.scrollHeight && above > below;
      popup.style.maxWidth = `${bounds.right - bounds.left}px`;
      popup.style.maxHeight = `${Math.max(0, up ? above : below)}px`;
      const left = anchor.parentElement?.matches(':dir(rtl)') ? field.right - popup.offsetWidth : field.left;
      popup.style.left = `${Math.max(bounds.left, Math.min(left, bounds.right - popup.offsetWidth))}px`;
      popup.style.top = `${up ? field.top - gap - popup.offsetHeight : field.bottom + gap}px`;
    };
    const stop = observeFloatingPosition(anchor, popup, position);
    return () => {
      stop();
      if (popup.matches(':popover-open')) popup.hidePopover();
    };
  }, [mounted, trigger, panel]);
}
