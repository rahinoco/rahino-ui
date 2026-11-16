import type { ReactNode } from 'react';
import { formatCellValue } from '../formatCellValue';

const numbers = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 20 });
const dates = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { dateStyle: 'short', timeZone: 'UTC' });

export function TextCell({ value, latin }: { value?: string | null; latin?: boolean }) {
  return <span>{formatCellValue(value, latin)}</span>;
}

export function NumberCell({ value, formatter = numbers }: { value?: number | null; formatter?: Intl.NumberFormat }) {
  return <bdi dir="ltr" className="rds-table__number">{value != null && Number.isFinite(value) ? formatter.format(value) : '-'}</bdi>;
}

export function DateCell({ value, formatter = dates }: { value?: Date | null; formatter?: Intl.DateTimeFormat }) {
  if (!value || !Number.isFinite(value.getTime())) return <span>-</span>;
  return <time dateTime={value.toISOString()}>{formatter.format(value)}</time>;
}

export function PersonCell({ name, avatar }: { name: string; avatar?: ReactNode }) {
  return <span className="rds-table__person">{avatar}<span>{name}</span></span>;
}
