import { useId, useLayoutEffect, useRef, useState, type ElementType, type KeyboardEvent, type ReactNode } from 'react';

import Badge, { type BadgeProps } from '../Badge';

export interface SegmentedControlOption {
  value: string;
  label: string;
  icon?: ElementType;
  /** Hide the visual label while keeping it available to assistive technology. Requires an icon. */
  iconOnly?: boolean;
  /** Inline, non-interactive badge content. The default appearance follows selection. */
  badge?: BadgeProps & { icon?: never; placement?: never };
  /** Content of the associated panel when the control is in tabs mode. */
  panel?: ReactNode;
  /** Supply a mounted external panel instead of rendering an internal one. */
  panelId?: string;
  tabId?: string;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  /** Visible group label. Supply aria-label when the surrounding context supplies the visible label. */
  label?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  options: SegmentedControlOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  appearance?: 'contained' | 'ghost';
  orientation?: 'horizontal' | 'vertical';
  mode?: 'selector' | 'tabs';
  /** Color treatment of the selected option, independent of the track appearance. */
  tone?: 'neutral' | 'brand' | 'inverse';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  /** Use manual activation when changing the view or tab may take time. */
  keyboardActivation?: 'automatic' | 'manual';
  dir?: 'rtl' | 'ltr';
  textScript?: 'fa' | 'latin';
  id?: string;
  className?: string;
}

function SegmentContent({ option, badgeAppearance, brandBadge, decorative }: {
  option: SegmentedControlOption;
  badgeAppearance: BadgeProps['appearance'];
  brandBadge?: boolean;
  decorative?: boolean;
}) {
  const { icon: Icon, iconOnly, label, badge } = option;
  return <span className="rds-segmented__content">
    {Icon && <Icon aria-hidden="true" focusable="false" />}
    <span className={Icon && iconOnly ? 'sr-only' : undefined}>{label}</span>
    {badge && <Badge {...badge} id={decorative ? undefined : badge.id} size={badge.size ?? 'xs'}
      color={badge.color ?? (brandBadge && !badge.variant ? 'primary' : undefined)}
      appearance={badge.appearance ?? badgeAppearance} />}
  </span>;
}

/** Review candidate for local views, mutually exclusive filters and tabbed content. */
export function SegmentedControl({
  label, 'aria-label': ariaLabel, 'aria-describedby': describedBy, options,
  value, defaultValue, onChange, appearance = 'contained', mode = 'selector', orientation, tone = orientation === 'vertical' && mode === 'tabs' ? 'brand' : 'neutral', size = 'md', fullWidth = false,
  disabled = false, keyboardActivation = 'automatic', dir, textScript, id, className,
}: SegmentedControlProps) {
  const generatedId = useId();
  const labelId = `${id ?? generatedId}-label`;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const requested = value ?? internalValue;
  // A removed/invalid value falls back visually; no change callback runs during rendering.
  const selected = options.find(option => option.value === requested)
    ?? options.find(option => !option.disabled) ?? options[0];
  const [focusedValue, setFocusedValue] = useState<string>();
  const enabled = options.filter(option => !disabled && !option.disabled);
  const tabValue = enabled.find(option => option.value === focusedValue)?.value
    ?? enabled.find(option => option.value === selected?.value)?.value ?? enabled[0]?.value;
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [geometry, setGeometry] = useState<{
    insetInlineStart: number; top: number; width: number; height: number; trackWidth: number; trackHeight: number;
  }>();
  const [animate, setAnimate] = useState(false);
  const isTabs = mode === 'tabs';
  const vertical = isTabs && orientation === 'vertical';
  if (vertical) appearance = 'ghost';
  const inverse = tone === 'inverse';
  const brandBadge = appearance === 'ghost' && tone === 'brand';
  const tabPrefix = `${generatedId}-tab`;
  const panelPrefix = `${generatedId}-panel`;

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !selected) { setGeometry(undefined); return; }
    const measure = () => {
      const button = buttons.current.get(selected.value);
      if (!button) return;
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = button;
      const rtl = getComputedStyle(track).direction === 'rtl';
      const { clientWidth: trackWidth, clientHeight: trackHeight } = track;
      const insetInlineStart = rtl ? trackWidth - offsetLeft - offsetWidth : offsetLeft;
      const next = { insetInlineStart, top: offsetTop, width: offsetWidth, height: offsetHeight, trackWidth, trackHeight };
      setGeometry(previous => previous && Object.keys(next).every(key => previous[key as keyof typeof next] === next[key as keyof typeof next]) ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    for (const button of buttons.current.values()) observer.observe(button);
    return () => observer.disconnect();
  }, [selected?.value, options, size, fullWidth, dir, textScript, vertical]);

  useLayoutEffect(() => {
    if (!geometry) return;
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, [Boolean(geometry)]);

  const revealOption = (value: string, behavior: ScrollBehavior = 'instant') => {
    const viewport = viewportRef.current;
    const button = buttons.current.get(value);
    if (!viewport || !button || viewport.scrollWidth <= viewport.clientWidth) return;

    const bounds = viewport.getBoundingClientRect();
    const item = button.getBoundingClientRect();
    const style = getComputedStyle(viewport);
    const leftPadding = parseFloat(style.scrollPaddingLeft) || 0;
    const rightPadding = parseFloat(style.scrollPaddingRight) || 0;
    const fitsWithPadding = item.width <= bounds.width - leftPadding - rightPadding;
    const left = item.left - bounds.left - (fitsWithPadding ? leftPadding : 0);
    const right = item.right - bounds.right + (fitsWithPadding ? rightPadding : 0);
    // Clamp to the nearest position that fits the item, or shows as much as possible if it is wider than the viewport.
    const offset = Math.min(Math.max(0, Math.min(left, right)), Math.max(left, right));
    // A new selection can interrupt a reveal already in progress.
    viewport.scrollTo({ left: viewport.scrollLeft + offset, behavior: offset ? behavior : 'instant' });
  };

  const select = (next: string, behavior?: ScrollBehavior) => {
    if (disabled || !enabled.some(option => option.value === next)) return;
    revealOption(next, behavior);
    if (next === selected?.value) return;
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: string) => {
    if (event.altKey || event.ctrlKey || event.metaKey || enabled.length === 0) return;
    const rtl = getComputedStyle(trackRef.current!).direction === 'rtl';
    const index = enabled.findIndex(option => option.value === current);
    let next: SegmentedControlOption | undefined;
    if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled[enabled.length - 1];
    else if (vertical && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      next = enabled[(index + (event.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length];
    } else if (!vertical && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      const delta = (event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1);
      next = enabled[(index + delta + enabled.length) % enabled.length];
    }
    if (!next) return;
    event.preventDefault();
    setFocusedValue(next.value);
    const button = buttons.current.get(next.value);
    button?.focus({ preventScroll: !vertical });
    if (keyboardActivation === 'automatic') select(next.value);
    else revealOption(next.value);
  };

  if (!options.length) return null;
  const { trackWidth, trackHeight, ...plate } = geometry ?? {};
  return <div className={['rds-segmented', className].filter(Boolean).join(' ')} id={id} dir={dir}
    data-rds-script={textScript} data-appearance-variant={appearance} data-mode={mode} data-vertical={vertical || undefined} data-tone={tone}
    data-size={size} data-full-width={fullWidth || undefined} data-disabled={disabled || undefined}>
    {label && <span className="rds-segmented__label" id={labelId}>{label}</span>}
    <div className="rds-segmented__viewport rds-scroll rds-scroll-sm" ref={viewportRef}>
      <div className="rds-segmented__track" ref={trackRef} aria-orientation={vertical ? 'vertical' : undefined} role={isTabs ? 'tablist' : 'group'} aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel} aria-describedby={describedBy} aria-disabled={disabled || undefined}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusedValue(undefined); }}>
        {geometry && <span aria-hidden="true" inert className="rds-segmented__plate" data-animate={animate || undefined}
          data-disabled={disabled || selected?.disabled || undefined}
          style={plate}>
          {inverse && <span className="rds-segmented__inverse-content" style={{
            insetInlineStart: -geometry.insetInlineStart, top: -geometry.top, width: trackWidth, height: trackHeight,
          }}>
            {options.map(option => <span key={option.value} className="rds-segmented__item"
              data-selected={option.value === selected?.value || undefined} data-disabled={disabled || option.disabled || undefined}>
              <SegmentContent option={option} badgeAppearance="subtle" decorative />
            </span>)}
          </span>}
        </span>}
        {options.map((option, index) => {
          const isSelected = selected?.value === option.value;
          const isDisabled = disabled || option.disabled;
          return <button key={option.value} ref={node => { if (node) buttons.current.set(option.value, node); else buttons.current.delete(option.value); }}
            id={isTabs ? option.tabId ?? `${tabPrefix}-${index}` : undefined} type="button" className="rds-segmented__item"
            role={isTabs ? 'tab' : undefined} aria-controls={isTabs ? option.panelId ?? `${panelPrefix}-${index}` : undefined}
            aria-selected={isTabs ? isSelected : undefined} aria-pressed={isTabs ? undefined : isSelected}
            data-selected={isSelected || undefined} disabled={isDisabled} tabIndex={tabValue === option.value ? 0 : -1}
            onFocus={() => setFocusedValue(option.value)} onKeyDown={event => onKeyDown(event, option.value)}
            onClick={event => {
              const animateScroll = event.detail > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              select(option.value, animateScroll ? 'smooth' : 'instant');
            }}>
            <SegmentContent option={option} brandBadge={brandBadge}
              badgeAppearance={!isDisabled && (inverse || isSelected) ? 'solid' : 'subtle'} />
          </button>;
        })}
      </div>
    </div>
    {isTabs && options.map((option, index) => option.panelId ? null : <div key={option.value} id={`${panelPrefix}-${index}`} className="rds-segmented__panel"
      role="tabpanel" aria-labelledby={option.tabId ?? `${tabPrefix}-${index}`} hidden={option.value !== selected?.value} tabIndex={0}>
      {option.panel}
    </div>)}
  </div>;
}
