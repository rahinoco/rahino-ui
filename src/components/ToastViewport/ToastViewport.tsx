import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';

import { ToastBody, type ToastProps } from '../Toast/Toast';
import { LAYOUT } from '../../foundations/metrics';

export interface ToastEntry extends Omit<ToastProps, 'open'> {
  id: string;
}

export interface ToastViewportProps {
  /** Active toasts in insertion order, oldest first. Remove a toast to dismiss it. */
  toasts: readonly ToastEntry[];
  limit?: number;
  placement?: 'container' | 'screen';
  className?: string;
  'aria-label'?: string;
}

type Layer = {
  toast: ToastEntry;
  index: number;
  height?: number;
  frontHeight?: number;
  offset: number;
  limited: boolean;
  expanded: boolean;
  zIndex: number;
};

function layoutStack(toasts: readonly ToastEntry[], limit: number, heights: ReadonlyMap<string, number>, expanded: boolean) {
  let stackHeight = 0;
  const frontHeight = heights.get(toasts.at(-1)?.id ?? '');
  const layers = toasts.slice().reverse().map((toast, index): Layer => {
    const height = heights.get(toast.id);
    const offset = stackHeight;
    const limited = index >= limit;
    if (!limited) stackHeight += height ?? 0;
    return { toast, index, height, frontHeight, offset, limited, expanded, zIndex: Math.max(0, limit - index) };
  });
  return { layers, stackHeight };
}

export function ToastViewport({ toasts, limit = 3, placement = 'container', className, 'aria-label': label }: ToastViewportProps) {
  const visibleLimit = Number.isFinite(limit) ? Math.max(1, Math.trunc(limit)) : 3;
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [dragging, setDragging] = useState<string>();
  const [heights, setHeights] = useState(new Map<string, number>());
  const [{ previous, previousLimit, exiting, order }, setPresence] = useState({
    previous: toasts,
    previousLimit: visibleLimit,
    exiting: [] as Layer[],
    order: toasts.map(({ id }) => id).reverse(),
  });
  const viewportRef = useRef<HTMLDivElement>(null);
  const expanded = toasts.length > 0 && (hovered || keyboardFocused);

  if (previous !== toasts || previousLimit !== visibleLimit) {
    const activeIds = new Set(toasts.map(({ id }) => id));
    const mountedIds = new Set(order);
    const added = toasts.filter(({ id }) => !mountedIds.has(id)).map(({ id }) => id).reverse();
    const removed = layoutStack(previous, previousLimit, heights, hovered || keyboardFocused).layers
      .filter(({ toast }) => !activeIds.has(toast.id));
    setPresence({
      previous: toasts,
      previousLimit: visibleLimit,
      exiting: [...exiting.filter(({ toast }) => !activeIds.has(toast.id)), ...removed],
      // Keep exiting layers in place so React does not detach and reinsert their neighbors.
      order: added.length ? [...added, ...order] : order,
    });
    if (toasts.length === 0) setHovered(false);
  }

  const { layers, stackHeight } = layoutStack(toasts, visibleLimit, heights, expanded);
  const mountedLayers = new Map(exiting.map(layer => [layer.toast.id, { layer, exiting: true }]));
  for (const layer of layers) mountedLayers.set(layer.toast.id, { layer, exiting: false });
  const visibleCount = Math.min(visibleLimit, layers.length);
  const paused = expanded || layers.some(({ toast, limited }) => !limited && toast.id === dragging);

  const measure = useCallback((id: string, height: number) => {
    if (!Number.isFinite(height)) return;
    setHeights(current => current.get(id) === height ? current : new Map(current).set(id, height));
  }, []);

  const trackDrag = useCallback((id: string, active: boolean) => {
    setDragging(current => active ? id : current === id ? undefined : current);
  }, []);

  const removeExited = useCallback((id: string) => {
    setPresence(current => ({
      ...current,
      exiting: current.exiting.filter(({ toast }) => toast.id !== id),
      order: current.order.filter(mountedId => mountedId !== id),
    }));
    setHeights(current => {
      if (!current.has(id)) return current;
      const next = new Map(current);
      next.delete(id);
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!keyboardFocused || !viewport) return;
    const active = viewport.ownerDocument.activeElement;
    if (viewport.contains(active) && !active?.closest('[inert]')) return;

    // Keep keyboard focus in the stack when its focused toast exits or becomes limited.
    const close = viewport.querySelector<HTMLButtonElement>('[data-toast-front] .rds-toast__dismiss');
    if (close) close.focus({ preventScroll: true });
    else setKeyboardFocused(false);
  }, [keyboardFocused, toasts, visibleLimit]);

  return (
    <div
      ref={viewportRef}
      data-placement={placement}
      className={className ? `rds-toast-viewport ${className}` : 'rds-toast-viewport'}
      role={label ? 'region' : undefined}
      aria-label={label}
      data-expanded={expanded || undefined}
      style={{
        '--rds-toast-standard-width': LAYOUT.fluidMin,
        '--rds-toast-stack-height': `calc(${stackHeight}px + ${Math.max(0, visibleCount - 1)} * var(--rds-toast-gap))`,
      } as CSSProperties}
      onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(true); }}
      onPointerLeave={event => { if (event.pointerType !== 'touch') setHovered(false); }}
      onPointerDownCapture={() => setKeyboardFocused(false)}
      onKeyDownCapture={() => setKeyboardFocused(true)}
      onFocus={event => setKeyboardFocused(event.target.matches(':focus-visible'))}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocused(false); }}
    >
      {order.map(id => {
        const entry = mountedLayers.get(id);
        return entry && (
          <ToastLayer key={id} {...entry} paused={paused} measure={measure} onExited={removeExited} onDrag={trackDrag} />
        );
      })}
    </div>
  );
}

const swipeIgnore = 'button, a[href], input, select, textarea, label, [tabindex], [contenteditable], [role="button"], [data-toast-swipe-ignore]';
const swipeStart = 8;
const swipeDismiss = 40;

type Swipe = { pointerId: number; x: number; y: number; axis?: 'x' | 'y' };

function ToastLayer({ layer, exiting, paused, measure, onExited, onDrag }: {
  layer: Layer;
  exiting: boolean;
  paused: boolean;
  measure: (id: string, height: number) => void;
  onExited: (id: string) => void;
  onDrag: (id: string, active: boolean) => void;
}) {
  const { toast: { id, onDismiss, ...toast }, index, height, frontHeight, offset, limited, expanded, zIndex } = layer;
  const layerRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<Swipe>(null);
  const unavailable = exiting || limited;
  const onMeasure = useCallback((measured: number) => measure(id, measured), [id, measure]);

  useLayoutEffect(() => {
    const node = layerRef.current;
    const gesture = swipe.current;
    if (!unavailable || !node || !gesture) return;

    swipe.current = null;
    delete node.dataset.swiping;
    onDrag(id, false);
    if (node.hasPointerCapture(gesture.pointerId)) node.releasePointerCapture(gesture.pointerId);
    if (limited) {
      node.style.removeProperty('--rds-toast-swipe-x');
      node.style.removeProperty('--rds-toast-swipe-y');
    }
  }, [unavailable, limited, id, onDrag]);

  useLayoutEffect(() => {
    if (!exiting || !layerRef.current) return;
    // Read the transitions created by this commit, including interrupted entrance motion.
    const animations = layerRef.current.getAnimations();
    if (animations.length === 0) {
      onExited(id);
      return;
    }
    let active = true;
    void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (active) onExited(id);
    });
    return () => { active = false; };
  }, [exiting, id, onExited]);

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (unavailable || !event.isPrimary || event.button !== 0 || swipe.current) return;
    if (event.target instanceof Element && event.target.closest(swipeIgnore)) return;

    swipe.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    onDrag(id, true);
  }

  function moveSwipe(event: PointerEvent<HTMLDivElement>) {
    const gesture = swipe.current;
    if (!gesture || gesture.pointerId !== event.pointerId || unavailable) return;
    const x = event.clientX - gesture.x;
    const y = event.clientY - gesture.y;
    if (!gesture.axis && Math.max(Math.abs(x), Math.abs(y)) >= swipeStart) {
      gesture.axis = Math.abs(x) > Math.abs(y) ? 'x' : 'y';
      event.currentTarget.dataset.swiping = '';
    }
    if (gesture.axis === 'x') event.currentTarget.style.setProperty('--rds-toast-swipe-x', `${x}px`);
    if (gesture.axis === 'y') event.currentTarget.style.setProperty('--rds-toast-swipe-y', `${Math.max(0, y)}px`);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const gesture = swipe.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const node = event.currentTarget;
    swipe.current = null;
    delete node.dataset.swiping;
    onDrag(id, false);

    const x = event.clientX - gesture.x;
    const y = event.clientY - gesture.y;
    if (!unavailable && event.type === 'pointerup') {
      if (gesture.axis === 'x' && Math.abs(x) >= swipeDismiss) {
        node.dataset.swipeExit = x < 0 ? 'left' : 'right';
      } else if (gesture.axis === 'y' && y >= swipeDismiss) {
        node.dataset.swipeExit = 'down';
      }
      if (node.dataset.swipeExit) {
        onDismiss();
        return;
      }
    }

    node.style.removeProperty('--rds-toast-swipe-x');
    node.style.removeProperty('--rds-toast-swipe-y');
  }

  return (
    <div
      ref={layerRef}
      className="rds-toast-layer"
      data-toast-front={(!unavailable && index === 0) || undefined}
      data-behind={index > 0 || undefined}
      data-expanded={expanded || undefined}
      data-limited={limited || undefined}
      data-exiting={exiting || undefined}
      inert={unavailable}
      style={{
        '--rds-toast-index': index,
        '--rds-toast-height': height === undefined ? undefined : `${height}px`,
        '--rds-toast-front-height': frontHeight === undefined ? undefined : `${frontHeight}px`,
        '--rds-toast-offset': `${offset}px`,
        zIndex,
      } as CSSProperties}
      onPointerDown={startSwipe}
      onPointerMove={moveSwipe}
      onPointerUp={finishSwipe}
      onPointerCancel={finishSwipe}
      onLostPointerCapture={finishSwipe}
    >
      <ToastBody {...toast} onDismiss={onDismiss} onMeasure={exiting ? undefined : onMeasure} paused={paused || exiting} />
    </div>
  );
}
