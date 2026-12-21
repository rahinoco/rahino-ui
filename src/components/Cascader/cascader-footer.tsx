// Adapted from ReUI Radix Cascader under MIT. See LICENSE.txt.
import { submenuGap } from './surface';

import * as React from 'react';
import { useCascaderActions } from './cascader-context';
import { CascaderGroup, CascaderLabel } from './cascader-item';
import { getCascaderFooterStops, isCascaderRtl } from './cascader-lib';
import type { CascaderActionItem } from './cascader-types';
import { Popover as PopoverPrimitive } from '@base-ui/react';
import { useDirection } from '@base-ui/react/direction-provider';

import { HorizontalAnimatedChevron } from '../AnimatedChevron';

/**
 * The pinned footer, and the side-anchored flyout a footer row can open. These
 * are COMMANDS: nothing here joins the selection, the filter set or the
 * highlight. The flyout is a Base UI `Popover` rendered as a REACT CHILD of
 * `Combobox.Popup` with its OWN `Portal` and NO `container`: a nested portal
 * resolves to the parent portal node, so it is a DOM sibling of the combobox
 * popup (not clipped, not `aria-hidden`) but a React descendant, which is what
 * the outside-press and focus-out whitelists read. `Combobox` builds no
 * `FloatingTree`, so the flyout is not consulted first and one Escape would
 * dismiss both; hence `CascaderSubmenu` registering with the root to turn one
 * Escape into two. `Combobox.List` clicks its highlighted row on Enter, hence
 * the footer sitting outside `CascaderList`. And a `Positioner` throws without
 * its `Portal`, while `modal` stays `false` on the `Root` so the combobox
 * keeps its own dismissal behaviour.
 */

/**
 * Keys the option list acts on, swallowed at the footer boundary. Escape and
 * Tab are absent on purpose: Escape must reach the root, Tab must keep moving.
 */
const FOOTER_SWALLOWED_KEYS = new Set([
  'Enter',
  ' ',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

export type CascaderFooterProps = React.ComponentProps<'div'>;

/**
 * Actions pinned below the list, a SIBLING of `CascaderList`. Children win
 * over the root's `actions` prop; with neither it renders nothing.
 */
function CascaderFooter({ className, children, onKeyDown, ...props }: CascaderFooterProps) {
  const { actions, labels } = useCascaderActions();
  const hasChildren = React.Children.count(children) > 0;

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (!FOOTER_SWALLOWED_KEYS.has(event.key)) return;
      event.stopPropagation();

      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      const footer = event.currentTarget;
      const stops = getCascaderFooterStops(footer);
      const active = document.activeElement as HTMLElement | null;
      const index = active ? stops.indexOf(active) : -1;
      if (index === -1) return;
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? stops[index + 1] : stops[index - 1];
      if (next) {
        next.focus();
        return;
      }
      if (event.key === 'ArrowUp' && index > 0) return;
      footer
        .closest<HTMLElement>('[data-slot="cascader-panel"]')
        ?.querySelector<HTMLElement>('[data-slot="cascader-input"]')
        ?.focus();
    },
    [onKeyDown],
  );

  if (!hasChildren && actions.length === 0) return null;

  return (
    <div
      data-slot="cascader-footer"
      role="group"
      aria-label={labels.actionsLabel}
      onKeyDown={handleKeyDown}
      className={className}
      {...props}
    >
      {hasChildren ? children : <CascaderFooterActions actions={actions} />}
    </div>
  );
}

function CascaderFooterActions({ actions }: { actions: CascaderActionItem[] }) {
  return (
    <>
      {actions.map((action, i) =>
        action.items?.length ? (
          <CascaderSubmenu key={actionKey(action, i)}>
            <CascaderSubmenuTrigger icon={action.icon} disabled={action.disabled}>
              {action.label}
            </CascaderSubmenuTrigger>
            <CascaderSubmenuContent>
              <CascaderActionList items={action.items} />
            </CascaderSubmenuContent>
          </CascaderSubmenu>
        ) : (
          <CascaderAction
            key={actionKey(action, i)}
            icon={action.icon}
            disabled={action.disabled}
            onSelect={action.onSelect}
          >
            {action.label}
          </CascaderAction>
        ),
      )}
    </>
  );
}

function actionKey(action: CascaderActionItem, index: number): string {
  if (action.value != null) return action.value;
  if (typeof action.label === 'string') return action.label;
  return String(index);
}

/**
 * Consecutive entries sharing a `group`, as runs not buckets: two separated
 * runs with the same name stay two, so the author's order survives.
 */
function groupActionRuns(items: CascaderActionItem[]): { group?: string; items: CascaderActionItem[] }[] {
  const runs: { group?: string; items: CascaderActionItem[] }[] = [];
  for (const item of items) {
    const last = runs[runs.length - 1];
    if (last && last.group === item.group) last.items.push(item);
    else runs.push({ group: item.group, items: [item] });
  }
  return runs;
}

/**
 * Flyout body for a data-driven submenu. A named run becomes a real
 * `CascaderGroup`; unnamed runs stay unwrapped, as an unnamed group is noise.
 */
function CascaderActionList({ items }: { items: CascaderActionItem[] }) {
  const { close } = useCascaderSubmenu();
  const runs = React.useMemo(() => groupActionRuns(items), [items]);

  const renderAction = (item: CascaderActionItem, i: number) => (
    <CascaderAction
      key={actionKey(item, i)}
      icon={item.icon}
      disabled={item.disabled}
      onSelect={() => {
        item.onSelect?.();

        close();
      }}
    >
      {item.label}
    </CascaderAction>
  );

  return (
    <>
      {runs.map((run, runIndex) =>
        run.group ? (
          <CascaderGroup key={`${run.group}-${runIndex}`}>
            <CascaderLabel>{run.group}</CascaderLabel>
            {run.items.map(renderAction)}
          </CascaderGroup>
        ) : (
          <React.Fragment key={`run-${runIndex}`}>{run.items.map(renderAction)}</React.Fragment>
        ),
      )}
    </>
  );
}

export interface CascaderActionProps extends Omit<React.ComponentProps<'button'>, 'onSelect'> {
  icon?: React.ReactNode;
  /** Fires on press, after `onClick`, and not at all when disabled. */
  onSelect?: () => void;
}

function CascaderAction({
  className,
  icon,
  children,
  onSelect,
  onClick,
  onKeyDown,
  disabled,
  ...props
}: CascaderActionProps) {
  const inMenu = React.useContext(CascaderMenuContext);

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
      if (event.defaultPrevented) return;
      onSelect?.();
    },
    [disabled, onClick, onSelect],
  );

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) {
        if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
        return;
      }
      onKeyDown?.(event);
    },
    [disabled, onKeyDown],
  );

  return (
    <button
      type="button"
      data-slot="cascader-action"

      {...(disabled ? { 'aria-disabled': true, 'data-disabled': '' } : null)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}

      {...(inMenu ? { role: 'menuitem' as const, tabIndex: -1 } : null)}
      className={className}
      {...props}
    >
      {icon ? <span data-slot="cascader-action-icon">{icon}</span> : null}
      <span>{children}</span>
    </button>
  );
}

interface CascaderSubmenuContextValue {
  rowRef: React.RefObject<HTMLButtonElement | null>;
  open: boolean;
  setOpen: (open: boolean) => void;
  close: () => void;
  /** Names the flyout: a menu is labelled by the control that opens it. */
  triggerId: string;
  /**
   * Whether the pending open came from the KEYBOARD. Base UI's own `openType`
   * calls the opening arrow a POINTER open, because the trigger intercepts it
   * and calls `setOpen` (measured: focus landed on the popup, not the first
   * entry). A ref, so reading it in the focus phase cannot render.
   */
  keyboardRef: React.RefObject<boolean>;
}

/** Marks the subtree INSIDE a flyout. See `inMenu` in `CascaderAction`. */
const CascaderMenuContext = React.createContext(false);

/**
 * Every entry a menu's roving focus may land on, in DOM order, read from the
 * DOM because the entries are whatever the consumer composed. A disabled
 * `CascaderAction` is INCLUDED: it carries `aria-disabled`, not the native
 * attribute, so `:not([disabled])` excludes only a consumer's own natively
 * disabled `menuitem`, which cannot take focus.
 */
function menuItems(popup: HTMLElement | null): HTMLElement[] {
  if (!popup) return [];
  return Array.from(popup.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])'));
}

const CascaderSubmenuContext = React.createContext<CascaderSubmenuContextValue | undefined>(undefined);

/** The flyout's own state. `close()` is the one a custom entry usually wants. */
export function useCascaderSubmenu(): CascaderSubmenuContextValue {
  const context = React.useContext(CascaderSubmenuContext);
  if (!context) {
    throw new Error('useCascaderSubmenu must be used within a CascaderSubmenu');
  }
  return context;
}

export interface CascaderSubmenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

/**
 * A footer row plus the flyout it opens. Registers with the cascader root
 * while open, which turns one Escape into two. Cleared in an EFFECT, so the
 * flyout still reads as open during the event that closed it.
 */
function CascaderSubmenu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: CascaderSubmenuProps) {
  const { setFlyoutOpen } = useCascaderActions();
  const key = React.useId();
  const triggerId = React.useId();
  const rowRef = React.useRef<HTMLButtonElement | null>(null);
  const keyboardRef = React.useRef(false);
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp == null) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const close = React.useCallback(() => setOpen(false), [setOpen]);

  React.useEffect(() => {
    setFlyoutOpen(key, open);
    return () => setFlyoutOpen(key, false);
  }, [setFlyoutOpen, key, open]);

  const context = React.useMemo<CascaderSubmenuContextValue>(
    () => ({ rowRef, open, setOpen, close, triggerId, keyboardRef }),
    [open, setOpen, close, triggerId],
  );

  return (
    <CascaderSubmenuContext.Provider value={context}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen} modal={false}>
        {children}
      </PopoverPrimitive.Root>
    </CascaderSubmenuContext.Provider>
  );
}

export interface CascaderSubmenuTriggerProps extends Omit<React.ComponentProps<'button'>, 'onSelect'> {
  icon?: React.ReactNode;
}

/** Carries the handler-veto hook, derived so a Base UI bump cannot drift. */
type CascaderSubmenuTriggerClickEvent = Parameters<NonNullable<PopoverPrimitive.Trigger.Props['onClick']>>[0];

/**
 * The footer row that opens the flyout, and its anchor. `aria-haspopup="menu"`
 * rather than the `dialog` Base UI would announce: what opens is a list of
 * commands with roving focus. `disabled` is intercepted, not forwarded:
 * `Popover.Trigger` runs it through `useButton`, which writes the NATIVE
 * attribute for a native `<button>` and takes the row out of the panel's Tab
 * ring, the defect `CascaderAction` documents, and this component exposes no
 * `focusableWhenDisabled` to opt out. Published as `aria-disabled`, with the
 * arrow keys, Enter and Space, and the click closed by hand (`useClick`
 * ignores `defaultPrevented`).
 */
function CascaderSubmenuTrigger({
  className,
  icon,
  children,
  onKeyDown,
  onClick,
  disabled,
  ...props
}: CascaderSubmenuTriggerProps) {
  const { labels } = useCascaderActions();
  const { rowRef, open, setOpen, triggerId, keyboardRef } = useCascaderSubmenu();
  const direction = useDirection();

  const handleClick = React.useCallback(
    (event: CascaderSubmenuTriggerClickEvent) => {
      if (disabled) {
        event.preventDefault();
        event.preventBaseUIHandler();
        return;
      }
      onClick?.(event);
    },
    [disabled, onClick],
  );

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) {
        if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
        return;
      }

      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      const openKey = isCascaderRtl(event.currentTarget, direction) ? 'ArrowLeft' : 'ArrowRight';

      if (event.key === 'Enter' || event.key === ' ') {
        keyboardRef.current = true;
        return;
      }

      if (event.key !== openKey) return;

      event.preventDefault();
      keyboardRef.current = true;
      setOpen(true);
    },
    [disabled, onKeyDown, direction, setOpen, keyboardRef],
  );

  return (
    <PopoverPrimitive.Trigger
      ref={rowRef}
      id={triggerId}
      data-slot="cascader-submenu-trigger"
      aria-haspopup="menu"

      {...(disabled ? { 'aria-disabled': true, 'data-disabled': '' } : null)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={className}
      {...props}
    >
      {icon ? <span data-slot="cascader-action-icon">{icon}</span> : null}
      <span>{children}</span>

      <span className="rds-cascader-hidden">, {labels.submenuAffordance}</span>
      {!icon && <HorizontalAnimatedChevron expanded={open} size="sm" />}
    </PopoverPrimitive.Trigger>
  );
}

export interface CascaderSubmenuContentProps
  extends
    PopoverPrimitive.Popup.Props,
    Pick<PopoverPrimitive.Positioner.Props, 'side' | 'align' | 'sideOffset' | 'alignOffset'> {}

/** Carries Base UI's handler-veto hook, so a plain React event will not do. */
type CascaderSubmenuKeyEvent = Parameters<NonNullable<PopoverPrimitive.Popup.Props['onKeyDown']>>[0];

/**
 * The flyout itself. `Portal` with NO `container`: a nested portal resolves to
 * the parent portal node, the mechanism the file header describes.
 */
function CascaderSubmenuContent({
  className,
  children,
  onKeyDown,
  side = 'inline-end',
  align = 'end',
  sideOffset = submenuGap,
  alignOffset = 0,
  ...props
}: CascaderSubmenuContentProps) {
  const { rowRef, close, triggerId, keyboardRef } = useCascaderSubmenu();
  const { dir } = useCascaderActions();
  const direction = useDirection();
  const popupRef = React.useRef<HTMLDivElement | null>(null);
  const typeaheadRef = React.useRef({ buffer: '', at: 0 });

  /**
   * Keyboard opens land on the first entry; a pointer open falls through to
   * Base UI's default, the popup, so a click paints no focus ring. Not an
   * effect of our own: Base UI's focus manager runs on open and wins the race.
   */
  const initialFocus = React.useCallback(() => {
    const byKeyboard = keyboardRef.current;
    keyboardRef.current = false;
    if (!byKeyboard) return true;
    return menuItems(popupRef.current)[0] ?? true;
  }, [keyboardRef]);

  const closeAndReturn = React.useCallback(() => {
    close();
    rowRef.current?.focus();
  }, [close, rowRef]);

  const handleKeyDown = React.useCallback(
    (event: CascaderSubmenuKeyEvent) => {
      onKeyDown?.(event);

      event.stopPropagation();
      if (event.defaultPrevented) return;

      const popup = popupRef.current;
      const items = menuItems(popup);
      if (items.length === 0) return;

      const active = document.activeElement as HTMLElement | null;
      const index = active ? items.indexOf(active) : -1;
      const move = (next: number) => {
        event.preventDefault();
        items[(next + items.length) % items.length]?.focus();
      };

      const closeKey = isCascaderRtl(event.currentTarget, direction) ? 'ArrowRight' : 'ArrowLeft';

      switch (event.key) {
        case 'ArrowDown':
          return move(index + 1);
        case 'ArrowUp':
          return move(index === -1 ? items.length - 1 : index - 1);
        case 'Home':
          return move(0);
        case 'End':
          return move(items.length - 1);
        case closeKey:
          event.preventDefault();
          return closeAndReturn();
        case 'Tab':
          close();
          rowRef.current?.focus();
          return;
        default:
          break;
      }

      if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return;
      const now = event.timeStamp;
      const state = typeaheadRef.current;
      state.buffer = now - state.at > 500 ? event.key : state.buffer + event.key;
      state.at = now;
      const prefix = state.buffer.toLowerCase();
      const from = index === -1 ? 0 : index;

      const ordered = [
        ...items.slice(state.buffer.length > 1 ? from : from + 1),
        ...items.slice(0, state.buffer.length > 1 ? from : from + 1),
      ];
      const hit = ordered.find((item) => (item.textContent ?? '').trim().toLowerCase().startsWith(prefix));
      if (hit) {
        event.preventDefault();
        hit.focus();
      }
    },
    [onKeyDown, direction, close, closeAndReturn, rowRef],
  );

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        anchor={rowRef}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="rds-cascader-positioner"
      >
        <PopoverPrimitive.Popup
          ref={popupRef}
          initialFocus={initialFocus}
          data-slot="cascader-submenu-content"
          dir={dir}
          role="menu"
          aria-orientation="vertical"
          aria-labelledby={triggerId}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          data-menu-target=""
          className={['rds-scroll rds-scroll-sm', className].filter(Boolean).join(' ')}
          {...props}
        >
          <CascaderMenuContext.Provider value={true}>{children}</CascaderMenuContext.Provider>
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

/**
 * Whether the footer would render anything, for a wrapper (a separator, a grid
 * row) that has to make the same call `CascaderFooter` already makes.
 */
export function useCascaderHasActions(): boolean {
  const { actions } = useCascaderActions();
  return actions.length > 0;
}

export { CascaderAction, CascaderFooter, CascaderSubmenu, CascaderSubmenuContent, CascaderSubmenuTrigger };
