import { clsx } from 'clsx';
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react';

import type { SPACING } from '@/foundations/metrics';
import type { UiIcon } from '@/types/icon';
import { toPersianDigits } from '@/utils/persianDigits';

export type BadgeColor = 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger';
export type BadgeAppearance = 'solid' | 'subtle';
export type BadgeShape = 'circle' | 'pill' | 'rounded';
export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg';
export type BadgeOverlap = 'half' | 'full';
type SpacingStep = `${keyof typeof SPACING}`;
export type BadgeOffset = SpacingStep | `-${Exclude<SpacingStep, '0'>}`;

export const BADGE_PLACEMENTS = [
  'top-start', 'top-center', 'top-end',
  'center-start', 'center-end',
  'bottom-start', 'bottom-center', 'bottom-end',
] as const;
export type BadgePlacement = typeof BADGE_PLACEMENTS[number];

const legacyColors = {
  emerald: 'success', success: 'success', blue: 'primary', primary: 'primary',
  rose: 'danger', error: 'danger', danger: 'danger', amber: 'warning',
  warning: 'warning', purple: 'primary', slate: 'neutral', outline: 'neutral',
} as const satisfies Record<string, BadgeColor>;

type IndicatorLabel =
  | { 'aria-label': string }
  | { 'aria-labelledby': string }
  | { 'aria-hidden': true | 'true' };

type BadgeContent =
  | { content: 'icon-number'; icon: UiIcon; children: string | number; count?: never }
  | { content?: 'text' | 'icon-text'; children?: ReactNode; icon?: UiIcon; count?: never }
  | ({ content: 'dot'; children?: never; icon?: never; count?: never } & IndicatorLabel)
  | ({ content: 'icon'; children?: never; icon: UiIcon; count?: never } & IndicatorLabel)
  | { content?: 'counter'; children?: never; icon?: never; count: number };

export type BadgeProps = Omit<ComponentPropsWithoutRef<'span'>, 'color' | 'content' | 'children'> & BadgeContent & {
  color?: BadgeColor;
  appearance?: BadgeAppearance;
  shape?: BadgeShape;
  size?: BadgeSize;
  /** @deprecated Use color and appearance instead. */
  variant?: keyof typeof legacyColors;
  max?: number;
  hideZero?: boolean;
  locale?: 'en' | 'fa';
  /** Positions the badge against its containing block. Omit for an inline badge. */
  placement?: BadgePlacement;
  /** Fraction of the badge inside the parent on an anchored edge. */
  overlap?: BadgeOverlap;
  /** Signed spacing tokens. Positive values move toward inline-end and block-end. */
  offset?: { inline?: BadgeOffset; block?: BadgeOffset };
};

export type BadgeStackProps = ComponentPropsWithoutRef<'span'>;

/** Vertically overlaps two or three inline badges in render order. */
export function BadgeStack({ className, ...props }: BadgeStackProps) {
  return <span {...props} className={clsx('rds-badge-stack', className)} />;
}

function spacingOffset(offset: BadgeOffset) {
  return offset.startsWith('-')
    ? `calc(-1 * var(--rds-space-${offset.slice(1)}))`
    : `var(--rds-space-${offset})`;
}

export default function Badge({
  content, children, icon: Icon, count, max = 99, hideZero = false, locale = 'en',
  color, appearance, shape, size = 'md', variant, placement, overlap = 'half', offset,
  className, style, role, 'aria-label': label, 'aria-labelledby': labelledBy, ...props
}: BadgeProps) {
  const kind = content ?? (count !== undefined ? 'counter' : Icon ? (children == null ? 'icon' : 'icon-text') : 'text');
  const indicator = kind === 'dot' || kind === 'icon';
  const counter = kind === 'counter';
  const value = count !== undefined && Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : undefined;
  if (counter && (value === undefined || (hideZero && value === 0))) return null;

  const limit = Number.isFinite(max) ? Math.max(0, Math.trunc(max)) : Infinity;
  const overflow = value !== undefined && value > limit;
  const badgeShape = shape ?? (indicator || counter ? 'circle' : 'rounded');
  const square = indicator || (badgeShape === 'circle' && value !== undefined && value < 10 && !overflow);
  const formatCount = (number: number) => {
    const digits = number.toLocaleString('en-US', { useGrouping: false });
    return locale === 'fa' ? toPersianDigits(digits) : digits;
  };
  const countText = value === undefined ? undefined : overflow ? `${formatCount(limit)}+` : formatCount(value);
  const countLabel = value !== undefined && !labelledBy
    ? label || (overflow ? formatCount(value) : undefined)
    : undefined;
  const roleLabel = countLabel === undefined ? label : undefined;
  const hidden = props['aria-hidden'] ?? (indicator && !label && !labelledBy ? true : undefined);

  const badgeStyle = {
    ...(placement && offset?.inline !== undefined && { '--rds-badge-offset-inline': spacingOffset(offset.inline) }),
    ...(placement && offset?.block !== undefined && { '--rds-badge-offset-block': spacingOffset(offset.block) }),
    ...style,
  } as CSSProperties;

  return (
    <span
      {...props}
      className={clsx('rds-badge', className)}
      style={badgeStyle}
      role={role ?? (roleLabel || labelledBy ? (indicator ? 'img' : 'group') : undefined)}
      aria-label={roleLabel}
      aria-labelledby={labelledBy}
      aria-hidden={hidden}
      data-content={kind}
      data-color={color ?? (variant && legacyColors[variant]) ?? 'neutral'}
      data-appearance={appearance ?? (kind === 'dot' || counter ? 'solid' : 'subtle')}
      data-shape={badgeShape}
      data-square={square || undefined}
      data-size={size}
      data-placement={placement}
      data-overlap={placement ? overlap : undefined}
    >
      {Icon && <Icon className="rds-badge__icon" aria-hidden="true" focusable="false" />}
      {counter ? (
        <>
          {countLabel && <span className="sr-only">{countLabel}</span>}
          <bdi className="rds-badge__count" lang={locale} dir="ltr" aria-hidden={Boolean(countLabel || labelledBy) || undefined}>{countText}</bdi>
        </>
      ) : kind === 'icon-number' ? (
        <bdi className="rds-badge__number" dir="ltr" lang={typeof children === 'number' ? locale : undefined}>
          {typeof children === 'number' && locale === 'fa' ? toPersianDigits(String(children)) : children}
        </bdi>
      ) : children != null && <span className="rds-badge__text">{children}</span>}
    </span>
  );
}
