/**
 * @fileoverview Responsive grid for MetricCard clusters.
 */
import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

type ColPreset = '2-4' | '2-3' | '3' | '4' | 'scroll';

const twoColumns = 'grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(var(--ref-size-width-8-rem),calc((100%_-_var(--metric-gap))/2))),1fr))]';

// Named queries keep nested grids independent of the page and of other containers.
const PRESET_CLASS: Record<ColPreset, string> = {
  '2-4': twoColumns + ' @min-[64rem]/metrics:grid-cols-4',
  '2-3': twoColumns + ' @min-[48rem]/metrics:grid-cols-3',
  '3': 'grid grid-cols-1 @min-[40rem]/metrics:grid-cols-3',
  '4': twoColumns + ' @min-[80rem]/metrics:grid-cols-4',
  scroll:
    'flex @min-[48rem]/metrics:grid @min-[48rem]/metrics:grid-cols-2 @min-[80rem]/metrics:grid-cols-4 overflow-x-auto rds-scroll rds-scroll-sm snap-x snap-mandatory pb-(--rds-space-75) -mx-(--rds-space-75) px-(--rds-space-75) @min-[48rem]/metrics:mx-0 @min-[48rem]/metrics:px-0 @min-[48rem]/metrics:overflow-visible [&>*]:min-w-[78%] [&>*]:max-w-[78%] @min-[40rem]/metrics:[&>*]:min-w-[48%] @min-[40rem]/metrics:[&>*]:max-w-[48%] @min-[48rem]/metrics:[&>*]:min-w-0 @min-[48rem]/metrics:[&>*]:max-w-none [&>*]:snap-center',
};

export interface MetricCardGridProps {
  children: ReactNode;
  preset?: ColPreset;
  className?: string;
  gap?: 'sm' | 'md' | 'lg';
}

export function MetricCardGrid({
  children,
  preset = '2-4',
  className,
  gap = 'md',
}: MetricCardGridProps) {
  const gapClass = gap === 'sm' ? '[--metric-gap:var(--rds-space-200)]' : gap === 'lg' ? '[--metric-gap:var(--rds-space-400)]' : '[--metric-gap:var(--rds-space-300)]';

  return (
    <div className="@container/metrics min-w-0">
      <div className={twMerge(clsx(PRESET_CLASS[preset], gapClass, 'gap-(--metric-gap) items-stretch'), className)}>
        {children}
      </div>
    </div>
  );
}
