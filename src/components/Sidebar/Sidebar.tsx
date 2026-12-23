import { clsx } from 'clsx';
import {
  useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type MouseEvent, type MouseEventHandler, type ReactNode,
} from 'react';

import { HorizontalAnimatedChevron, VerticalAnimatedChevron } from '../AnimatedChevron';
import Button from '../Button';
import IconButton from '../IconButton';
import { TooltipPopup } from '../Tooltip';

export interface SidebarLink {
  id: string;
  label: string;
  href: string;
}

type SidebarChildren = readonly [SidebarLink, ...SidebarLink[]];

type SidebarRow = { id: string; label: string; icon: ReactNode };

/** A group label that toggles its child links. */
export type SidebarGroupParent = SidebarRow & {
  href?: never;
  children: SidebarChildren;
  submenuLabel?: never;
};

/** A link to a hub page with a separate submenu control in the expanded layout. */
export type SidebarHubParent = SidebarRow & {
  href: string;
  children: SidebarChildren;
  submenuLabel: string;
};

export type SidebarItem =
  | (SidebarRow & { href: string; children?: never; submenuLabel?: never })
  | SidebarGroupParent
  | SidebarHubParent;

export interface SidebarProps {
  label: string;
  items: readonly SidebarItem[];
  footerLinks?: readonly (SidebarLink & { icon: ReactNode })[];
  surface?: 'canvas' | 'transparent';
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

type LabelCue = { label: string; target: HTMLElement; open: boolean };

const expandedWidth = { default: 280, min: 224, max: 400, step: 16 };

function useCompactLabels(collapsed: boolean) {
  const [cue, setCue] = useState<LabelCue | null>(null);
  const popover = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function show(target: HTMLElement, label: string) {
    if (!collapsed) return;
    clearTimeout(closeTimer.current);
    setCue({ label, target, open: true });
  }

  function hide() {
    clearTimeout(closeTimer.current);
    setCue(current => current?.open ? { ...current, open: false } : current);
  }

  function scheduleHide() {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(hide, 160);
  }

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useLayoutEffect(() => {
    const element = popover.current;
    if (!element) return;
    if (!collapsed || !cue?.open) {
      if (element.matches(':popover-open')) element.hidePopover();
      if (!collapsed && cue?.open) hide();
      return;
    }
    const { target } = cue;
    const nav = target.closest('.rds-sidebar__nav');
    const position = () => {
      const rect = target.getBoundingClientRect();
      const navRect = nav?.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      if (center < 0 || center > window.innerHeight ||
        (navRect && (center < navRect.top || center > navRect.bottom))) return false;
      const rtl = getComputedStyle(target).direction === 'rtl';
      element.style.insetBlockStart = `${center}px`;
      element.style.insetInlineStart = `${rtl ? document.documentElement.clientWidth - rect.left : rect.right}px`;
      return true;
    };
    if (position()) element.showPopover?.();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') hide(); };
    const onScroll = () => {
      if (document.activeElement !== target || !position()) hide();
      else if (!element.matches(':popover-open')) element.showPopover?.();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', hide);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', hide);
      window.removeEventListener('scroll', onScroll, true);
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
    content: cue && (
      <TooltipPopup popupRef={popover} open={collapsed && cue.open} popover="manual" aria-hidden="true" className="rds-sidebar__cue"
        onMouseEnter={() => clearTimeout(closeTimer.current)} onMouseLeave={scheduleHide}>
        {cue.label}
      </TooltipPopup>
    ),
  };
}

export function Sidebar({
  label, items, footerLinks, surface = 'canvas', currentId, collapsed, onCollapsedChange, collapseLabel, expandLabel,
  resizeLabel = 'تنظیم عرض ناوبری', brand, action, onNavigate, dir, className,
}: SidebarProps) {
  const navId = useId();
  const rail = useRef<HTMLElement>(null);
  const drag = useRef<{ pointer: number; x: number; width: number; direction: number } | null>(null);
  const [width, setWidth] = useState(expandedWidth.default);
  const currentGroupId = items.find(item => item.children &&
    (item.id === currentId || item.children.some(child => child.id === currentId)))?.id;
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(() =>
    new Set(currentGroupId === undefined ? [] : [currentGroupId]));
  const [previous, setPrevious] = useState({ currentId, currentGroupId, collapsed });
  const destinationChanged = previous.currentId !== currentId || previous.currentGroupId !== currentGroupId;
  const expanding = previous.collapsed && !collapsed;
  if (destinationChanged || previous.collapsed !== collapsed) {
    setPrevious({ currentId, currentGroupId, collapsed });
    const restoreCurrent = expanding && !items.some(item => item.children && openGroups.has(item.id));
    if (currentGroupId !== undefined && !openGroups.has(currentGroupId) && (destinationChanged || restoreCurrent)) {
      setOpenGroups(new Set(openGroups).add(currentGroupId));
    }
  }
  const compactLabels = useCompactLabels(collapsed);
  const toggleLabel = collapsed ? expandLabel : collapseLabel;

  function toggleGroup(id: string) {
    setOpenGroups(previousGroups => {
      const nextGroups = new Set(previousGroups);
      if (!nextGroups.delete(id)) nextGroups.add(id);
      return nextGroups;
    });
  }

  function resize(nextWidth: number) {
    setWidth(Math.min(expandedWidth.max, Math.max(expandedWidth.min, Math.round(nextWidth))));
  }

  function inlineDirection(control: HTMLElement) {
    return getComputedStyle(control).direction === 'rtl' ? -1 : 1;
  }

  return (
    <aside ref={rail} className={clsx('rds-sidebar', className)} dir={dir} data-surface={surface} data-collapsed={collapsed}
      style={{ '--rds-sidebar-expanded-width': `${width}px` } as CSSProperties} onClickCapture={compactLabels.hide}>
      <div className="rds-sidebar__header">
        <IconButton appearance="ghost" size="sm" className="rds-sidebar__toggle" aria-label={toggleLabel} aria-controls={navId}
          aria-expanded={!collapsed} onClick={() => onCollapsedChange(!collapsed)}
          {...compactLabels.forLabel(toggleLabel)}>
          <HorizontalAnimatedChevron expanded={!collapsed} size="sm" />
        </IconButton>
        {brand != null && <div className="rds-sidebar__brand">{brand}</div>}
      </div>
      <nav id={navId} className="rds-sidebar__nav rds-scroll rds-scroll-sm" aria-label={label}>
        <ul className="rds-sidebar__list" role="list">
          {items.map(item => {
            const group = item.children;
            const expanded = Boolean(group && openGroups.has(item.id));
            const groupId = `${navId}-${item.id}`;
            const isCurrentSection = currentGroupId === item.id;
            const isCurrentPage = item.href !== undefined && item.id === currentId;
            const isCurrentLocation = isCurrentSection && !isCurrentPage && (!expanded || item.id === currentId);
            const identifier = <span className="rds-sidebar__icon" aria-hidden="true">{item.icon}</span>;
            const itemLabel = <span className="rds-sidebar__label">{item.label}</span>;
            const destination = item.href !== undefined && (
              <a className="rds-sidebar__row" href={item.href} onClick={event => {
                if (group && isCurrentPage && !event.defaultPrevented && event.button === 0 &&
                  !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
                  event.preventDefault();
                  toggleGroup(item.id);
                  return;
                }
                onNavigate?.(event);
              }}
                aria-current={isCurrentPage ? 'page' : undefined} data-selected={isCurrentPage || undefined}
                aria-expanded={group && isCurrentPage ? expanded : undefined}
                aria-controls={group && isCurrentPage ? groupId : undefined}
                {...compactLabels.forLabel(item.label)}>{identifier}{itemLabel}</a>
            );
            return (
              <li key={item.id}>
                {group ? (
                  <div className={clsx('rds-sidebar__group', item.href !== undefined && 'rds-sidebar__group--overview')}
                    data-current-section={(isCurrentSection && !isCurrentPage) || undefined}>
                    {item.href === undefined ? (
                      <>
                        <button type="button" className="rds-sidebar__row rds-sidebar__disclosure"
                          aria-expanded={expanded} aria-controls={groupId}
                          aria-current={isCurrentLocation ? 'location' : undefined}
                          onClick={() => toggleGroup(item.id)}
                          {...compactLabels.forLabel(item.label)}>
                          {itemLabel}
                          <VerticalAnimatedChevron expanded={expanded} className="rds-sidebar__icon rds-sidebar__chevron" />
                        </button>
                        {identifier}
                      </>
                    ) : (
                      <>
                        {destination}
                        <div className="rds-sidebar__submenu-toggle" inert={collapsed}>
                          <IconButton appearance="ghost" size="sm"
                            aria-label={item.submenuLabel} aria-expanded={expanded} aria-controls={groupId}
                            aria-current={!collapsed && isCurrentLocation ? 'location' : undefined}
                            onClick={() => toggleGroup(item.id)}>
                            <VerticalAnimatedChevron expanded={expanded} size="sm" />
                          </IconButton>
                        </div>
                      </>
                    )}
                  </div>
                ) : destination}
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
      {!!footerLinks?.length && (
        <ul className="rds-sidebar__fixed rds-sidebar__list" role="list">
          {footerLinks.map(link => (
            <li key={link.id}>
              <a className="rds-sidebar__row" href={link.href} onClick={onNavigate}
                aria-current={currentId === link.id ? 'page' : undefined}
                data-selected={currentId === link.id || undefined} {...compactLabels.forLabel(link.label)}>
                <span className="rds-sidebar__icon" aria-hidden="true">{link.icon}</span>
                <span className="rds-sidebar__label">{link.label}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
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
