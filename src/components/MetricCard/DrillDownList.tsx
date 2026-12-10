/**
 * @fileoverview Supporting rows for KPI cards.
 */
import { clsx } from 'clsx';

import { toPersianDigits } from '@/utils/persianDigits';

import './metric-card.css';

export interface DrillDownItem {
  label: string;
  value: string | number;
  tone?: 'success' | 'warning' | 'error';
  color?: string;
}

export function DrillDownList({ items }: { items: DrillDownItem[] }) {
  return (
    <dl className="rds-metric-details">
      {items.map((item, index) => (
        <div key={index} className="rds-metric-details__row">
          <dt>{item.label}</dt>
          <dd className={clsx('rds-metric-details__value', item.color)} data-tone={item.tone}>
            <bdi>
              {typeof item.value === 'number' ? toPersianDigits(item.value) : item.value}
            </bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}
