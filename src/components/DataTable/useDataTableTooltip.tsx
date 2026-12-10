import { useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react';

import { TooltipPopup } from '../Tooltip';

const anchorSelector = '[data-table-tooltip]';

function anchorFor(target: EventTarget | null) {
  return target instanceof Element ? target.closest<HTMLElement>(anchorSelector) : null;
}

function focused(anchor: HTMLElement) {
  return anchor.matches(':focus-visible, :has(:focus-visible)');
}

export function useDataTableTooltip() {
  const popup = useRef<HTMLSpanElement>(null);
  const [cue, setCue] = useState<{ anchor: HTMLElement; text: string; open: boolean }>();

  function close() {
    setCue(previous => previous?.open ? { ...previous, open: false } : previous);
  }

  function open(anchor: HTMLElement) {
    const text = anchor.dataset.tableTooltip?.trim();
    if (!text) return;
    if (anchor.hasAttribute('data-table-tooltip-overflow')) {
      const clipping = anchor.querySelector<HTMLElement>('[data-table-tooltip-text]') ?? anchor;
      const textNodes = clipping.querySelectorAll<HTMLElement>('.rds-table__primary, .rds-table__secondary, bdi');
      if (clipping.scrollWidth <= clipping.clientWidth &&
        !Array.from(textNodes).some(node => node.scrollWidth > node.clientWidth)) return;
    }
    setCue(previous => previous?.open && previous.anchor === anchor && previous.text === text ? previous : { anchor, text, open: true });
  }

  useLayoutEffect(() => {
    const node = popup.current;
    if (!node) return;
    if (!cue?.open) {
      if (node.matches(':popover-open')) node.hidePopover();
      return;
    }

    if (!node.matches(':popover-open')) node.showPopover?.();
    const position = () => {
      const anchor = cue.anchor.getBoundingClientRect();
      const scroller = cue.anchor.closest('.rds-table__content')?.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const centerX = (anchor.left + anchor.right) / 2;
      const centerY = (anchor.top + anchor.bottom) / 2;
      if (!cue.anchor.isConnected || centerY < 0 || centerY > window.innerHeight || (scroller &&
        (centerY < scroller.top || centerY > scroller.bottom || centerX < scroller.left || centerX > scroller.right))) {
        close();
        return;
      }
      node.dataset.side = 'above';
      const above = anchor.top >= node.offsetHeight;
      node.dataset.side = above ? 'above' : 'below';
      const left = Math.max(0, Math.min(width - node.offsetWidth, centerX - node.offsetWidth / 2));
      node.style.left = `${left}px`;
      node.style.top = `${above ? anchor.top - node.offsetHeight : anchor.bottom}px`;
    };
    position();

    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    const onScroll = () => { if (focused(cue.anchor)) position(); else close(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', close);
    };
  }, [cue]);

  return {
    handlers: {
      onPointerOver(event: PointerEvent<HTMLDivElement>) {
        const anchor = anchorFor(event.target);
        if (event.pointerType !== 'touch' && anchor?.closest('.rds-table') === event.currentTarget &&
          anchorFor(event.relatedTarget) !== anchor) open(anchor);
      },
      onPointerOut(event: PointerEvent<HTMLDivElement>) {
        const anchor = anchorFor(event.target);
        if (!anchor || anchor.closest('.rds-table') !== event.currentTarget ||
          anchorFor(event.relatedTarget) === anchor || focused(anchor) ||
          (event.relatedTarget instanceof Node && popup.current?.contains(event.relatedTarget))) return;
        close();
      },
      onFocus(event: FocusEvent<HTMLDivElement>) {
        const anchor = anchorFor(event.target);
        if (anchor?.closest('.rds-table') === event.currentTarget && event.target.matches(':focus-visible')) open(anchor);
      },
      onBlur(event: FocusEvent<HTMLDivElement>) {
        if (anchorFor(event.target)?.closest('.rds-table') === event.currentTarget) close();
      },
      onClickCapture: close,
      onPointerCancel: close,
    },
    popup: cue && <TooltipPopup popupRef={popup} popover="manual" open={cue.open} className="rds-table__tooltip"
      aria-hidden="true" onPointerLeave={event => {
        if (anchorFor(event.relatedTarget) !== cue.anchor && !focused(cue.anchor)) close();
      }}>{cue.text}</TooltipPopup>,
  };
}
