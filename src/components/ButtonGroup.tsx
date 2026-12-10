import { ChevronDown } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';

import Button from './Button';

type GroupAttributes = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'role' | 'aria-label'> & {
  label: string;
};

export interface ButtonGroupCommand {
  id: string;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}

type OverflowProps = GroupAttributes & {
  pattern: 'overflow';
  commands: readonly ButtonGroupCommand[];
  moreLabel: string;
  children?: never;
};

export type ButtonGroupProps = OverflowProps | (GroupAttributes & {
  pattern: 'actions' | 'wrap';
  children: ReactNode;
  commands?: never;
  moreLabel?: never;
});

export function ButtonGroup(props: ButtonGroupProps) {
  if (props.pattern === 'overflow') return <OverflowGroup {...props} />;

  const { pattern, label, className, ...attributes } = props;
  return (
    <div {...attributes} role="group" aria-label={label}
      className={className ? `rds-button-group ${className}` : 'rds-button-group'} data-pattern={pattern} />
  );
}

function OverflowGroup({ pattern, label, commands, moreLabel, className, onKeyDown, ...attributes }: OverflowProps) {
  const panelId = useId();
  const group = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const measureRow = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const pendingFocus = useRef<{ commandId?: string; previous: Element } | null>(null);
  const [visibleCount, setVisibleCount] = useState(0);
  const [open, setOpen] = useState(false);
  const hasOverflow = visibleCount < commands.length;

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    pendingFocus.current = null;
    if (!pending) return;

    const document = pending.previous.ownerDocument;
    if (document.activeElement !== document.body && document.activeElement !== pending.previous) return;
    const command = Array.from(group.current?.querySelectorAll<HTMLButtonElement>('button[data-command-id]') ?? [])
      .find((button) => button.dataset.commandId === pending.commandId && !button.disabled);
    (command ?? more.current)?.focus();
  }, [visibleCount]);

  useLayoutEffect(() => {
    const availableRow = row.current;
    const intrinsicRow = measureRow.current;
    if (!availableRow || !intrinsicRow) return;
    const controls = Array.from(intrinsicRow.children);

    const measure = () => {
      const available = availableRow.getBoundingClientRect().width;
      const gap = Number.parseFloat(getComputedStyle(intrinsicRow).columnGap) || 0;
      const widths = controls.map((control) => control.getBoundingClientRect().width);
      const moreWidth = widths.pop() ?? 0;
      const allWidth = widths.reduce((total, width, index) => total + width + (index ? gap : 0), 0);

      let nextCount = widths.length;
      if (allWidth > available) {
        nextCount = 0;
        let used = moreWidth;
        for (const width of widths) {
          used += width + gap;
          if (used > available) break;
          nextCount += 1;
        }
      }
      if (nextCount === visibleCount) return;

      const active = availableRow.ownerDocument.activeElement;
      if (active && group.current?.contains(active)) {
        if (active === more.current && nextCount === commands.length) {
          const next = commands.slice(visibleCount).find((command) => !command.disabled)
            ?? commands.find((command) => !command.disabled);
          pendingFocus.current = { previous: active, commandId: next?.id };
        } else {
          const index = commands.findIndex((command) => command.id === active.getAttribute('data-command-id'));
          if (index >= 0 && (index < visibleCount) !== (index < nextCount)) {
            const staysReachable = index < nextCount || open;
            pendingFocus.current = { previous: active, commandId: staysReachable ? commands[index].id : undefined };
          }
        }
      }

      if (nextCount === commands.length) setOpen(false);
      setVisibleCount(nextCount);
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(availableRow);
    observer.observe(intrinsicRow);
    controls.forEach((control) => observer.observe(control));
    return () => observer.disconnect();
  }, [commands, moreLabel, open, visibleCount]);

  function closeOverflow() {
    more.current?.focus();
    setOpen(false);
  }

  return (
    <div {...attributes} ref={group} role="group" aria-label={label}
      className={className ? `rds-button-group ${className}` : 'rds-button-group'} data-pattern={pattern}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || !hasOverflow || !open || event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        closeOverflow();
      }}
    >
      <div className="rds-button-group__row" ref={row}>
        {commands.slice(0, visibleCount).map((command) => (
          <Button key={command.id} data-command-id={command.id} size="sm" appearance="ghost"
            disabled={command.disabled} onClick={command.onClick}>{command.label}</Button>
        ))}
        {hasOverflow && (
          <Button ref={more} className="rds-button-group__more" size="sm" iconEnd={<ChevronDown />}
            aria-controls={panelId} aria-expanded={open} onClick={() => setOpen(!open)}>{moreLabel}</Button>
        )}
      </div>
      {hasOverflow && (
        <div id={panelId} className="rds-button-group__overflow" hidden={!open}>
          {commands.slice(visibleCount).map((command) => (
            <Button key={command.id} data-command-id={command.id} size="sm" appearance="ghost"
              disabled={command.disabled} onClick={() => { closeOverflow(); command.onClick(); }}>{command.label}</Button>
          ))}
        </div>
      )}
      {/* Measure the full row without exposing duplicate commands to focus or assistive technology. */}
      <div className="rds-button-group__measure" aria-hidden="true" inert>
        <div className="rds-button-group__row" ref={measureRow}>
          {commands.map((command) => (
            <Button key={command.id} size="sm" appearance="ghost" disabled={command.disabled}>{command.label}</Button>
          ))}
          <Button size="sm" iconEnd={<ChevronDown />}>{moreLabel}</Button>
        </div>
      </div>
    </div>
  );
}
