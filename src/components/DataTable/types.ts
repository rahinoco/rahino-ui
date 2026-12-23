/**
 * @fileoverview DataTable column & table prop types — AG Grid replacement.
 */
import type { ReactNode } from 'react';
import type { ColumnFiltersState, PaginationState, SortingState } from '@tanstack/react-table';
import type { SelectOption } from '@/components/Select';

export type DataTableVariant = 'card' | 'compact' | 'asset';
export type DataTableSortDir = 'asc' | 'desc';
export type DataTableBreakpoint = 'sm' | 'md' | 'lg' | 'xl';
/** @deprecated Retained for compatibility with earlier DataTable column definitions. */
export type DataTableMobileRole = 'lead' | 'badge' | 'meta' | 'action' | 'skip';

export interface DataTableCellContext<T> {
  row: T;
  index: number;
}

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  accessor?: (row: T) => string | number | null | undefined;
  cell?: (ctx: DataTableCellContext<T>) => ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  filterValue?: (row: T) => string;
  /** Text used by filter and column controls when the header is not a string. */
  label?: string;
  searchable?: boolean;
  hideable?: boolean;
  resizable?: boolean;
  flex?: number;
  minWidth?: number;
  maxWidth?: number;
  width?: number;
  /** Priority mode keeps higher values longer. Omitted or 'always' means essential. */
  priority?: number | 'always';
  hideBelow?: DataTableBreakpoint;
  /** @deprecated Table entries use right alignment. */
  align?: 'start' | 'center' | 'end';
  pin?: 'start' | 'end';
  className?: string;
  headerClassName?: string;
  /** Latin / mono IDs — keeps Western digits */
  latin?: boolean;
  /** @deprecated The table uses the same cells at every width. */
  mobileRole?: DataTableMobileRole;
  /** @deprecated Use `cell` to render the value at every width. */
  mobileDisplay?: (row: T) => ReactNode;
  /** @deprecated The table uses the cell renderer or accessor at every width. */
  mobileMeta?: 'text' | 'cell';
  /** Also draw a divider before this column in desktop body rows. Desktop headers have shared dividers. */
  desktopDivider?: boolean;
}

export interface DataTableQuery {
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  globalFilter: string;
  pagination: PaginationState;
}

export interface DataTableLayout {
  columnVisibility?: Record<string, boolean>;
  columnOrder?: string[];
  /** User or product-supplied widths in pixels, bounded by the column's min/max. */
  columnSizing?: Record<string, number>;
}

export interface DataTableFeatures {
  sorting?: boolean;
  multiSort?: boolean;
  columnFilters?: boolean;
  globalSearch?: boolean;
  columnVisibility?: boolean;
  /** Allow users to move columns in the column settings panel. */
  columnReordering?: boolean;
  /** Allow users to resize columns while editing the table layout. */
  columnResizing?: boolean;
}

export interface DataTableFilter {
  /** ID of a filterable column. Define one filter per column. */
  columnId: string;
  label: string;
  options: readonly SelectOption[];
  multiple?: boolean;
}

export type DataTableRowKey = string | number;

export interface DataTableSelection<T> {
  keys: DataTableRowKey[];
  /** Selected eligible records present in data, including other client-side pages. */
  rows: T[];
  clear: () => void;
}

export interface DataTableProps<T extends object> {
  data: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string | number;
  responsiveMode?: 'breakpoints' | 'priority';
  variant?: DataTableVariant;
  /** `toolbar-card` adds heading padding and leaves the heading and frame unfilled. */
  surface?: 'frame' | 'toolbar-card';
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  /** Review candidates; human state approval remains pending. */
  hoverTone?: 'neutral' | 'brand';
  isRowDisabled?: (row: T) => boolean;
  getRowLabel?: (row: T) => string;
  'aria-label'?: string;
  dir?: 'rtl' | 'ltr';
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  features?: DataTableFeatures;
  /** Supply both query and onQueryChange to control query state. */
  query?: DataTableQuery;
  onQueryChange?: (query: DataTableQuery) => void;
  /** When supplied, data is already sorted, filtered and paginated by the caller. */
  server?: { rowCount: number };
  layout?: DataTableLayout;
  onLayoutChange?: (layout: DataTableLayout) => void;
  rowSelection?: 'none' | 'multiple';
  selectedKeys?: (string | number)[];
  onSelectionChange?: (rows: T[]) => void;
  onSelectedKeysChange?: (keys: DataTableRowKey[]) => void;
  /** Table-wide action buttons alongside the search field, in reading order. */
  headingActions?: ReactNode;
  /** Select filters below search and actions. Enabled unless columnFilters is explicitly false. */
  filters?: readonly DataTableFilter[];
  renderToolbar?: (context: { query: DataTableQuery; setQuery: (query: DataTableQuery) => void }) => ReactNode;
  /** Accepted for compatibility. Rendering is deferred to the future floating action bar. */
  renderBulkActions?: (selection: DataTableSelection<T>) => ReactNode;
  /** Inline details for a table that uses row expansion as its detail pattern. */
  renderExpandedRow?: (row: T) => ReactNode;
  canExpandRow?: (row: T) => boolean;
  renderRowActions?: (row: T) => ReactNode;
  renderPagination?: (context: PaginationState & {
    rowCount: number;
    pageCount: number;
    setPageIndex: (index: number) => void;
    setPageSize: (size: number) => void;
  }) => ReactNode;
  /** Row activation. For record dialogs, use this as the table's sole detail pattern. */
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  height?: number | string;
  /** Show the column header row (default true). */
  showHeader?: boolean;
}

export const DATA_TABLE_PAGE_SIZES = [10, 15, 25, 50] as const;

export const DATA_TABLE_VARIANT = {
  card: { pageSize: 12, rowMinHeight: 72, gap: 12, headerGap: 8 },
  compact: { pageSize: 15, rowMinHeight: 44, gap: 4, headerGap: 6 },
  asset: { pageSize: 20, rowMinHeight: 88, gap: 4, headerGap: 0 },
} as const;
