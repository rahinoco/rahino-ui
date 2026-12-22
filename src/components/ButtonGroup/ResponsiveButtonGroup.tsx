import { Ellipsis } from 'lucide-react';
import { Children, Fragment, isValidElement, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { ActionMenu, type ActionMenuAction } from '../ActionMenu';
import type { ButtonProps } from '../Button';
import type { ResponsiveButtonGroupProps } from './ButtonGroup';
import IconButton from '../IconButton';
import { resolveButtonGroupLayout } from './buttonGroupLayout';

function controls(children: ReactNode, path = ''): { key: string; element: ReactNode }[] {
  return Children.toArray(children).flatMap((element, index) => {
    const key = `${path}${isValidElement(element) ? element.key : index}`;
    return isValidElement<{ children: ReactNode }>(element) && element.type === Fragment
      ? controls(element.props.children, `${key}/`) : [{ key: `button-${key}`, element }];
  });
}

function readAction(button: HTMLElement, index: number) {
  const namedBy = button.getAttribute('aria-labelledby')?.split(/\s+/)
    .map((id) => button.ownerDocument.getElementById(id)?.textContent?.trim()).filter(Boolean).join(' ');
  return {
    index,
    label: namedBy || button.getAttribute('aria-label') || button.textContent?.trim() || button.title,
    disabled: button.matches(':disabled, [aria-disabled="true"]'),
    intent: button.dataset.intent === 'danger' ? 'destructive' as const : undefined,
    iconOnly: button.dataset.iconOnly === 'true',
  };
}

type Layout = ReturnType<typeof resolveButtonGroupLayout> & { actions: ReturnType<typeof readAction>[] };

export function ResponsiveButtonGroup({
  pattern, label, children, rows, wide, align, fillBelow, stackBelow, overflow, onLayoutChange, className, ...attributes
}: ResponsiveButtonGroupProps) {
  const groupId = useId();
  const grid = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<{ previous: Element; index: number } | null>(null);
  const committedDisplaced = useRef<readonly number[]>([]);
  const previous = useRef('');
  const report = useRef(onLayoutChange);
  const [plan, setPlan] = useState<Layout>();
  const elements = controls(children);
  const extra = controls(overflow?.children);
  const hasMenuOnlyActions = extra.length > 0;
  const collapse = Math.max(0, Math.trunc(overflow?.collapse ?? 0)) || 0;
  const measureTrigger = collapse > 0 || hasMenuOnlyActions;
  const displaced = plan?.displaced;

  useLayoutEffect(() => {
    const node = grid.current;
    if (!node) return;

    function measure() {
      if (!node) return;
      const style = getComputedStyle(node);
      const available = Number.parseFloat(style.inlineSize);
      const gap = Number.parseFloat(style.columnGap) || 0;
      if (!(available > 0)) return;

      node.dataset.measuring = '';
      const items = Array.from(node.querySelectorAll<HTMLElement>(':scope > [data-button-group-item]'), (slot) => {
        const button = slot.firstElementChild ?? slot;
        return {
          index: Number(slot.dataset.buttonGroupItem),
          width: Number.parseFloat(getComputedStyle(button).inlineSize),
          fixed: button.getAttribute('data-icon-only') === 'true',
        };
      });
      delete node.dataset.measuring;

      const layout = resolveButtonGroupLayout({ available, gap, items, rows, wide, align, fillBelow, stackBelow, collapse, hasMenuOnlyActions });
      const actions = Array.from(node.querySelectorAll<HTMLElement>(':scope > [data-group-action]')).flatMap((slot) => {
        const index = Number(slot.dataset.groupAction);
        if (!slot.hasAttribute('data-menu-only') && !layout.displaced.includes(index)) return [];
        const button = slot.querySelector<HTMLElement>('button, a[href], a.rds-button');
        return button ? [readAction(button, index)] : [];
      });
      const next = { ...layout, actions };
      const signature = JSON.stringify(next);
      if (previous.current === signature) return;
      previous.current = signature;

      const active = node.ownerDocument.activeElement;
      if (active && node.contains(active)) {
        const slot = active.closest<HTMLElement>('[data-group-action]');
        const menuId = trigger.current?.getAttribute('aria-controls');
        const menu = active.closest('[role="menu"]');
        const action = menuId && menu?.id === menuId ? active.getAttribute('data-action-menu-item') : null;
        const index = action ? Number(action) : slot ? Number(slot.dataset.groupAction) : undefined;
        if (index !== undefined && committedDisplaced.current.includes(index) !== layout.displaced.includes(index)) {
          pendingFocus.current = { previous: active, index };
        } else if (active === trigger.current && actions.length === 0) {
          pendingFocus.current = { previous: active, index: committedDisplaced.current[0] ?? 0 };
        }
      }
      setPlan(next);
    }

    measure();
    const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    resize?.observe(node);
    node.querySelectorAll(':scope > [data-button-group-item] > .rds-button').forEach((button) => resize?.observe(button));
    const mutation = new MutationObserver(measure);
    mutation.observe(node, { subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ['data-size', 'data-loading', 'data-pressed', 'data-icon-only', 'data-intent', 'disabled', 'aria-disabled', 'aria-label', 'aria-labelledby', 'title'] });
    node.ownerDocument.fonts?.addEventListener('loadingdone', measure);
    return () => {
      resize?.disconnect();
      mutation.disconnect();
      node.ownerDocument.fonts?.removeEventListener('loadingdone', measure);
    };
  }, [align, children, collapse, fillBelow, hasMenuOnlyActions, overflow?.children, overflow?.size, rows, stackBelow, wide]);

  useLayoutEffect(() => {
    committedDisplaced.current = plan?.displaced ?? [];
    const pending = pendingFocus.current;
    pendingFocus.current = null;
    if (!pending) return;
    const document = pending.previous.ownerDocument;
    const current = document.activeElement;
    if (current !== pending.previous && current !== document.body && current !== trigger.current) return;
    const buttons = Array.from(grid.current?.querySelectorAll<HTMLElement>(
      ':scope > [data-group-action]:not([inert]) > :is(button:enabled, a[href]):not([aria-disabled="true"])',
    ) ?? []);
    const restored = buttons.find((button) => button.parentElement?.id === `${groupId}-${pending.index}`);
    (restored ?? trigger.current ?? buttons[0])?.focus({ preventScroll: true });
  }, [groupId, plan]);

  const info = plan?.info;
  useLayoutEffect(() => {
    report.current = onLayoutChange;
  }, [onLayoutChange]);
  useLayoutEffect(() => {
    if (info) report.current?.(info);
  }, [info]);

  const placements = new Map(plan?.placements.map((item) => [item.index, item]));
  const source = [...elements, ...extra];
  const triggerIndex = elements.length;
  const triggerPlacement = placements.get(triggerIndex);
  const menuItems: ActionMenuAction[] = (plan?.actions ?? []).map(({ index, iconOnly, ...action }) => {
    const element = source[index]?.element;
    const props = isValidElement<ButtonProps>(element) ? element.props : undefined;
    const icon = props?.iconStart || (iconOnly ? props?.children : undefined);
    return {
      ...action,
      ...(icon ? { icon } : props?.iconEnd ? { trailingIcon: props.iconEnd } : {}),
      id: String(index),
      onSelect: () => {
        const button = grid.current?.ownerDocument.getElementById(`${groupId}-${index}`)
          ?.querySelector<HTMLElement>('button, a[href]');
        if (button && !button.matches(':disabled, [aria-disabled="true"]')) button.click();
      },
    };
  });

  return (
    <div {...attributes} role="group" aria-label={label} data-pattern={pattern} data-layout={info?.phase}
      className={className ? `rds-button-group ${className}` : 'rds-button-group'}>
      <div className="rds-button-group__layout" ref={grid} data-positioned={plan ? '' : undefined}>
        {source.map(({ element, key }, index) => {
          const menuOnly = index >= elements.length;
          const item = menuOnly ? undefined : placements.get(index);
          const hidden = menuOnly || displaced?.includes(index);
          return (
            <div key={menuOnly ? `menu-${key}` : key} id={`${groupId}-${index}`} data-group-action={index}
              data-button-group-item={menuOnly ? undefined : index} data-menu-only={menuOnly ? '' : undefined}
              data-hidden={hidden ? '' : undefined} inert={hidden || undefined}
              style={item && { gridRow: item.row, inlineSize: item.width, marginInlineStart: item.offset }}>
              {element}
            </div>
          );
        })}
        {overflow && measureTrigger && (
          <div data-button-group-item={triggerIndex} data-hidden={menuItems.length ? undefined : ''} inert={!menuItems.length}
            onClick={(event) => {
              // Menu selection dispatches the original button's click through the group.
              if (event.target instanceof Element && event.target.closest('[role="menuitem"]')) event.stopPropagation();
            }}
            style={triggerPlacement && { gridRow: triggerPlacement.row, inlineSize: triggerPlacement.width,
              marginInlineStart: triggerPlacement.offset }}>
            {menuItems.length > 0 ? (
              <ActionMenu label={overflow.label} align="end" items={menuItems}
                renderTrigger={(props) => <IconButton {...props} ref={trigger} appearance="ghost" size={overflow.size}
                  aria-label={overflow.label}><Ellipsis /></IconButton>} />
            ) : <IconButton appearance="ghost" size={overflow.size} aria-label={overflow.label}><Ellipsis /></IconButton>}
          </div>
        )}
      </div>
    </div>
  );
}
