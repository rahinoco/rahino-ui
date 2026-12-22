import {
  useEffect, useId, useLayoutEffect, useRef, useState,
  type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

import { LAYER } from '../../foundations/metrics';
import { HorizontalAnimatedChevron, VerticalAnimatedChevron } from '../AnimatedChevron';
import { useButtonPressFeedback } from '../Button/buttonShared';
import { observeFloatingPosition } from '../FloatingPopover/floatingPopover';
import { TooltipPopup } from '../Tooltip';
import { positionActionMenu, type ActionMenuAlignment, type ActionMenuPlacement } from './actionMenuPosition';
import './ActionMenu.css';

interface MenuItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export type ActionMenuAction = MenuItem & {
  kind?: 'action';
  intent?: 'default' | 'destructive';
  shortcut?: string;
  /** Accessible shortcut metadata, for example "Control+S". Bind the shortcut in the host application. */
  keyShortcuts?: string;
  dismissOnSelect?: boolean;
  onSelect: () => void;
} & (
  | { iconOnly: true; icon: ReactNode; tooltip?: string; trailingIcon?: never }
  | { iconOnly?: false; icon?: ReactNode; tooltip?: never; trailingIcon?: never }
  | { iconOnly?: false; icon?: never; tooltip?: never; trailingIcon: ReactNode }
);

export interface ActionMenuSubmenu extends MenuItem {
  kind: 'submenu';
  items: readonly ActionMenuEntry[];
  orientation?: 'vertical' | 'horizontal';
}

export interface ActionMenuGroup {
  kind: 'group';
  id: string;
  label?: string;
  separator?: boolean;
  items: readonly (ActionMenuAction | ActionMenuSubmenu)[];
}

export type ActionMenuEntry = ActionMenuAction | ActionMenuSubmenu | ActionMenuGroup | {
  kind: 'separator';
  id: string;
};

export interface ActionMenuTriggerProps {
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls'?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  onContextMenu?: (event: MouseEvent<HTMLElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

export interface ActionMenuProps {
  label: string;
  items: readonly ActionMenuEntry[];
  /** Apply these props directly to a focusable trigger. Press triggers should use a button. */
  renderTrigger: (props: ActionMenuTriggerProps) => ReactElement;
  triggerMode?: 'press' | 'context' | 'both';
  placement?: ActionMenuPlacement;
  align?: ActionMenuAlignment;
  orientation?: 'vertical' | 'horizontal';
  /** CSS inline sizes. Viewport limits take precedence over both. */
  minWidth?: CSSProperties['minWidth'];
  maxWidth?: CSSProperties['maxWidth'];
  /** Use the foundation veil on a known, contrast-validated backdrop. */
  backdrop?: 'controlled' | 'unknown';
  dismissOnOutsideClick?: boolean;
  dismissOnEscape?: boolean;
  dismissOnSelect?: boolean;
  restoreFocusOnSelect?: boolean;
}

type Item = ActionMenuAction | ActionMenuSubmenu;
type Target = { anchor: HTMLElement; point?: { x: number; y: number }; initialFocus: 'first' | 'last' | 'none' };
type PanelSettings = Required<Pick<ActionMenuProps, 'dismissOnEscape' | 'dismissOnSelect' | 'backdrop'>>;

const isBlocked = (node: HTMLElement) => node.matches(':disabled, [aria-disabled="true"]');
const searchLabel = (label: string) => label.normalize('NFKC').replaceAll('ي', 'ی').replaceAll('ك', 'ک').toLocaleLowerCase().trim();

function focusItem(item: HTMLElement, scroller: HTMLElement) {
  item.focus({ preventScroll: true });
  const area = scroller.getBoundingClientRect();
  const row = item.getBoundingClientRect();
  scroller.scrollBy({
    top: row.top < area.top ? row.top - area.top : Math.max(0, row.bottom - area.bottom),
    left: row.left < area.left ? row.left - area.left : Math.max(0, row.right - area.right),
    behavior: 'instant',
  });
}

function MenuRow({ item, expanded, horizontal, onActivate, onHover, onCue }: {
  item: Item;
  expanded?: string;
  horizontal: boolean;
  onActivate: (item: Item, anchor: HTMLButtonElement, submenuId: string) => void;
  onHover: (item: Item, anchor: HTMLButtonElement, submenuId: string) => void;
  onCue: (anchor: HTMLButtonElement, label: string | null, source: 'pointer' | 'focus') => void;
}) {
  const submenuId = useId();
  const tipId = useId();
  const press = useButtonPressFeedback<HTMLButtonElement>(Boolean(item.disabled), {
    onBlur: event => onCue(event.currentTarget, null, 'focus'),
  });
  const submenu = item.kind === 'submenu';
  const iconOnly = !submenu && item.iconOnly;
  const tooltip = iconOnly ? item.tooltip ?? item.label : null;
  const SubmenuChevron = horizontal ? VerticalAnimatedChevron : HorizontalAnimatedChevron;
  const endIcon = submenu ? <SubmenuChevron expanded={false} size="sm" reduceMotion /> : item.trailingIcon;
  return (
    <button
      {...press}
      type="button"
      tabIndex={-1}
      role="menuitem"
      aria-label={item.label}
      aria-disabled={item.disabled || undefined}
      aria-haspopup={submenu ? 'menu' : undefined}
      aria-expanded={submenu ? expanded === submenuId : undefined}
      aria-controls={expanded === submenuId ? submenuId : undefined}
      aria-keyshortcuts={!submenu ? item.keyShortcuts : undefined}
      aria-describedby={tooltip && tooltip !== item.label ? tipId : undefined}
      className="rds-action-menu__item"
      data-action-menu-item={item.id}
      data-icon-only={iconOnly || undefined}
      data-intent={!submenu ? item.intent : undefined}
      onClick={event => {
        if (!item.disabled) onActivate(item, event.currentTarget, submenuId);
      }}
      onPointerEnter={event => {
        if (event.pointerType === 'touch' || event.buttons !== 0) return;
        onHover(item, event.currentTarget, submenuId);
        if (tooltip) onCue(event.currentTarget, tooltip, 'pointer');
      }}
      onPointerLeave={event => {
        if (!(event.relatedTarget instanceof Element) || !event.relatedTarget.closest('.rds-action-menu__tooltip')) {
          onCue(event.currentTarget, null, 'pointer');
        }
      }}
      onPointerCancel={event => {
        press.onPointerCancel(event);
        onCue(event.currentTarget, null, 'pointer');
      }}
      onFocus={event => {
        if (tooltip && event.currentTarget.matches(':focus-visible')) onCue(event.currentTarget, tooltip, 'focus');
      }}
    >
      {!submenu && item.icon && <span className="rds-action-menu__icon" aria-hidden="true">{item.icon}</span>}
      {!iconOnly && <span className="rds-action-menu__label">{item.label}</span>}
      {!submenu && item.shortcut && <kbd className="rds-action-menu__shortcut" dir="ltr" aria-hidden="true">{item.shortcut}</kbd>}
      {endIcon && <span className="rds-action-menu__icon" data-submenu={submenu || undefined} aria-hidden="true">{endIcon}</span>}
      {tooltip && tooltip !== item.label && <span id={tipId} hidden>{tooltip}</span>}
    </button>
  );
}

type Cue = { anchor: HTMLElement; label: string };

function MenuTooltip({ cue, open, onLeave }: { cue: Cue; open: boolean; onLeave: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const popup = ref.current;
    if (!popup || !open) return;
    popup.showPopover();
    const cleanup = observeFloatingPosition(cue.anchor, popup, () => {
      positionActionMenu(popup, null, cue.anchor.getBoundingClientRect(), 'block-start', 'center');
    });
    return () => {
      cleanup();
      popup.hidePopover();
    };
  }, [cue, open]);
  return (
    <TooltipPopup popupRef={ref} popover="manual" open={open} aria-hidden="true" className="rds-action-menu__tooltip"
      onPointerLeave={event => {
        if (!(event.relatedTarget instanceof Node) || !cue.anchor.contains(event.relatedTarget)) onLeave();
      }}>
      {cue.label}
    </TooltipPopup>
  );
}

interface PanelProps {
  id: string;
  label: string;
  items: readonly ActionMenuEntry[];
  open: boolean;
  target: Target;
  placement: ActionMenuPlacement;
  align: ActionMenuAlignment;
  orientation: 'vertical' | 'horizontal';
  minWidth?: ActionMenuProps['minWidth'];
  maxWidth?: ActionMenuProps['maxWidth'];
  settings: PanelSettings;
  onDismiss: (reason: 'escape' | 'select' | 'tab') => void;
  onBack?: () => void;
  parentPanel?: HTMLDivElement | null;
}

function MenuPanel({
  id, label, items, open, target, placement, align, orientation, minWidth, maxWidth, settings, onDismiss, onBack, parentPanel,
}: PanelProps) {
  const { anchor, point } = target;
  const popupRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [branch, setBranch] = useState<{ id: string; itemId: string; target: Target; open: boolean }>();
  const [pointerCue, setPointerCue] = useState<Cue>();
  const [focusCue, setFocusCue] = useState<Cue>();
  const lastCue = useRef<Cue>(undefined);
  const cue = pointerCue ?? focusCue;
  const branchItem = branch && items.flatMap<ActionMenuEntry>(item => item.kind === 'group' ? item.items : [item])
    .find((item): item is ActionMenuSubmenu => item.kind === 'submenu' && item.id === branch?.itemId);
  const branchOpen = Boolean(open && branch?.open && branchItem && !branchItem.disabled);

  function rows() {
    return Array.from(scrollerRef.current?.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]') ?? []);
  }

  useLayoutEffect(() => {
    const popup = popupRef.current;
    if (!popup || !open) return;
    popup.showPopover();
    return () => popup.hidePopover();
  }, [open]);

  useLayoutEffect(() => {
    const popup = popupRef.current;
    const scroller = scrollerRef.current;
    if (!popup || !scroller || !open) return;
    return observeFloatingPosition(anchor, popup, () => {
      const rect = point ? new DOMRect(point.x, point.y) : anchor.getBoundingClientRect();
      positionActionMenu(popup, scroller, rect, placement, align, parentPanel?.getBoundingClientRect());
    }, parentPanel);
  }, [align, anchor, open, parentPanel, placement, point]);

  useLayoutEffect(() => {
    if (!open) {
      setBranch(current => current?.open ? { ...current, open: false } : current);
      setPointerCue(undefined);
      setFocusCue(undefined);
      return;
    }
    if (target.initialFocus === 'none') return;
    const buttons = rows();
    const initial = target.initialFocus === 'last' ? buttons.at(-1) : buttons[0];
    if (initial && scrollerRef.current) focusItem(initial, scrollerRef.current);
    else scrollerRef.current?.focus({ preventScroll: true });
  }, [open, target]);

  useLayoutEffect(() => {
    if (cue) lastCue.current = cue;
  }, [cue]);

  function back() {
    branch?.target.anchor.focus({ preventScroll: true });
    setBranch(current => current && { ...current, open: false });
  }

  function hover(item: Item, anchor: HTMLButtonElement, submenuId: string) {
    if (branchOpen && branch?.id === submenuId) return;
    // Keep keyboard focus in this menu if the pointer replaces the focused submenu.
    const focused = document.activeElement;
    if (branchOpen && popupRef.current?.contains(focused) && !scrollerRef.current?.contains(focused)) {
      branch?.target.anchor.focus({ preventScroll: true });
    }
    if (item.kind === 'submenu' && !item.disabled) {
      setBranch({ id: submenuId, itemId: item.id, target: { anchor, initialFocus: 'none' }, open: true });
    } else if (branchOpen) {
      setBranch(current => current && { ...current, open: false });
    }
  }

  function activate(item: Item, anchor: HTMLButtonElement, submenuId: string) {
    if (item.kind === 'submenu') {
      if (branch?.id === submenuId && branchOpen && branch.target.initialFocus !== 'none') {
        back();
      } else {
        setBranch({ id: submenuId, itemId: item.id, target: { anchor, initialFocus: 'first' }, open: true });
      }
      return;
    }
    if (item.dismissOnSelect ?? settings.dismissOnSelect) onDismiss('select');
    else if (branchOpen) setBranch(current => current && { ...current, open: false });
    item.onSelect();
  }

  function showCue(anchor: HTMLButtonElement, text: string | null, source: 'pointer' | 'focus') {
    const setCue = source === 'pointer' ? setPointerCue : setFocusCue;
    setCue(current => text ? { anchor, label: text } : current?.anchor === anchor ? undefined : current);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const scroller = event.currentTarget;
    const buttons = rows();
    const active = buttons.indexOf(event.target as HTMLButtonElement);
    const rtl = getComputedStyle(scroller).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    const horizontal = orientation === 'horizontal';
    const current = buttons[active];
    let next: HTMLButtonElement | undefined;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (settings.dismissOnEscape) {
        if (branchOpen) back();
        else if (onBack) onBack();
        else onDismiss('escape');
      } else {
        setPointerCue(undefined);
        setFocusCue(undefined);
      }
      return;
    }
    if (event.key === 'Tab') {
      // Move the starting point for the browser's native Tab or Shift+Tab navigation.
      onDismiss('tab');
      return;
    }
    if ((event.key === (horizontal ? 'ArrowDown' : forward)) && current?.getAttribute('aria-haspopup') === 'menu') {
      event.preventDefault();
      if (current.getAttribute('aria-expanded') === 'true') {
        const child = popupRef.current?.querySelector<HTMLElement>(':scope > .rds-action-menu:popover-open [role="menuitem"]');
        child?.focus({ preventScroll: true });
      } else current.click();
      return;
    }
    if (onBack && event.key === (horizontal ? 'ArrowUp' : backward)) {
      event.preventDefault();
      onBack();
      return;
    }
    if (event.key === 'Home') next = buttons[0];
    else if (event.key === 'End') next = buttons.at(-1);
    else if (event.key === (horizontal ? forward : 'ArrowDown')) next = buttons[(active + 1) % buttons.length];
    else if (event.key === (horizontal ? backward : 'ArrowUp')) next = buttons[(Math.max(0, active) + buttons.length - 1) % buttons.length];
    else if (event.key.length === 1 && event.key !== ' ' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const ordered = [...buttons.slice(active + 1), ...buttons.slice(0, active + 1)];
      const key = searchLabel(event.key);
      if (key) next = ordered.find(button => searchLabel(button.getAttribute('aria-label') ?? '').startsWith(key));
    }
    if (next) {
      event.preventDefault();
      if (branchOpen && next !== branch?.target.anchor) setBranch(current => current && { ...current, open: false });
      focusItem(next, scroller);
    }
  }

  const row = (item: Item) => (
    <MenuRow key={item.id} item={item} expanded={branchOpen ? branch?.id : undefined} horizontal={orientation === 'horizontal'}
      onActivate={activate} onHover={hover} onCue={showCue} />
  );
  const shownCue = cue ?? lastCue.current;
  const style = {
    zIndex: LAYER.floating,
    '--rds-action-menu-min-width': typeof minWidth === 'number' ? `${minWidth}px` : minWidth,
    '--rds-action-menu-max-width': typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth,
  } as CSSProperties;

  return (
    <div ref={popupRef} popover="manual" inert={!open} className="rds-action-menu" data-backdrop={settings.backdrop} style={style}>
      <div
        ref={scrollerRef}
        id={id}
        role="menu"
        aria-label={label}
        aria-orientation={orientation}
        tabIndex={-1}
        className="rds-action-menu__list rds-scroll rds-scroll-sm"
        onKeyDown={onKeyDown}
        onScroll={() => setPointerCue(undefined)}
      >
        {items.map((item, index) => {
          if (item.kind === 'separator') {
            return <div key={item.id} role="separator" aria-orientation={orientation === 'vertical' ? 'horizontal' : 'vertical'} className="rds-action-menu__separator" />;
          }
          if (item.kind === 'group') {
            const labelId = `${id}-group-${index}`;
            return (
              <div key={item.id} role="group" aria-labelledby={item.label ? labelId : undefined}
                className="rds-action-menu__group" data-separator={(item.separator && index > 0) || undefined}>
                {item.label && <div id={labelId} className="rds-action-menu__heading">{item.label}</div>}
                <div className="rds-action-menu__group-items" role="presentation">{item.items.map(row)}</div>
              </div>
            );
          }
          return row(item);
        })}
      </div>
      {branch && branchItem && <MenuPanel key={branch.id} id={branch.id} label={branchItem.label} items={branchItem.items}
        open={branchOpen} target={branch.target} placement={orientation === 'horizontal' ? 'block-end' : 'inline-end'}
        align="start" orientation={branchItem.orientation ?? 'vertical'} settings={settings} onDismiss={onDismiss} onBack={back}
        parentPanel={popupRef.current} />}
      {shownCue && <MenuTooltip cue={shownCue} open={Boolean(open && cue && !branchOpen)} onLeave={() => setPointerCue(undefined)} />}
    </div>
  );
}

export function ActionMenu({
  label, items, renderTrigger, triggerMode = 'press', placement = 'block-end', align = 'start',
  orientation = 'vertical', minWidth, maxWidth, backdrop = 'unknown', dismissOnOutsideClick = true,
  dismissOnEscape = true, dismissOnSelect = true, restoreFocusOnSelect = true,
}: ActionMenuProps) {
  const id = useId();
  const [portal, setPortal] = useState<HTMLSpanElement | null>(null);
  const [target, setTarget] = useState<Target>();
  const [open, setOpen] = useState(false);
  const press = triggerMode !== 'context';
  const context = triggerMode !== 'press';

  function show(next: Target) {
    if (isBlocked(next.anchor)) return;
    setTarget(next);
    setOpen(true);
  }

  function dismiss(reason: 'escape' | 'select' | 'tab') {
    if (reason !== 'select' || restoreFocusOnSelect) target?.anchor.focus({ preventScroll: true });
    setOpen(false);
  }

  useEffect(() => {
    if (!open || !target || !portal) return;
    const outside = (event: PointerEvent) => {
      const path = event.composedPath();
      if (dismissOnOutsideClick && !path.includes(portal) && !path.includes(target.anchor)) setOpen(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (dismissOnEscape && event.key === 'Escape' && !event.defaultPrevented && !event.composedPath().includes(portal)) {
        if (event.composedPath().includes(target.anchor)) event.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', escape);
    };
  }, [dismissOnEscape, dismissOnOutsideClick, open, portal, target]);

  return (
    <>
      {renderTrigger({
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': open ? id : undefined,
        onClick: press ? event => {
          if (event.defaultPrevented || isBlocked(event.currentTarget)) return;
          if (open) setOpen(false);
          else show({ anchor: event.currentTarget, initialFocus: 'first' });
        } : undefined,
        onContextMenu: context ? event => {
          if (event.defaultPrevented || isBlocked(event.currentTarget)) return;
          event.preventDefault();
          show({ anchor: event.currentTarget, point: { x: event.clientX, y: event.clientY }, initialFocus: 'first' });
        } : undefined,
        onKeyDown: event => {
          if (event.defaultPrevented || isBlocked(event.currentTarget)) return;
          const contextKey = context && (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'));
          const arrow = press && (event.key === 'ArrowDown' || event.key === 'ArrowUp');
          if (!contextKey && !arrow) return;
          event.preventDefault();
          show({ anchor: event.currentTarget, initialFocus: event.key === 'ArrowUp' ? 'last' : 'first' });
        },
      })}
      <span className="rds-action-menu__portal" ref={setPortal} />
      {portal && target && createPortal(
        <MenuPanel id={id} label={label} items={items} open={open} target={target} placement={placement} align={align}
          orientation={orientation} minWidth={minWidth} maxWidth={maxWidth}
          settings={{ backdrop, dismissOnEscape, dismissOnSelect }} onDismiss={dismiss} />,
        portal,
      )}
    </>
  );
}
