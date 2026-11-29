import { Columns3 } from 'lucide-react';
import { useId, useRef, useState, type ReactNode } from 'react';
import type { Table } from '@tanstack/react-table';
import Button from '@/components/Button';
import Search from '@/components/Search';
import Select from '@/components/Select';
import { SPACING } from '@/foundations/metrics';
import { DataTableColumnSettings } from './DataTableColumnSettings';
import type { DataTableColumn, DataTableFeatures, DataTableFilter } from './types';

export function minimumColumnWidth<T>(column: DataTableColumn<T>) {
  return column.minWidth ?? Math.min(Number.parseFloat(SPACING[900]), column.maxWidth ?? Infinity);
}

export function DataTableControls<T extends object>({
  table, columnsById, visibleColumns, unavailableColumns, features, showColumnSettings, headingActions, filters = [],
}: {
  table: Table<T>;
  columnsById: Map<string, DataTableColumn<T>>;
  visibleColumns: DataTableColumn<T>[];
  unavailableColumns: DataTableColumn<T>[];
  features?: DataTableFeatures;
  showColumnSettings: boolean;
  headingActions?: ReactNode;
  filters?: readonly DataTableFilter[];
}) {
  const controlsId = useId();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const showSearch = Boolean(features?.globalSearch);
  const showSettings = showColumnSettings && (features?.columnVisibility || features?.columnReordering) && columnsById.size > 0;
  const activeFilters = table.options.enableColumnFilters
    ? filters.filter(({ columnId }) => columnsById.has(columnId) && table.getColumn(columnId)?.getCanFilter())
    : [];

  if (!showSearch && !headingActions && !showSettings && !activeFilters.length) return null;

  return <div className="rds-table__heading">
    {(showSearch || headingActions || showSettings) && <div className="rds-table__heading-row">
      {showSearch && <Search className="rds-table__heading-search" label="جستجوی جدول"
        value={table.getState().globalFilter as string} onChange={table.setGlobalFilter} />}
      {(headingActions || showSettings) && <div className="rds-table__heading-actions">
        {headingActions}
        {showSettings && <Button ref={trigger} appearance="soft" intent={open ? 'brand' : 'neutral'} iconStart={<Columns3 />}
          aria-expanded={open} aria-controls={controlsId} onClick={() => setOpen(value => !value)}>تنظیم ستون‌ها</Button>}
      </div>}
    </div>}
    {activeFilters.length > 0 && <div className="rds-table__heading-filters" role="group" aria-label="فیلترهای جدول">
      {activeFilters.map(({ columnId, label, options, multiple }) => {
        const column = table.getColumn(columnId)!;
        const value = column.getFilterValue();
        const props = { label, options, variant: 'filter' as const };
        return multiple
          ? <Select key={columnId} {...props} multiple value={Array.isArray(value) ? value : []}
            onChange={next => column.setFilterValue(next.length ? next : undefined)} />
          : <Select key={columnId} {...props} value={typeof value === 'string' ? value : ''}
            onChange={next => column.setFilterValue(next || undefined)} />;
      })}
    </div>}
    {showSettings && <DataTableColumnSettings id={controlsId} open={open} table={table} columnsById={columnsById}
      visibleColumns={visibleColumns} unavailableColumns={unavailableColumns} reordering={Boolean(features?.columnReordering)}
      onClose={() => { setOpen(false); trigger.current?.focus(); }} />}
  </div>;
}
