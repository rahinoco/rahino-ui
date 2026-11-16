export interface TypeBadgeCellProps {
  /** Use slate for neutral tags. The legacy primary tone uses the same neutral palette. */
  tone?: 'primary' | 'success' | 'warning' | 'slate' | 'error';
  label?: string;
}
export function TypeBadgeCell({ label = '—', tone = 'slate' }: TypeBadgeCellProps) {
  return <span className="rds-table__badge" data-tone={tone}>{label}</span>;
}
