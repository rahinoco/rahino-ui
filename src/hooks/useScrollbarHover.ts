import { useEffect, type RefObject } from 'react';

import { TOUCH_MIN } from '@/foundations/metrics';

type Axis = 'x' | 'y';
type Point = Pick<PointerEvent, 'clientX' | 'clientY'>;

function hitsThumb(position: number, viewport: number, content: number, offset: number, inset: number) {
  const track = viewport - 2 * inset;
  if (content <= viewport || track <= 0) return false;
  const length = Math.min(track, Math.max(Number.parseFloat(TOUCH_MIN), Math.round(viewport * track / content)));
  // Match the native thumb position for the classic scrollbar gutter.
  const progress = Math.min(1, Math.max(0, offset / (content - viewport)));
  const exactStart = (track - length) * progress;
  const start = exactStart > 0 ? Math.max(1, Math.floor(exactStart)) : 0;
  return position >= inset + start && position < inset + start + length;
}

function thumbAt(node: HTMLElement, point: Point): Axis | undefined {
  const bounds = node.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const style = getComputedStyle(node);
  const trackInset = Number.parseFloat(style.getPropertyValue('--rds-scroll-track-inset')) || 0;
  const x = (point.clientX - bounds.left) * node.offsetWidth / bounds.width;
  const y = (point.clientY - bounds.top) * node.offsetHeight / bounds.height;
  const left = Number.parseFloat(style.borderLeftWidth);
  const top = node.clientTop;
  const right = node.offsetWidth - Number.parseFloat(style.borderRightWidth);
  const bottom = node.offsetHeight - Number.parseFloat(style.borderBottomWidth);
  const clientLeft = node.clientLeft;
  const clientRight = clientLeft + node.clientWidth;
  const clientBottom = top + node.clientHeight;

  const verticalGutter = (x >= left && x < clientLeft) || (x >= clientRight && x < right);
  if (verticalGutter && y >= top && y < clientBottom && style.overflowY === 'auto' &&
    hitsThumb(y - top, node.clientHeight, node.scrollHeight, node.scrollTop, trackInset)) return 'y';

  const horizontalGutter = y >= clientBottom && y < bottom;
  const horizontalOffset = style.direction === 'rtl' ? node.scrollWidth - node.clientWidth + node.scrollLeft : node.scrollLeft;
  if (horizontalGutter && x >= clientLeft && x < clientRight && style.overflowX === 'auto' &&
    hitsThumb(x - clientLeft, node.clientWidth, node.scrollWidth, horizontalOffset, trackInset)) return 'x';
}

/** Adds hover motion to a native RDS scrollport without handling any scrolling input. */
export function useScrollbarHover(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = ref.current;
    if (!node || !CSS.supports('selector(::-webkit-scrollbar-thumb)')) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    let pointer: Point | undefined;
    let pressed: Axis | undefined;

    const update = () => {
      const axis = pressed ?? (pointer && thumbAt(node, pointer));
      if (node.dataset.scrollThumb === axis) return;
      if (axis) node.dataset.scrollThumb = axis;
      else delete node.dataset.scrollThumb;
    };
    const leave = () => {
      pointer = undefined;
      update();
    };
    const release = (event: PointerEvent) => {
      if (!pressed || event.pointerType !== 'mouse') return;
      pointer = event.target === node ? event : undefined;
      pressed = undefined;
      update();
    };

    node.dataset.scrollThumbMotion = '';
    node.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      pointer = event.target === node ? event : undefined;
      update();
    }, options);
    node.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || event.target !== node) return;
      pressed = thumbAt(node, event);
      update();
    }, options);
    node.addEventListener('pointerleave', leave, options);
    node.addEventListener('scroll', update, options);
    window.addEventListener('pointerup', release, { ...options, capture: true });
    window.addEventListener('pointercancel', release, { ...options, capture: true });
    window.addEventListener('blur', () => {
      pressed = undefined;
      leave();
    }, options);
    return () => {
      controller.abort();
      delete node.dataset.scrollThumb;
      delete node.dataset.scrollThumbMotion;
    };
  }, [ref]);
}
