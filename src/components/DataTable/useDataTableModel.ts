import {
  functionalUpdate, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel,
  useReactTable, type ColumnDef, type FilterFn, type RowSelectionState, type Updater,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import { DATA_TABLE_VARIANT, type DataTableLayout, type DataTableProps, type DataTableQuery, type DataTableRowKey } from './types';

const collator = new Intl.Collator('fa');

function normalizeSearch(value: unknown): string {
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase('fa')
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ')
    .replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
    .replace(/\s+/g, ' ').trim();
}

function matchesSearch(value: unknown, filter: unknown) {
  return normalizeSearch(value).includes(normalizeSearch(filter));
}

function serializeKey(key: DataTableRowKey) {
  return JSON.stringify(key);
}

export function useDataTableModel<T extends object>({
  data, columns, rowKey, variant = 'compact', pageSize, pagination = true, features, filters,
  query: controlledQuery, onQueryChange, server, layout: controlledLayout, onLayoutChange,
  dir = 'rtl', rowSelection, selectedKeys, onSelectedKeysChange, onSelectionChange,
  isRowDisabled, renderExpandedRow, canExpandRow, loading, error,
}: DataTableProps<T>) {
  const [localQuery, setLocalQuery] = useState<DataTableQuery>(() => ({
    sorting: [], columnFilters: [], globalFilter: '',
    pagination: { pageIndex: 0, pageSize: pageSize ?? DATA_TABLE_VARIANT[variant].pageSize },
  }));
  const [localLayout, setLocalLayout] = useState<DataTableLayout>({});
  const [draftLayout, setDraftLayout] = useState<DataTableLayout>();
  const [localKeys, setLocalKeys] = useState<DataTableRowKey[]>([]);
  const query = controlledQuery ?? localQuery;
  const layout = draftLayout ?? controlledLayout ?? localLayout;
  const keys = selectedKeys ?? localKeys;
  const enableColumnFilters = features?.columnFilters ?? Boolean(filters?.length);
  const setQuery = (next: DataTableQuery) => {
    if (!controlledQuery) setLocalQuery(next);
    onQueryChange?.(next);
  };
  const setLayout = (next: DataTableLayout) => {
    if (draftLayout) {
      setDraftLayout(next);
      return;
    }
    if (!controlledLayout) setLocalLayout(next);
    onLayoutChange?.(next);
  };
  const beginLayoutEdit = () => setDraftLayout(layout);
  const saveLayoutEdit = () => {
    if (!draftLayout) return;
    if (!controlledLayout) setLocalLayout(draftLayout);
    onLayoutChange?.(draftLayout);
    setDraftLayout(undefined);
  };
  const setKeys = (next: DataTableRowKey[]) => {
    if (!selectedKeys) setLocalKeys(next);
    onSelectedKeysChange?.(next);
    if (onSelectionChange) {
      const selected = new Set(next);
      onSelectionChange(data.filter(row => selected.has(rowKey(row))));
    }
  };
  const changeQuery = <K extends keyof DataTableQuery>(key: K, update: Updater<DataTableQuery[K]>) => {
    setQuery({
      ...query,
      pagination: { ...query.pagination, pageIndex: 0 },
      [key]: functionalUpdate(update, query[key]),
    });
  };
  const changeLayout = <K extends keyof DataTableLayout>(key: K, update: Updater<NonNullable<DataTableLayout[K]>>, current: NonNullable<DataTableLayout[K]>) => {
    setLayout({ ...layout, [key]: functionalUpdate(update, current) });
  };

  const definitions = useMemo(() => columns.map((column): ColumnDef<T> => ({
    id: column.id,
    accessorFn: column.accessor ? row => column.accessor?.(row) ?? undefined
      : column.filterValue,
    enableSorting: column.sortable !== false && Boolean(column.accessor && column.header),
    enableColumnFilter: column.filterable !== false && Boolean(column.accessor || column.filterValue),
    enableGlobalFilter: column.searchable !== false && Boolean(column.accessor || column.filterValue),
    enableHiding: column.hideable !== false,
    enableResizing: column.resizable !== false,
    size: column.width,
    minSize: column.minWidth,
    maxSize: column.maxWidth,
    sortDescFirst: false,
    sortUndefined: 1,
    sortingFn: (a, b, id) => {
      const left = a.getValue(id);
      const right = b.getValue(id);
      return typeof left === 'number' && typeof right === 'number'
        ? left - right : collator.compare(String(left ?? ''), String(right ?? ''));
    },
    filterFn: (row, id, value) => {
      const entry = column.filterValue?.(row.original) ?? row.getValue(id);
      if (!filters?.some(filter => filter.columnId === id)) return matchesSearch(entry, value);
      const option = String(entry ?? '');
      return Array.isArray(value) ? value.includes(option) : value === option;
    },
  })), [columns, filters]);
  const columnsById = useMemo(() => new Map(columns.map(column => [column.id, column])), [columns]);
  const globalFilter: FilterFn<T> = (row, id, value) => matchesSearch(columnsById.get(id)?.filterValue?.(row.original) ?? row.getValue(id), value);
  const rowSelectionState = useMemo<RowSelectionState>(
    () => Object.fromEntries(keys.map(key => [serializeKey(key), true])),
    [keys],
  );
  const visibility = layout.columnVisibility ?? {};
  const columnVisibility = columns.length && columns.every(column => visibility[column.id] === false)
    ? { ...visibility, [columns[0].id]: true } : visibility;
  const columnOrder = layout.columnOrder ?? [];
  const columnSizing = layout.columnSizing ?? {};
  const state = {
    sorting: features?.sorting === false ? [] : query.sorting,
    columnFilters: enableColumnFilters ? query.columnFilters : [],
    globalFilter: features?.globalSearch ? query.globalFilter : '',
    pagination: query.pagination,
    columnVisibility, columnOrder, columnSizing,
    rowSelection: rowSelectionState,
  };
  const table = useReactTable({
    data, columns: definitions, state,
    getRowId: row => serializeKey(rowKey(row)),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: pagination ? getPaginationRowModel() : undefined,
    manualSorting: Boolean(server),
    manualFiltering: Boolean(server),
    manualPagination: Boolean(server),
    rowCount: server?.rowCount,
    autoResetPageIndex: false,
    autoResetExpanded: false,
    enableSorting: features?.sorting !== false,
    enableMultiSort: Boolean(features?.multiSort),
    enableColumnFilters,
    enableGlobalFilter: Boolean(features?.globalSearch),
    getColumnCanGlobalFilter: column => Boolean(column.columnDef.enableGlobalFilter),
    globalFilterFn: globalFilter,
    enableHiding: Boolean(features?.columnVisibility),
    enableColumnResizing: Boolean(features?.columnResizing),
    columnResizeDirection: dir,
    enableRowSelection: row => rowSelection === 'multiple' && !isRowDisabled?.(row.original),
    getRowCanExpand: row => Boolean(renderExpandedRow && !isRowDisabled?.(row.original) && (canExpandRow?.(row.original) ?? true)),
    onSortingChange: update => changeQuery('sorting', update),
    onColumnFiltersChange: update => changeQuery('columnFilters', update),
    onGlobalFilterChange: update => changeQuery('globalFilter', update),
    onPaginationChange: update => changeQuery('pagination', update),
    onColumnVisibilityChange: update => {
      const nextVisibility = functionalUpdate(update, columnVisibility);
      const orderedColumns = table.getAllLeafColumns();
      const added = orderedColumns.filter(column => !column.getIsVisible() && nextVisibility[column.id] !== false)
        .map(column => column.id);
      if (!added.length) {
        setLayout({ ...layout, columnVisibility: nextVisibility });
        return;
      }
      const order = orderedColumns.map(column => column.id);
      setLayout({
        ...layout,
        columnVisibility: nextVisibility,
        columnOrder: [
          ...order.filter(id => !added.includes(id)), ...added,
          ...columnOrder.filter(id => !order.includes(id)),
        ],
      });
    },
    onColumnOrderChange: update => changeLayout('columnOrder', update, columnOrder),
    onColumnSizingChange: update => changeLayout('columnSizing', update, columnSizing),
    onRowSelectionChange: update => {
      const next = functionalUpdate(update, rowSelectionState);
      setKeys(Object.keys(next).filter(id => next[id]).map(id => JSON.parse(id) as DataTableRowKey));
    },
  });
  const rowCount = table.getRowCount();
  const pageCount = pagination ? Math.max(1, table.getPageCount()) : 1;
  const pageIndex = pagination ? Math.max(0, Math.min(query.pagination.pageIndex, pageCount - 1)) : 0;
  useEffect(() => {
    if (pagination && !loading && !error && query.pagination.pageIndex !== pageIndex) {
      table.setPageIndex(pageIndex);
    }
  }, [pagination, loading, error, query.pagination.pageIndex, pageIndex, table]);

  const rows = !server && pagination && pageIndex !== query.pagination.pageIndex
    ? table.getPrePaginationRowModel().rows.slice(pageIndex * query.pagination.pageSize, (pageIndex + 1) * query.pagination.pageSize)
    : table.getRowModel().rows;

  return { table, rows, columnsById, query, setQuery, pageIndex, pageCount, rowCount, beginLayoutEdit, saveLayoutEdit };
}
