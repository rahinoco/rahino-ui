import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import Checkbox from './Checkbox';
import type { SelectOption } from './Select';

interface SelectMenuProps {
  ref?: RefObject<HTMLDivElement | null>;
  id: string;
  anchorRef: RefObject<HTMLElement | null>;
  anchorParent?: boolean;
  fitContent?: boolean;
  expanded: boolean;
  controlSize: 'sm' | 'md' | 'lg';
  options: readonly SelectOption[];
  values?: ReadonlySet<string>;
  multiple?: boolean;
  blocked?: boolean;
  loading?: boolean;
  message: ReactNode;
  label?: string;
  labelledBy?: string;
  activeValue?: string;
  keyboardNavigation?: boolean;
  scrollResetKey?: string;
  optionId: (value: string) => string;
  onPointerOption?: (option: SelectOption) => void;
  onChoose: (option: SelectOption) => void;
}

/** Shared surface and option rows for selectors and search suggestions. */
export default function SelectMenu({
  ref, id, anchorRef, anchorParent, fitContent, expanded, controlSize, options, values, multiple, blocked,
  loading, message, label, labelledBy, activeValue, keyboardNavigation = true, scrollResetKey, optionId, onPointerOption, onChoose,
}: SelectMenuProps) {
  const localMenu = useRef<HTMLDivElement>(null);
  const menu = ref ?? localMenu;

  useLayoutEffect(() => {
    const popup = menu.current;
    const anchor = anchorParent ? anchorRef.current?.parentElement : anchorRef.current;
    if (!expanded || !popup || !anchor) return;
    // The top layer escapes clipping while preserving inherited theme and modal DOM order.
    popup.showPopover();
    if (!fitContent) {
      popup.style.removeProperty('min-width');
      popup.style.removeProperty('max-width');
    }
    const position = () => {
      const field = anchor.getBoundingClientRect();
      const css = getComputedStyle(popup);
      const gap = parseFloat(css.getPropertyValue('--rds-select-menu-gap')) || 8;
      const gutter = parseFloat(css.getPropertyValue('--rds-select-viewport-gutter')) || 8;
      const cap = parseFloat(css.getPropertyValue('--rds-select-menu-max-height')) || 280;
      const view = window.visualViewport;
      const leftEdge = (view?.offsetLeft ?? 0) + gutter;
      const topEdge = (view?.offsetTop ?? 0) + gutter;
      const rightEdge = (view?.offsetLeft ?? 0) + (view?.width ?? innerWidth) - gutter;
      const bottomEdge = (view?.offsetTop ?? 0) + (view?.height ?? innerHeight) - gutter;
      const below = Math.max(0, bottomEdge - field.bottom - gap);
      const above = Math.max(0, field.top - gap - topEdge);
      const availableWidth = rightEdge - leftEdge;
      const minWidth = Math.min(field.width, availableWidth);
      if (fitContent) {
        popup.style.width = 'max-content';
        popup.style.minWidth = `${minWidth}px`;
        popup.style.maxWidth = `${availableWidth}px`;
      } else {
        popup.style.width = `${minWidth}px`;
      }
      const width = fitContent ? popup.getBoundingClientRect().width : minWidth;
      const upwards = below < Math.min(cap, popup.scrollHeight) && above > below;
      const height = Math.min(cap, upwards ? above : below);
      const left = fitContent && css.direction === 'rtl' ? field.right - width : field.left;
      popup.style.maxHeight = `${height}px`;
      popup.style.left = `${Math.max(leftEdge, Math.min(left, rightEdge - width))}px`;
      popup.style.top = `${upwards ? field.top - gap - Math.min(popup.scrollHeight, height) : field.bottom + gap}px`;
      popup.dataset.placement = upwards ? 'top' : 'bottom';
    };
    position();
    const scroll = (event: Event) => { if (!(event.target instanceof Node) || !popup.contains(event.target)) position(); };
    const observer = new ResizeObserver(position);
    observer.observe(anchor);
    observer.observe(popup);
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
      popup.hidePopover();
    };
  }, [anchorParent, anchorRef, expanded, fitContent, menu]);

  useLayoutEffect(() => {
    if (expanded && scrollResetKey !== undefined && menu.current) menu.current.scrollTop = 0;
  }, [expanded, menu, scrollResetKey]);

  return <div ref={menu} popover="manual" inert={!expanded} aria-hidden={!expanded || undefined}
    className="rds-select__menu" data-control-size={controlSize}
    onMouseDown={event => event.preventDefault()}>
    <div id={id} role="listbox" aria-multiselectable={multiple || undefined}
      aria-labelledby={labelledBy} aria-label={label} aria-busy={loading || undefined}>
      {options.map(option => {
        const active = option.value === activeValue && keyboardNavigation;
        const selected = values?.has(option.value) ?? active;
        const disabled = option.disabled || blocked;
        return <div key={option.value} role="presentation" data-active={active || undefined}
          onPointerMove={onPointerOption && (event => { if (event.pointerType === 'mouse') onPointerOption(option); })}>
          {multiple ? <Checkbox id={optionId(option.value)} role="option" tabIndex={-1} checked={selected} disabled={disabled}
            label={option.label} className="rds-select__option" onChange={() => onChoose(option)} /> :
            <button type="button" role="option" tabIndex={-1} id={optionId(option.value)} aria-selected={selected}
              disabled={disabled} aria-disabled={option.disabled || undefined} className="rds-select__option" onClick={() => onChoose(option)}>{option.label}</button>}
        </div>;
      })}
    </div>
    {!options.length ? <p className="rds-select__message" role="status">{message}</p> : null}
  </div>;
}
