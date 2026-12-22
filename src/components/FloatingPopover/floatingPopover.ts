/** Bounds in the same CSS-pixel coordinate space as getBoundingClientRect(). */
export function floatingViewport(gutter: number) {
  const view = window.visualViewport;
  const left = view?.offsetLeft ?? 0;
  const top = view?.offsetTop ?? 0;
  return {
    left: left + gutter,
    top: top + gutter,
    right: left + (view?.width ?? window.innerWidth) - gutter,
    bottom: top + (view?.height ?? window.innerHeight) - gutter,
  };
}

/** Reposition after anchor or content resize and when the viewport or a scroll ancestor moves. */
export function observeFloatingPosition(anchor: HTMLElement, popup: HTMLElement, position: () => void, parentPanel?: HTMLElement | null) {
  position();
  const scroll = (event: Event) => {
    if (!(event.target instanceof Node) || !popup.contains(event.target)) position();
  };
  const observer = new ResizeObserver(position);
  observer.observe(anchor);
  observer.observe(popup);
  if (parentPanel) observer.observe(parentPanel);
  window.addEventListener('resize', position);
  document.addEventListener('scroll', scroll, true);
  window.visualViewport?.addEventListener('resize', position);
  window.visualViewport?.addEventListener('scroll', position);
  return () => {
    observer.disconnect();
    window.removeEventListener('resize', position);
    document.removeEventListener('scroll', scroll, true);
    window.visualViewport?.removeEventListener('resize', position);
    window.visualViewport?.removeEventListener('scroll', position);
  };
}
