import { floatingViewport } from '../FloatingPopover/floatingPopover';

export const ACTION_MENU_PLACEMENTS = ['block-start', 'block-end', 'inline-start', 'inline-end'] as const;
export type ActionMenuPlacement = (typeof ACTION_MENU_PLACEMENTS)[number];
export type ActionMenuAlignment = 'start' | 'center' | 'end';

const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

export function positionActionMenu(
  popup: HTMLElement,
  scroller: HTMLElement | null,
  anchor: DOMRect,
  placement: ActionMenuPlacement,
  align: ActionMenuAlignment,
  panelEdge = anchor,
) {
  const css = getComputedStyle(popup);
  const gap = parseFloat(css.getPropertyValue('--rds-action-menu-gap'));
  const gutter = parseFloat(css.getPropertyValue('--rds-action-menu-gutter'));
  const bounds = floatingViewport(gutter);
  const viewportWidth = Math.max(0, bounds.right - bounds.left);
  const viewportHeight = Math.max(0, bounds.bottom - bounds.top);
  const rtl = css.direction === 'rtl';
  const sides = {
    'block-start': 'top',
    'block-end': 'bottom',
    'inline-start': rtl ? 'right' : 'left',
    'inline-end': rtl ? 'left' : 'right',
  } as const;
  const room = {
    top: clamp(panelEdge.top - gap - bounds.top, 0, viewportHeight),
    bottom: clamp(bounds.bottom - panelEdge.bottom - gap, 0, viewportHeight),
    left: clamp(panelEdge.left - gap - bounds.left, 0, viewportWidth),
    right: clamp(bounds.right - panelEdge.right - gap, 0, viewportWidth),
  };
  popup.style.setProperty('--rds-action-menu-available-width', `${viewportWidth}px`);
  const width = popup.offsetWidth;
  const naturalHeight = scroller
    ? scroller.scrollHeight + scroller.offsetHeight - scroller.clientHeight
    : popup.offsetHeight;
  let side: keyof typeof opposite = sides[placement];
  if (side === 'left' || side === 'right') {
    if (room[side] < width && room[opposite[side]] > room[side]) side = opposite[side];
    if (room[side] < width && scroller) side = room.bottom >= room.top ? 'bottom' : 'top';
  }
  if ((side === 'top' || side === 'bottom') && room[side] < naturalHeight && room[opposite[side]] > room[side]) {
    side = opposite[side];
  }
  const block = side === 'top' || side === 'bottom';
  if (scroller) {
    popup.style.setProperty('--rds-action-menu-available-height', `${block ? room[side] || viewportHeight : viewportHeight}px`);
  }
  const height = popup.offsetHeight;
  const alignOffset = (start: number, end: number, length: number, reversed: boolean) => {
    if (align === 'center') return (start + end - length) / 2;
    return (align === 'start') !== reversed ? start : end - length;
  };
  const left = block ? alignOffset(anchor.left, anchor.right, width, rtl)
    : side === 'left' ? panelEdge.left - gap - width : panelEdge.right + gap;
  const top = block ? (side === 'top' ? panelEdge.top - gap - height : panelEdge.bottom + gap)
    : alignOffset(anchor.top, anchor.bottom, height, false);
  popup.style.left = `${clamp(left, bounds.left, bounds.right - width)}px`;
  popup.style.top = `${clamp(top, bounds.top, bounds.bottom - height)}px`;
  popup.dataset.side = side;
}
