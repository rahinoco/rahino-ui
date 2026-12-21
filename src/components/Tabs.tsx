/**
 * Tabs — Inventory segmented + ItemDossier underline benchmarks.
 */

import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import IconButton from './IconButton';
import { twMerge } from 'tailwind-merge';

import type { UiIcon } from '@/types/icon';

export interface TabItem {
  id: string;
  label: ReactNode;
  icon?: UiIcon;
  badge?: string | number;
  /** ID of the corresponding panel when rendered by the caller. */
  panelId?: string;
  disabled?: boolean;
}

type TabSize = 'sm' | 'md' | 'lg';
type TabVariant = 'segmented' | 'underline';

export interface TabsProps {
  tabs?: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  size?: TabSize;
  layoutId?: string;
  className?: string;
  variant?: TabVariant;
}

function tabNavigation(tabs: TabItem[], active: string, change: (id: string) => void) {
  const enabled = tabs.filter(tab => !tab.disabled);
  const stop = enabled.find(tab => tab.id === active) ?? enabled[0];
  return (tab: TabItem) => ({
    tabIndex: tab === stop ? 0 : -1,
    'aria-controls': tab.panelId,
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      if (event.altKey || event.ctrlKey || event.metaKey || !enabled.length) return;
      const index = enabled.indexOf(tab);
      const step = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
      let next: number;
      switch (event.key) {
        case 'Home': next = 0; break;
        case 'End': next = enabled.length - 1; break;
        case 'ArrowRight': next = index + step; break;
        case 'ArrowLeft': next = index - step; break;
        default: return;
      }
      event.preventDefault();
      const target = enabled[(next + enabled.length) % enabled.length];
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]')[tabs.indexOf(target)]?.focus();
      if (target.id !== active) change(target.id);
    },
  });
}

function TabStrip({ active, className, children }: { active: string; className: string; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [rtl, setRtl] = useState(false);
  const [edges, setEdges] = useState({ overflow: false, left: false, right: false });

  useLayoutEffect(() => {
    const strip = list.current!;
    const container = frame.current!;
    function measure() {
      const tabs = Array.from(strip.children);
      const width = tabs.reduce((total, tab) => total + tab.getBoundingClientRect().width, 0);
      const style = getComputedStyle(strip);
      setRtl(style.direction === 'rtl');
      const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const gaps = (parseFloat(style.columnGap) || 0) * Math.max(0, tabs.length - 1);
      const overflow = width + padding + gaps > container.clientWidth + 1;
      const bounds = strip.getBoundingClientRect();
      const left = tabs.some(tab => tab.getBoundingClientRect().left < bounds.left - 1);
      const right = tabs.some(tab => tab.getBoundingClientRect().right > bounds.right + 1);
      setEdges(prev => prev.overflow === overflow && prev.left === left && prev.right === right
        ? prev : { overflow, left, right });
    }
    function reveal() {
      const selected = strip.querySelector('[aria-selected="true"]');
      if (selected) {
        const rect = selected.getBoundingClientRect();
        const bounds = strip.getBoundingClientRect();
        const delta = Math.min(0, rect.left - bounds.left) || Math.max(0, rect.right - bounds.right);
        if (delta) strip.scrollBy({ left: delta, behavior: 'instant' });
      }
      measure();
    }
    const observer = new ResizeObserver(reveal);
    const directions = new MutationObserver(reveal);
    for (let parent: HTMLElement | null = strip; parent; parent = parent.parentElement) {
      directions.observe(parent, { attributes: true, attributeFilter: ['dir'] });
    }
    observer.observe(container);
    observer.observe(strip);
    for (const tab of strip.children) observer.observe(tab);
    strip.addEventListener('scroll', measure);
    reveal();
    return () => { directions.disconnect(); observer.disconnect(); strip.removeEventListener('scroll', measure); };
  }, [active, children, edges.overflow]);

  function arrow(left: boolean) {
    const Icon = left ? ChevronLeft : ChevronRight;
    return <IconButton size="sm" appearance="ghost" aria-label={left ? 'پیمایش به چپ' : 'پیمایش به راست'}
      disabled={left ? !edges.left : !edges.right}
      onClick={() => {
        const strip = list.current!;
        strip.scrollBy({ left: strip.clientWidth * (left ? -1 : 1) });
      }}><Icon /></IconButton>;
  }
  return <div ref={frame} className="flex min-w-0 max-w-full items-center">
    {edges.overflow && arrow(!rtl)}
    <div role="tablist" ref={list} className={clsx('min-w-0', className)}>{children}</div>
    {edges.overflow && arrow(rtl)}
  </div>;
}

/** Inventory warehouse tabs benchmark */
export default function Tabs({
  tabs = [],
  activeTab,
  onChange,
  size = 'md',
  layoutId = 'qipper-segmented-tabs',
  className,
  variant = 'segmented',
}: TabsProps) {
  if (variant === 'underline') {
    return (
      <UnderlineTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={onChange}
        layoutId={layoutId}
        className={className}
      />
    );
  }

  const sizes: Record<TabSize, string> = {
    sm: 'px-4 py-2 text-xs font-black',
    md: 'px-5 py-2.5 text-xs font-black',
    lg: 'px-6 py-2.5 text-sm font-bold',
  };

  const navigation = tabNavigation(tabs, activeTab, onChange);
  return (
    <TabStrip active={activeTab}
      className={twMerge(
        clsx(
          'inline-flex w-fit max-w-full items-center gap-0 overflow-x-auto rds-scroll rds-scroll-sm rounded-[14px] bg-bg-muted p-1 shadow-[inset_0_2px_4px_rgba(0,0,0,0.04)]',
          className
        )
      )}
    >
      {tabs.map((tab) => {
        const is_active = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            {...navigation(tab)}
            aria-selected={is_active}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            className={clsx(
              'relative z-10 flex items-center gap-2 whitespace-nowrap rounded-xl border-0 font-sans rds-focus transition-colors',
              sizes[size],
              is_active ? 'text-primary-700' : 'text-fg-muted hover:bg-bg-elevated/50 hover:text-fg'
            )}
          >
            {is_active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 z-0 rounded-[10px] bg-bg-surface shadow-light"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {Icon && <Icon size={14} strokeWidth={2.5} />}
              {tab.label}
              {tab.badge != null && (
                <span className="tabular-nums font-sans text-[10px] font-black text-slate-400">
                  {tab.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </TabStrip>
  );
}

export interface UnderlineTabsProps {
  tabs?: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  layoutId?: string;
  className?: string;
}

/** ItemDossier / Full History underline tabs */
export function UnderlineTabs({
  tabs = [],
  activeTab,
  onChange,
  layoutId = 'qipper-underline-tabs',
  className,
}: UnderlineTabsProps) {
  const navigation = tabNavigation(tabs, activeTab, onChange);
  return (
    <TabStrip active={activeTab}
      className={twMerge(
        clsx(
          'flex w-full gap-2 overflow-x-auto rds-scroll rds-scroll-sm border-b border-border bg-bg-surface px-6 pt-3',
          className
        )
      )}
    >
      {tabs.map((tab) => {
        const is_active = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            {...navigation(tab)}
            aria-selected={is_active}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            className={clsx(
              'relative flex items-center gap-2 px-5 py-3 text-sm font-bold transition-colors rds-focus shrink-0 border-0 bg-transparent font-sans',
              is_active ? 'text-primary-600' : 'text-slate-400 hover:text-slate-700'
            )}
          >
            {Icon && <Icon size={15} strokeWidth={2.5} />}
            {tab.label}
            {is_active && (
              <motion.span
                layoutId={layoutId}
                className="absolute bottom-0 left-2 right-2 h-[3px] bg-primary-600 rounded-t-full"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </TabStrip>
  );
}

export const SegmentedTabs = Tabs;
