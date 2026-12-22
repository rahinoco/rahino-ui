import { clsx } from 'clsx';
import { useState, type ComponentPropsWithoutRef, type ComponentType, type SVGProps } from 'react';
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
    <label className="rds-filter-card__target">
      {variant === 'standard' && <button className="sr-only" type="button" aria-label={name} aria-pressed={active} onClick={() => change(!active)} />}
      <span className="rds-filter-card__body" data-variant={variant}>
        <span className="rds-filter-card__control">
          {variant === 'checkbox' && <Checkbox aria-label={name} checked={active} onChange={change} />}
        </span>
        <span className="rds-filter-card__content">
          <span className="rds-filter-card__heading"><bdi>{label}</bdi></span>
          <span className="rds-filter-card__metrics">
            {metrics.map(({ label: title, icon: Icon, value }) =>
              <span key={title} title={title}><Icon aria-hidden="true" /><bdi>{value ?? '—'}</bdi></span>)}
          </span>
        </span>
      </span>
      {badges.length > 1 ? <BadgeStack>{badges}</BadgeStack> : badges}
    </label>
  </CardSurface>;
}
