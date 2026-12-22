import type { ReactNode } from 'react';

export interface SubTableListProps {
  layout?: 'columns' | 'rows';
  children: ReactNode;
}

/** A description list of SubTable cards inside an expanded table row. */
export function SubTableList({ layout = 'columns', children }: SubTableListProps) {
  return <dl className="rds-sub-table-list" data-layout={layout}>{children}</dl>;
}

export interface SubTableProps {
  label: string;
  emphasis?: 'standard' | 'high';
  children: ReactNode;
}

/** One label-value card in a description list inside an expanded table row. */
export function SubTable({ label, emphasis = 'standard', children }: SubTableProps) {
  return (
    <div className="rds-sub-table" data-emphasis={emphasis}>
      <dt className="rds-sub-table__label">{label}</dt>
      <dd className="rds-sub-table__value">{children}</dd>
    </div>
  );
}
