import { clsx } from 'clsx';
import { TooltipPopup } from '../Tooltip';
import { floatingViewport, observeFloatingPosition } from '../FloatingPopover/floatingPopover';
import { SPACING } from '../../foundations/metrics';
import { useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ComponentType, type SVGProps } from 'react';
import { CardSurface } from '../Card/Card';
import Checkbox from '../Checkbox';
import Badge, { BadgeStack, type BadgeProps } from '../Badge';
import './FilterCard.css';

/** Equal-width filters in one row. Each card responds to its own allocated width. */
export function FilterCardGroup({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div role="group" {...props} className={clsx('rds-filter-card-group', className)} />;
}

export interface FilterCardMetric {
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  value?: string | number | null;
}

type Notification = Pick<BadgeProps, 'appearance' | 'locale' | 'max'> & {
  color: 'warning' | 'danger';
  label: string;
  count?: number;
};

export interface FilterCardProps {
  label: string;
  metrics: readonly [FilterCardMetric, FilterCardMetric];
  notifications?: readonly [] | readonly [Notification] | readonly [Notification, Notification] | readonly [Notification, Notification, Notification];
  badgeSize?: 'xs' | 'sm';
  variant?: 'standard' | 'checkbox';
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  dir?: 'rtl' | 'ltr';
  className?: string;
}

/** Apply a card change to controlled table filters. Empty selection clears the filter. */
export function updateFilterSelection<T extends string | number>(
  keys: readonly T[], key: T, selected: boolean, mode: 'single' | 'multiple',
): T[] {
  if (!selected) return keys.filter(item => item !== key);
  if (mode === 'single') return [key];
  return Array.from(new Set([...keys, key]));
}

export default function FilterCard({
  label, metrics, notifications = [], badgeSize = 'xs', variant = 'standard', selected,
  defaultSelected = false, onSelectedChange, dir, className,
}: FilterCardProps) {
  const [internal, setInternal] = useState(defaultSelected);
  const heading = useRef<HTMLElement>(null);
  const popup = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [touch, setTouch] = useState(false);
  const [clipped, setClipped] = useState(false);
  const reveal = clipped && (hover || focus || touch);
  useLayoutEffect(() => {
    const node = heading.current!;
    const measure = () => setClipped(node.scrollWidth > node.clientWidth);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    const fonts = document.fonts;
    fonts?.addEventListener('loadingdone', measure);
    return () => {
      observer.disconnect();
      fonts?.removeEventListener('loadingdone', measure);
    };
  }, [label]);
  useLayoutEffect(() => {
    if (!reveal) return;
    const anchor = heading.current!;
    const cue = popup.current!;
    cue.showPopover();
    const stop = observeFloatingPosition(anchor, cue, () => {
      const bounds = floatingViewport(parseFloat(SPACING[100]));
      const gap = parseFloat(SPACING[75]);
      const rect = anchor.getBoundingClientRect();
      const left = rect.left + (rect.width - cue.offsetWidth) / 2;
      const above = rect.top - cue.offsetHeight - gap;
      cue.style.left = Math.max(bounds.left, Math.min(left, bounds.right - cue.offsetWidth)) + 'px';
      cue.style.top = Math.max(bounds.top, Math.min(above >= bounds.top ? above : rect.bottom + gap,
        bounds.bottom - cue.offsetHeight)) + 'px';
    });
    const dismiss = () => { setTouch(false); setFocus(false); setHover(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') dismiss(); };
    const scroll = () => setTouch(false);
    document.addEventListener('scroll', scroll, true);
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', dismiss, true);
    return () => {
      stop();
      cue.hidePopover();
      document.removeEventListener('scroll', scroll, true);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', dismiss, true);
    };
  }, [reveal]);
  const active = selected ?? internal;
  function change(next: boolean) {
    if (selected === undefined) setInternal(next);
    onSelectedChange?.(next);
  }
  const name = [
    label, ...metrics.map(metric => metric.label + ' ' + (metric.value ?? '—')),
    ...notifications.map(item => item.label),
  ].join(', ');
  const badges = notifications.map(item => (
    item.count == null
      ? <Badge key={item.label} content="dot" size={badgeSize} color={item.color} appearance={item.appearance} aria-label={item.label} />
      : <Badge key={item.label} size={badgeSize} count={item.count} max={item.max} locale={item.locale}
          color={item.color} appearance={item.appearance} aria-label={item.label} />
  ));

  return <CardSurface dir={dir} className={clsx('rds-filter-card', className)} data-selected={active}>
    {/* Native label activation delegates all clicks to the one nested control. */}
    <label className="rds-filter-card__target"
      onPointerEnter={event => setHover(event.pointerType !== 'touch')} onPointerLeave={() => setHover(false)}
      onFocus={event => setFocus(event.target.matches(':focus-visible'))} onBlur={() => setFocus(false)}>
      {variant === 'standard' && <button className="sr-only" type="button" aria-label={name} aria-pressed={active} onClick={() => change(!active)} />}
      <span className="rds-filter-card__body" data-variant={variant}>
        <span className="rds-filter-card__control">
          {variant === 'checkbox' && <Checkbox aria-label={name} checked={active} onChange={change} />}
        </span>
        <span className="rds-filter-card__content">
          <span className="rds-filter-card__heading"><bdi ref={heading}
            onClick={event => {
              if (clipped && (event.nativeEvent as PointerEvent).pointerType === 'touch') {
                event.preventDefault();
                setTouch(true);
              }
            }}>{label}</bdi></span>
          <span className="rds-filter-card__metrics">
            {metrics.map(({ label: title, icon: Icon, value }) =>
              <span key={title} title={title}><Icon aria-hidden="true" /><bdi>{value ?? '—'}</bdi></span>)}
          </span>
        </span>
      </span>
      {badges.length > 1 ? <BadgeStack>{badges}</BadgeStack> : badges}
    </label>
    <TooltipPopup popupRef={popup} className="rds-filter-card__cue" popover="manual" open={reveal} aria-hidden="true">
      <bdi>{label}</bdi>
    </TooltipPopup>
  </CardSurface>;
}
