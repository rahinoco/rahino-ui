import { ChevronDown } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { ActionMenu } from '../ActionMenu';
import Button from '../Button';
import type { ButtonSize } from '../Button';
import { ResponsiveButtonGroup } from './ResponsiveButtonGroup';
import { positiveBreakpoint, type ButtonGroupLayout, type ButtonGroupRows } from './buttonGroupLayout';

export type { ButtonGroupLayout, ButtonGroupRows } from './buttonGroupLayout';

type GroupAttributes = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'role' | 'aria-label'> & {
  label: string;
  /** Stack full-width buttons below this available inline size in CSS pixels. */
  stackBelow?: number;
};

export interface ButtonGroupCommand {
  id: string;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  intent?: 'default' | 'destructive';
  onClick: () => void;
}

type OverflowProps = GroupAttributes & {
  pattern: 'overflow';
  commands: readonly ButtonGroupCommand[];
  moreLabel: string;
  children?: never;
};

type InlineProps = GroupAttributes & {
  pattern: 'actions' | 'wrap';
  children: ReactNode;
  commands?: never;
  moreLabel?: never;
};

export type ResponsiveButtonGroupProps = GroupAttributes & {
  pattern: 'responsive';
  children: ReactNode;
  fillBelow?: number;
  wide?: 'intrinsic' | 'fill';
  /** Number of controls in each row, in DOM order. A visible overflow trigger counts as a control. */
  rows?: ButtonGroupRows;
  align?: 'start' | 'center' | 'end';
  overflow?: { label: string; size?: ButtonSize; collapse?: number; children?: ReactNode };
  onLayoutChange?: (layout: ButtonGroupLayout) => void;
};

export type ButtonGroupProps = OverflowProps | InlineProps | ResponsiveButtonGroupProps;

export function ButtonGroup(props: ButtonGroupProps) {
  const breakpoint = positiveBreakpoint(props.stackBelow);
  if (props.pattern === 'responsive') return <ResponsiveButtonGroup {...props} stackBelow={breakpoint} />;
  return props.pattern === 'overflow'
    ? <OverflowGroup {...props} stackBelow={breakpoint} />
    : <InlineGroup {...props} stackBelow={breakpoint} />;
}

function InlineGroup({ pattern, label, stackBelow, className, children, ...attributes }: InlineProps) {
  const group = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(false);

  useLayoutEffect(() => {
    const node = group.current;
    if (!node || stackBelow === undefined) {
      setStacked(false);
      return;
    }

    const style = getComputedStyle(node);
    const inset = style.boxSizing === 'border-box'
      ? [style.paddingInlineStart, style.paddingInlineEnd, style.borderInlineStartWidth, style.borderInlineEndWidth]
        .reduce((total, side) => total + Number.parseFloat(side), 0)
      : 0;
    setStacked(Number.parseFloat(style.inlineSize) - inset < stackBelow);

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      setStacked(entry.contentBoxSize[0].inlineSize < stackBelow);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [stackBelow]);

  return (
    <div {...attributes} ref={group} role="group" aria-label={label}
      className={className ? `rds-button-group ${className}` : 'rds-button-group'} data-pattern={pattern}
      data-stack-breakpoint={stackBelow !== undefined ? '' : undefined}
      data-stacked={stackBelow !== undefined && stacked ? '' : undefined}>
      {pattern === 'actions' ? <div className="rds-button-group__actions">{children}</div> : children}
    </div>
  );
}

function OverflowGroup({ pattern, label, stackBelow, commands, moreLabel, className, ...attributes }: OverflowProps) {
  const group = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const measureRow = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const pendingFocus = useRef<{ commandId?: string; previous: Element } | null>(null);
  const [{ visibleCount, stacked }, setLayout] = useState({ visibleCount: 0, stacked: false });
  const hasOverflow = visibleCount < commands.length;

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    pendingFocus.current = null;
    if (!pending) return;

    const document = pending.previous.ownerDocument;
    if (document.activeElement !== document.body && document.activeElement !== pending.previous) return;
    const buttons = Array.from(row.current?.querySelectorAll<HTMLButtonElement>('button[data-command-id]:enabled') ?? []);
    const command = buttons.find((button) => button.dataset.commandId === pending.commandId);
    (command ?? more.current ?? buttons[0])?.focus({ preventScroll: true });
  }, [visibleCount]);

  useLayoutEffect(() => {
    const availableRow = row.current;
    const intrinsicRow = measureRow.current;
    if (!availableRow || !intrinsicRow) return;
    const controls = Array.from(intrinsicRow.children);

    const measure = () => {
      const available = Number.parseFloat(getComputedStyle(availableRow).inlineSize);
      const nextStacked = stackBelow !== undefined && available < stackBelow;
      let nextCount = commands.length;
      if (!nextStacked) {
        const gap = Number.parseFloat(getComputedStyle(intrinsicRow).columnGap) || 0;
        const widths = controls.map((control) => Number.parseFloat(getComputedStyle(control).inlineSize));
        const moreWidth = widths.pop() ?? 0;
        const allWidth = widths.reduce((total, width, index) => total + width + (index ? gap : 0), 0);

        if (allWidth > available) {
          nextCount = 0;
          let used = moreWidth;
          for (const width of widths) {
            used += width + gap;
            if (used > available) break;
            nextCount += 1;
          }
        }
      }
      if (nextCount === visibleCount && nextStacked === stacked) return;

      const active = availableRow.ownerDocument.activeElement;
      if (active && group.current?.contains(active)) {
        const menuId = more.current?.getAttribute('aria-controls');
        const menu = active.closest('[role="menu"]');
        const menuAction = menuId && menu?.id === menuId ? active.getAttribute('data-action-menu-item') : null;
        if (active === more.current && nextCount === commands.length) {
          const next = commands.slice(visibleCount).find((command) => !command.disabled)
            ?? commands.find((command) => !command.disabled);
          pendingFocus.current = { previous: active, commandId: next?.id };
        } else {
          const index = commands.findIndex((command) => command.id === (menuAction ?? active.getAttribute('data-command-id')));
          if (index >= 0 && (index < visibleCount) !== (index < nextCount)) {
            pendingFocus.current = { previous: active, commandId: index < nextCount ? commands[index].id : undefined };
          }
        }
      }

      setLayout({ visibleCount: nextCount, stacked: nextStacked });
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(availableRow);
    observer.observe(intrinsicRow);
    controls.forEach((control) => observer.observe(control));
    return () => observer.disconnect();
  }, [commands, moreLabel, stackBelow, stacked, visibleCount]);

  const commandButton = (command: ButtonGroupCommand, measuring = false) => (
    <Button key={command.id} data-command-id={measuring ? undefined : command.id} size="sm" appearance="ghost"
      iconStart={command.icon} intent={command.intent === 'destructive' ? 'danger' : 'neutral'}
      disabled={command.disabled} onClick={measuring ? undefined : command.onClick}>{command.label}</Button>
  );

  return (
    <div {...attributes} ref={group} role="group" aria-label={label}
      className={className ? `rds-button-group ${className}` : 'rds-button-group'} data-pattern={pattern}
      data-stack-breakpoint={stackBelow !== undefined ? '' : undefined} data-stacked={stacked ? '' : undefined}
    >
      <div className="rds-button-group__row" ref={row}>
        {commands.slice(0, visibleCount).map((command) => commandButton(command))}
        {hasOverflow && (
          <ActionMenu label={moreLabel} align="end"
            items={commands.slice(visibleCount).map(({ onClick, ...command }) => ({ ...command, onSelect: onClick }))}
            renderTrigger={(props) => <Button {...props} ref={more} className="rds-button-group__more"
              size="sm" iconEnd={<ChevronDown />}>{moreLabel}</Button>} />
        )}
      </div>
      {/* Measure the full row without exposing duplicate commands to focus or assistive technology. */}
      <div className="rds-button-group__measure" aria-hidden="true" inert>
        <div className="rds-button-group__row" ref={measureRow}>
          {commands.map((command) => commandButton(command, true))}
          <Button size="sm" iconEnd={<ChevronDown />}>{moreLabel}</Button>
        </div>
      </div>
    </div>
  );
}
