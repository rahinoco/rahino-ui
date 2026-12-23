import { useLayoutEffect, useRef, type RefObject } from 'react';

type Root = RefObject<HTMLElement | null>;
export interface FieldVisibilityOptions {
  enabled?: boolean;
  /** Sticky controls covering the upper or lower edge of the scrollport. */
  top?: Root;
  bottom?: Root;
}

// A textarea has no DOM range for its caret. Mirror its wrapping only when
// the whole editor cannot fit, without moving the selection or reading the clipboard.
function caretLine(field: HTMLTextAreaElement) {
  const style = getComputedStyle(field);
  const mirror = document.createElement('div');
  const marker = document.createElement('span');
  for (const key of ['font', 'lineHeight', 'letterSpacing', 'wordSpacing', 'tabSize', 'whiteSpace',
    'wordBreak', 'overflowWrap', 'padding', 'direction', 'textIndent'] as const) mirror.style[key] = style[key];
  Object.assign(mirror.style, { position: 'fixed', visibility: 'hidden', pointerEvents: 'none',
    boxSizing: 'border-box', width: field.clientWidth + 'px', top: '0', left: '0' });
  const offset = field.selectionDirection === 'backward' ? field.selectionStart : field.selectionEnd;
  mirror.textContent = field.value.slice(0, offset);
  marker.textContent = field.value.slice(offset) || '\u200b';
  mirror.append(marker);
  field.after(mirror);
  const y = marker.offsetTop;
  mirror.remove();
  const top = field.getBoundingClientRect().top + field.clientTop + y - field.scrollTop;
  return { top, bottom: top + (parseFloat(style.lineHeight) || parseFloat(style.fontSize)) };
}

function reveal(root: HTMLElement, field: HTMLElement, options: FieldVisibilityOptions) {
  const viewport = window.visualViewport;
  const start = viewport?.offsetTop ?? 0;
  let top = start;
  let bottom = start + (viewport?.height ?? window.innerHeight);
  const box = field.getBoundingClientRect();
  const header = options.top?.current?.getBoundingClientRect();
  const footer = options.bottom?.current?.getBoundingClientRect();
  if (header?.height && header.left < box.right && header.right > box.left) top = Math.max(top, header.bottom);
  if (footer?.height && footer.left < box.right && footer.right > box.left) bottom = Math.min(bottom, footer.top);

  const scrollports: HTMLElement[] = [];
  for (let node = field.parentElement; node && root.contains(node); node = node.parentElement) {
    if (!/^(auto|scroll|overlay)$/.test(getComputedStyle(node).overflowY)) continue;
    scrollports.push(node);
  }
  for (const node of scrollports) {
    const bounds = node.getBoundingClientRect();
    const low = Math.max(top, bounds.top + node.clientTop);
    const high = Math.min(bottom, bounds.top + node.clientTop + node.clientHeight);
    if (high <= low || node.scrollHeight <= node.clientHeight) continue;
    const rect = field.getBoundingClientRect();
    const target = field instanceof HTMLTextAreaElement && rect.height > high - low ? caretLine(field) : rect;
    if (target.top >= low && target.bottom <= high) continue;
    const frame = field.closest('.rds-input')?.getBoundingClientRect();
    const range = frame && frame.height <= high - low ? frame : target;
    const delta = range.top < low ? Math.floor(range.top - low) : Math.ceil(range.bottom - high);
    node.scrollBy({ top: delta, behavior: 'instant' });
  }
}

/** Keep edits visible on focus or viewport changes. Never scroll the document. */
export function useFocusedFieldVisibility(root: Root, options: FieldVisibilityOptions = {}) {
  const { enabled = true, top, bottom } = options;
  const edges = useRef({ top, bottom });
  useLayoutEffect(() => { edges.current = { top, bottom }; });
  useLayoutEffect(() => {
    const host = root.current;
    if (!enabled || !host) return;
    let frame = 0;
    const cancel = () => cancelAnimationFrame(frame);
    const update = () => {
      cancel();
      const field = document.activeElement;
      if (!(field instanceof HTMLElement) || !host.contains(field) ||
          !field.matches('input:not([type=hidden]), textarea, [contenteditable=true]')) return;
      if (host instanceof HTMLDialogElement && field.closest('dialog') !== host) return;
      frame = requestAnimationFrame(() => {
        if (field.isConnected && field === document.activeElement && host.contains(field)) reveal(host, field, edges.current);
      });
    };
    const viewport = window.visualViewport;
    host.addEventListener('focusin', update);
    host.addEventListener('focusout', cancel);
    window.addEventListener('resize', update);
    viewport?.addEventListener('resize', update);
    viewport?.addEventListener('scroll', update);
    update();
    return () => {
      cancel();
      host.removeEventListener('focusin', update);
      host.removeEventListener('focusout', cancel);
      window.removeEventListener('resize', update);
      viewport?.removeEventListener('resize', update);
      viewport?.removeEventListener('scroll', update);
    };
  }, [root, enabled]);
}
