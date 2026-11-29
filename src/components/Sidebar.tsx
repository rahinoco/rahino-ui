import { clsx } from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent, type MouseEvent, type MouseEventHandler, type ReactNode,
} from 'react';

import { VerticalAnimatedChevron } from './AnimatedChevron';
import Button from './Button';
import IconButton from './IconButton';

export interface SidebarLink {
  id: string;
  label: string;
  href: string;
}

export type SidebarItem = { id: string; label: string; icon: ReactNode } & (
  | { href: string; children?: never }
  | { href?: never; children: readonly [SidebarLink, ...SidebarLink[]] }
);

export interface SidebarProps {
  label: string;
  items: readonly SidebarItem[];
  currentId?: string;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  collapseLabel: string;
  expandLabel: string;
  resizeLabel?: string;
  brand?: ReactNode;
  action?: {
    label: string;
    icon: ReactNode;
    onClick: () => void;
    loading?: boolean;
    loadingLabel?: string;
  };
  /** Intercept unmodified internal link activations when using a client router. */
  onNavigate?: MouseEventHandler<HTMLAnchorElement>;
  dir?: 'rtl' | 'ltr';
  className?: string;
}

type LabelCue = { label: string; top: number; edge: number; rtl: boolean };

const expandedWidth = { default: 280, min: 224, max: 400, step: 16 };

function useCompactLabels(collapsed: boolean) {
  const [cue, setCue] = useState<LabelCue | null>(null);
  const popover = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function show(target: HTMLElement, label: string) {
    if (!collapsed) return;
    clearTimeout(closeTimer.current);
    const rect = target.getBoundingClientRect();
    const rtl = getComputedStyle(target).direction === 'rtl';
    setCue({ label, top: rect.top + rect.height / 2,
      edge: rtl ? document.documentElement.clientWidth - rect.left : rect.right, rtl });
  }

  function hide() {
    clearTimeout(closeTimer.current);
    setCue(null);
  }

  function scheduleHide() {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setCue(null), 160);
  }

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    const element = popover.current;
    if (!element || !collapsed || !cue) return;
    element.showPopover?.();
    const dismiss = () => setCue(null);
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') dismiss(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', dismiss);
    window.addEventListener('scroll', dismiss, true);
    return () => {
      element.hidePopover?.();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('scroll', dismiss, true);
    };
  }, [collapsed, cue]);

  function forLabel(label: string) {
    if (!collapsed) return {};
    return {
      onFocus: (event: FocusEvent<HTMLElement>) => show(event.currentTarget, label),
      onBlur: hide,
      onMouseEnter: (event: MouseEvent<HTMLElement>) => show(event.currentTarget, label),
      onMouseLeave: scheduleHide,
    };
  }

  return {
    forLabel, hide,
    content: collapsed && cue && (
      <span ref={popover} popover="manual" aria-hidden="true" className="rds-sidebar__cue"
        style={{ insetBlockStart: cue.top, [cue.rtl ? 'right' : 'left']: cue.edge }}
        onMouseEnter={() => clearTimeout(closeTimer.current)} onMouseLeave={scheduleHide}>
        {cue.label}
      </span>
    ),
  };
}

export function Sidebar({
  label, items, currentId, collapsed, onCollapsedChange, collapseLabel, expandLabel,
  resizeLabel = 'تنظیم عرض ناوبری', brand, action, onNavigate, dir, className,
}: SidebarProps) {
  const navId = useId();
  const rail = useRef<HTMLElement>(null);
  const drag = useRef<{ pointer: number; x: number; width: number; direction: number } | null>(null);
  const [width, setWidth] = useState(expandedWidth.default);
  const currentGroup = items.find(item => item.children &&
    (item.id === currentId || item.children.some(child => child.id === currentId)));
  const [disclosure, setDisclosure] = useState<{ currentId?: string; groupId: string | null }>();
  const [previousCollapsed, setPreviousCollapsed] = useState(collapsed);
  const opening = previousCollapsed && !collapsed;
  if (previousCollapsed !== collapsed) setPreviousCollapsed(collapsed);
  if (disclosure && (disclosure.currentId !== currentId || (opening && disclosure.groupId === null))) {
    setDisclosure(undefined);
  }
  const openGroup = disclosure ? disclosure.groupId : currentGroup?.id;
  const compactLabels = useCompactLabels(collapsed);
  const toggleLabel = collapsed ? expandLabel : collapseLabel;

  function resize(nextWidth: number) {
    setWidth(Math.min(expandedWidth.max, Math.max(expandedWidth.min, Math.round(nextWidth))));
  }

  function inlineDirection(control: HTMLElement) {
    return getComputedStyle(control).direction === 'rtl' ? -1 : 1;
  }

  return (
    <aside ref={rail} className={clsx('rds-sidebar', className)} dir={dir} data-collapsed={collapsed}
      style={{ '--rds-sidebar-expanded-width': `${width}px` } as CSSProperties} onClickCapture={compactLabels.hide}>
      <div className="rds-sidebar__header">
        {brand != null && <div className="rds-sidebar__brand" inert={collapsed}>{brand}</div>}
        <IconButton appearance="ghost" className="rds-sidebar__toggle" aria-label={toggleLabel} aria-controls={navId}
          aria-expanded={!collapsed} mirror onClick={() => onCollapsedChange(!collapsed)}
          {...compactLabels.forLabel(toggleLabel)}>
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </IconButton>
      </div>
      <nav id={navId} className="rds-sidebar__nav" aria-label={label}>
        <ul className="rds-sidebar__list" role="list">
          {items.map(item => {
            const group = item.children;
            const expanded = Boolean(group && openGroup === item.id);
            const groupId = `${navId}-${item.id}`;
            const isCurrentSection = currentGroup?.id === item.id;
            const isCurrentLocation = isCurrentSection && (!expanded || item.id === currentId);
            const identifier = <span className="rds-sidebar__icon" aria-hidden="true">{item.icon}</span>;
            const itemLabel = <span className="rds-sidebar__label">{item.label}</span>;
            return (
              <li key={item.id}>
                {group ? (
                  <div className="rds-sidebar__group">
                    <button type="button" className="rds-sidebar__row rds-sidebar__disclosure"
                      aria-expanded={expanded} aria-controls={groupId}
                      data-selected={isCurrentSection || undefined}
                      aria-current={isCurrentLocation ? 'location' : undefined}
                      onClick={() => setDisclosure({ currentId, groupId: expanded ? null : item.id })}
                      {...compactLabels.forLabel(item.label)}>
                      {itemLabel}
                      <VerticalAnimatedChevron expanded={expanded} className="rds-sidebar__icon rds-sidebar__chevron" />
                    </button>
                    {identifier}
                  </div>
                ) : (
                  <a className="rds-sidebar__row" href={item.href} onClick={onNavigate}
                    aria-current={currentId === item.id ? 'page' : undefined}
                    data-selected={currentId === item.id || undefined}
                    {...compactLabels.forLabel(item.label)}>{identifier}{itemLabel}</a>
                )}
                {group && (
                  <div className="rds-sidebar__submenu" data-expanded={expanded} inert={!expanded}>
                    <ul id={groupId} className="rds-sidebar__list rds-sidebar__children" role="list">
                      {group.map(child => (
                        <li key={child.id}>
                          <a className="rds-sidebar__row rds-sidebar__child" href={child.href}
                            onClick={onNavigate} aria-current={currentId === child.id ? 'page' : undefined}
                            {...compactLabels.forLabel(child.label)}>
                            <span className="rds-sidebar__label">{child.label}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      {action && (
        <div className="rds-sidebar__footer">
          <Button appearance="ghost" className="rds-sidebar__action"
            iconStart={action.icon} loading={action.loading} loadingLabel={action.loadingLabel}
            onClick={action.onClick} {...compactLabels.forLabel(action.label)}>
            {action.label}
          </Button>
        </div>
      )}
      {!collapsed && (
        <div className="rds-sidebar__resize" role="separator" aria-orientation="vertical" tabIndex={0}
          aria-label={resizeLabel} aria-controls={navId}
          aria-valuemin={expandedWidth.min} aria-valuemax={expandedWidth.max} aria-valuenow={width}
          onPointerDown={event => {
            if (event.button !== 0 || !event.isPrimary || !rail.current) return;
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { pointer: event.pointerId, x: event.clientX,
              width: rail.current.getBoundingClientRect().width, direction: inlineDirection(event.currentTarget) };
          }}
          onPointerMove={event => {
            const start = drag.current;
            if (start?.pointer === event.pointerId) resize(start.width + (event.clientX - start.x) * start.direction);
          }}
          onLostPointerCapture={() => { drag.current = null; }}
          onKeyDown={event => {
            const direction = inlineDirection(event.currentTarget);
            if (event.key === 'ArrowLeft') resize(width - expandedWidth.step * direction);
            else if (event.key === 'ArrowRight') resize(width + expandedWidth.step * direction);
            else if (event.key === 'Home') resize(expandedWidth.min);
            else if (event.key === 'End') resize(expandedWidth.max);
            else return;
            event.preventDefault();
          }} />
      )}
      {compactLabels.content}
    </aside>
  );
}
