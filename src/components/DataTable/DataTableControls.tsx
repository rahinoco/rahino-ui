import { Columns3, Search } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type { Table } from '@tanstack/react-table';
import Button from '@/components/Button';
import Input from '@/components/Input';
import { SPACING } from '@/foundations/metrics';
import { DataTableColumnSettings } from './DataTableColumnSettings';
import type { DataTableColumn, DataTableFeatures } from './types';

export function minimumColumnWidth<T>(column: DataTableColumn<T>) {
  return column.minWidth ?? Math.min(Number.parseFloat(SPACING[900]), column.maxWidth ?? Infinity);
}

export function DataTableControls<T extends object>({ table, columnsById, visibleColumns, features }: {
  table: Table<T>;
  columnsById: Map<string, DataTableColumn<T>>;
  visibleColumns: DataTableColumn<T>[];
  features: DataTableFeatures;
}) {
  const controlsId = useId();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | HTMLAnchorElement>(null);

  return <div className="rds-table__tools">
    {features.globalSearch && <Input label="جستجوی جدول" type="search" icon={<Search />} value={table.getState().globalFilter as string}
      onChange={event => table.setGlobalFilter(event.currentTarget.value)} />}
    {(features.columnVisibility || features.columnReordering) && columnsById.size > 0 && <div className="rds-table__column-settings">
      <Button ref={trigger} appearance="soft" intent={open ? 'brand' : 'neutral'} iconStart={<Columns3 />} aria-expanded={open} aria-controls={controlsId}
        onClick={() => setOpen(value => !value)}>تنظیم ستون‌ها</Button>
      <DataTableColumnSettings id={controlsId} open={open} table={table} columnsById={columnsById} visibleColumns={visibleColumns}
        reordering={Boolean(features.columnReordering)} onClose={() => { setOpen(false); trigger.current?.focus(); }} />
    </div>}
  </div>;
}
