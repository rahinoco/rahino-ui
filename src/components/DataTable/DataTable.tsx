import { clsx } from 'clsx';
import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, X } from 'lucide-react';
import { AnimatePresence, motion, useIsPresent, type Transition } from 'framer-motion';
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import type { Table } from '@tanstack/react-table';
import { VerticalAnimatedChevron } from '@/components/AnimatedChevron';
import Checkbox from '@/components/Checkbox';
import IconButton from '@/components/IconButton';
import { Pill } from '@/components/Pill';
import { DataEmptyState, DataErrorState, DataLoadingState } from '@/components/DataState';
import { BREAKPOINTS, SPACING } from '@/foundations/metrics';
import { DURATION, EASING } from '@/foundations/canonical/Motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { toPersianDigits } from '@/utils/persianDigits';
import { DataTableControls, minimumColumnWidth } from './DataTableControls';
import { columnLabel } from './DataTableColumnSettings';
import { DataTableMobileCard } from './DataTableMobileCard';
import { DataTablePagination } from './DataTablePagination';
import { formatCellValue } from './formatCellValue';
import { DATA_TABLE_PAGE_SIZES, type DataTableColumn, type DataTableProps } from './types';
import { useDataTableModel } from './useDataTableModel';

// Keep the existing sm/xl hideBelow compatibility thresholds alongside the foundation breakpoints.
const minimum = { sm: 40, md: Number.parseFloat(BREAKPOINTS.medium), lg: Number.parseFloat(BREAKPOINTS.wide), xl: 80 };
const [x1, y1, x2, y2] = EASING.standard.slice('cubic-bezier('.length, -1).split(',').map(Number);
const detailTransition: Transition = {
  type: 'tween',
  duration: Number.parseFloat(DURATION.feedback) / 1000,
  ease: [x1, y1, x2, y2],
};

function RowDetail({ id, children }: { id: string; children: ReactNode }) {
  const present = useIsPresent();
  const [revealed, setRevealed] = useState(false);
  return <motion.div role="row" className="rds-table__detail" inert={!present}
    style={{ overflow: present && revealed ? 'visible' : 'hidden' }}
    initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
    transition={detailTransition}
    onAnimationStart={() => setRevealed(false)}
    onAnimationComplete={() => setRevealed(true)}>
    <div role="cell" id={id} className="rds-table__detail-content">{children}</div>
  </motion.div>;
}

type Widths = Record<string, number>;
type ResizeBaseline = { group: string; widths: Widths; sizing: Widths };

function columnsAt<T>(columns: DataTableColumn<T>[], breakpoint: number) {
  return columns.filter(column => !column.hideBelow || minimum[column.hideBelow] <= breakpoint);
}

function columnGroup<T>(columns: DataTableColumn<T>[]) {
  return JSON.stringify(columns.map(column => column.id));
}

function gridTemplate<T extends object>(table: Table<T>, columns: DataTableColumn<T>[], selection: boolean, tools: boolean, baseline?: Widths) {
  const resizing = table.options.enableColumnResizing;
  const tracks = columns.map((column, index) => {
    const minWidth = column.minWidth != null || resizing ? minimumColumnWidth(column) : 0;
    const minimumWidth = `${minWidth}px`;
    if (resizing && index === columns.length - 1) return `minmax(${minimumWidth}, ${Math.max(1, column.flex ?? 1)}fr)`;
    const sized = table.getState().columnSizing[column.id] != null || column.width != null;
    const preferredWidth = sized ? table.getColumn(column.id)!.getSize() : baseline?.[column.id];
    if (preferredWidth != null) {
      return resizing ? `minmax(${Math.min(minWidth, preferredWidth)}px, ${preferredWidth}px)` : `${preferredWidth}px`;
    }
    if (column.maxWidth && !column.flex) return `minmax(${minimumWidth}, ${column.maxWidth}px)`;
    return `minmax(${minimumWidth}, ${column.flex ?? 1}fr)`;
  });
  return ['var(--rds-table-padding-inline)', selection ? 'max-content' : '', ...tracks, tools ? 'max-content' : '', 'var(--rds-table-padding-inline)'].filter(Boolean).join(' ');
}

function ColumnResize<T extends object>({ table, column, disabled, onResize }: {
  table: Table<T>; column: DataTableColumn<T>; disabled: boolean; onResize: (width?: number) => void;
}) {
  const drag = useRef<{ x: number; width: number } | null>(null);
  const definition = table.getColumn(column.id)!;
  const direction = table.options.columnResizeDirection === 'rtl' ? -1 : 1;
  const widthOf = (handle: HTMLElement) => handle.parentElement?.getBoundingClientRect().width || definition.getSize();
  return <div role="separator" aria-orientation="vertical" className="rds-table__resize"
    tabIndex={disabled ? undefined : 0} aria-disabled={disabled || undefined}
    aria-valuemin={minimumColumnWidth(column)} aria-valuemax={column.maxWidth ?? Number.MAX_SAFE_INTEGER}
    aria-valuenow={definition.getSize()}
    aria-valuetext={table.getState().columnSizing[column.id] == null && column.width == null ? 'عرض خودکار' : undefined}
    aria-label={`تغییر عرض ${columnLabel(column)}`}
    aria-description="برای تغییر عرض از کلیدهای جهت چپ و راست استفاده کنید. برای بازنشانی Enter را بزنید."
    onPointerDown={event => {
      if (disabled || !event.isPrimary || event.button !== 0) return;
      drag.current = { x: event.clientX, width: widthOf(event.currentTarget) };
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => {
      if (drag.current && event.currentTarget.hasPointerCapture(event.pointerId)) {
        onResize(drag.current.width + (event.clientX - drag.current.x) * direction);
      }
    }}
    onLostPointerCapture={() => { drag.current = null; }}
    onKeyDown={event => {
      if (disabled) return;
      if (event.key === 'Enter') { event.preventDefault(); onResize(); return; }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      onResize(widthOf(event.currentTarget) + (event.key === 'ArrowRight' ? 1 : -1) * direction * Number.parseFloat(SPACING[100]));
    }}
    onDoubleClick={() => { if (!disabled) onResize(); }} />;
}

export function DataTable<T extends object>(props: DataTableProps<T>) {
  const {
    columns, rowKey, variant = 'compact', loading = false, error, onRetry, features,
    pagination = true, pageSizeOptions = [...DATA_TABLE_PAGE_SIZES],
    rowSelection, onRowClick, getRowLabel, isRowDisabled, renderToolbar,
    renderExpandedRow, renderRowActions, renderPagination, hoverTone = 'neutral',
    emptyTitle = 'داده‌ای یافت نشد', emptyDescription, className, height, showHeader = true,
    'aria-label': ariaLabel = 'جدول داده', dir = 'rtl',
  } = props;
  const tableId = useId();
  const header = useRef<HTMLDivElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const pendingPillFocus = useRef<{ id: string; visible: boolean } | null>(null);
  const [editing, setEditing] = useState(false);
  const [resizeBaseline, setResizeBaseline] = useState<ResizeBaseline>();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const wide = useMediaQuery(`(min-width: ${BREAKPOINTS.wide})`);
  const extraWide = useMediaQuery(`(min-width: ${minimum.xl}rem)`);
  const { table, rows, columnsById, query, setQuery, pageIndex, pageCount, rowCount } = useDataTableModel(props);
  const visible = table.getVisibleLeafColumns().map(column => columnsById.get(column.id)!);
  if (visible[0] && visible.every(column => column.hideBelow && minimum[column.hideBelow] > minimum.md)) {
    visible[0] = { ...visible[0], hideBelow: undefined };
  }
  const withCheckbox = rowSelection === 'multiple';
  const withTools = Boolean(renderExpandedRow || renderRowActions);
  const withSettings = Boolean(features?.columnVisibility || features?.columnReordering || features?.columnResizing);
  const withEndColumn = withTools || (showHeader && withSettings);
  const editingColumns = showHeader && withSettings && editing;
  const unavailable = loading || Boolean(error);
  const selectable = rows.filter(row => row.getCanSelect());
  const selectedCount = selectable.filter(row => row.getIsSelected()).length;
  const allSelected = selectable.length > 0 && selectedCount === selectable.length;
  const pageSelection = (withLabel = false) => <Checkbox checked={allSelected}
    label={withLabel ? 'انتخاب همه ردیف‌های این صفحه' : undefined}
    indeterminate={selectedCount > 0 && !allSelected} disabled={unavailable || !selectable.length}
    onChange={checked => table.setRowSelection(previous => {
      const next = { ...previous };
      for (const row of selectable) {
        if (checked) next[row.id] = true;
        else delete next[row.id];
      }
      return next;
    })} aria-label="انتخاب همه ردیف‌های این صفحه" />;
  const sized = Boolean(features?.columnResizing || visible.some(column => column.width != null || column.minWidth != null || table.getState().columnSizing[column.id] != null));
  const breakpoint = extraWide ? minimum.xl : wide ? minimum.lg : minimum.md;
  const desktopColumns = columnsAt(visible, breakpoint);
  const hiddenColumns = editingColumns && features?.columnVisibility
    ? table.getAllLeafColumns().filter(column => !column.getIsVisible()) : [];
  const pillId = (id: string) => `${tableId}-pill-${encodeURIComponent(id)}`;
  useLayoutEffect(() => {
    const pending = pendingPillFocus.current;
    if (!pending) return;
    pendingPillFocus.current = null;
    if (table.getColumn(pending.id)?.getIsVisible() === pending.visible) {
      document.getElementById(pillId(pending.id))?.focus();
    }
  });
  const changeVisibility = (id: string, visible: boolean) => {
    pendingPillFocus.current = { id, visible };
    table.getColumn(id)?.toggleVisibility(visible);
  };
  const exitEditing = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented || !editingColumns) return;
    event.stopPropagation();
    setEditing(false);
    editButton.current?.focus();
  };
  const columnSizing = table.getState().columnSizing;
  const baseline = resizeBaseline
    && Object.keys(columnSizing).length === Object.keys(resizeBaseline.sizing).length
    && Object.entries(columnSizing).every(([id, width]) => resizeBaseline.sizing[id] === width)
    ? resizeBaseline : undefined;
  const tracksAt = (breakpoint: number) => {
    const columns = columnsAt(visible, breakpoint);
    return gridTemplate(table, columns, withCheckbox, withEndColumn,
      features?.columnResizing && baseline?.group === columnGroup(columns) ? baseline.widths : undefined);
  };
  const resizeColumn = (column: DataTableColumn<T>, width?: number) => {
    const next = { ...columnSizing };
    const group = columnGroup(desktopColumns);
    const renderedWidths = Object.fromEntries(
      Array.from(header.current?.querySelectorAll<HTMLElement>('[data-column-id]') ?? [])
        .filter(cell => cell.getClientRects().length)
        .map(cell => [cell.dataset.columnId!, cell.getBoundingClientRect().width]),
    );
    if (width === undefined) {
      if (next[column.id] == null) return;
      delete next[column.id];
    } else {
      if (!Number.isFinite(width)) return;
      const last = desktopColumns.at(-1);
      if (!last || last === column) return;
      const currentWidth = renderedWidths[column.id];
      const lastWidth = renderedWidths[last.id];
      if (currentWidth == null || lastWidth == null) return;
      const available = Math.max(0, lastWidth - minimumColumnWidth(last));
      const min = minimumColumnWidth(column);
      const max = Math.min(Math.max(min, column.maxWidth ?? Infinity), currentWidth + available);
      const nextWidth = Math.min(max, Math.max(min, width));
      if (nextWidth === currentWidth) return;
      next[column.id] = nextWidth;
    }
    // Hold the rendered widths of the other tracks so resizing doesn't redistribute their flex space.
    const widths = baseline?.group === group ? baseline.widths : renderedWidths;
    setResizeBaseline(desktopColumns.slice(0, -1).some(item => next[item.id] != null) ? { group, widths, sizing: next } : undefined);
    table.setColumnSizing(next);
  };
  const style = {
    height: typeof height === 'number' ? `${height}px` : height,
    '--rds-table-grid-md': tracksAt(minimum.md),
    '--rds-table-grid-lg': tracksAt(minimum.lg),
    '--rds-table-grid-xl': tracksAt(minimum.xl),
  } as CSSProperties;
  const activationColumn = visible.findIndex(column => !column.hideBelow || column.hideBelow === 'sm' || column.hideBelow === 'md');
  const rowLabel = (row: T) => getRowLabel?.(row) ?? `باز کردن ${columns.map(column => column.accessor?.(row)).filter(value => value != null && value !== '').join('، ') || rowKey(row)}`;
  const toolbar = renderToolbar?.({ query, setQuery });
  const paginationContext = {
    pageIndex, pageSize: query.pagination.pageSize, rowCount, pageCount,
    setPageIndex: (page: number) => table.setPageIndex(Math.max(0, Math.min(page, pageCount - 1))),
    setPageSize: (size: number) => {
      if (Number.isSafeInteger(size) && size > 0) table.setPagination({ pageIndex: 0, pageSize: size });
    },
  };

  return <div className={clsx('qipper-table rahino-table rds-table', className)} data-variant={variant} data-hover-tone={hoverTone}
    data-filled={height != null || /\bh-full\b/.test(className ?? '') || undefined} data-sized={sized || undefined}
    data-editing-columns={editingColumns || undefined} dir={dir} style={style}>
    {features && <DataTableControls table={table} columnsById={columnsById} visibleColumns={visible} features={features} />}
    {toolbar && <div className="rds-table__custom-toolbar">{toolbar}</div>}
    {withCheckbox && features && <div className="rds-table__mobile-select">{pageSelection(true)}</div>}
    {hiddenColumns.length > 0 && <div className="rds-table__hidden-columns" role="group" aria-label="ستون‌های پنهان" onKeyDown={exitEditing}>
      {hiddenColumns.map(model => {
        const column = columnsById.get(model.id)!;
        const label = columnLabel(column);
        const fits = !column.hideBelow || minimum[column.hideBelow] <= breakpoint;
        return <Pill key={model.id} id={pillId(model.id)} size="sm" selected={false}
          disabled={!model.getCanHide() || !fits} aria-label={`نمایش ستون ${label}`}
          title={fits ? undefined : 'این ستون در عرض فعلی نمایش داده نمی‌شود'}
          onSelectedChange={selected => changeVisibility(model.id, selected)}>{label}</Pill>;
      })}
    </div>}
    <div role="table" aria-label={ariaLabel} aria-busy={loading || undefined} className="rds-table__content"
      tabIndex={sized ? 0 : undefined}>
      {showHeader && <div role="rowgroup" className="rds-table__headgroup"><div ref={header} role="row" className="rds-table__header rds-table__grid" onKeyDown={exitEditing}>
        {withCheckbox && <div role="columnheader" className="rds-table__check">{pageSelection()}</div>}
        {visible.map(column => {
          const model = table.getColumn(column.id)!;
          const sorted = model.getIsSorted();
          const position = model.getSortIndex();
          const sortable = model.getCanSort();
          const label = columnLabel(column);
          const canHide = model.getCanHide() && desktopColumns.length > 1;
          const Icon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown;
          return <div key={column.id} role="columnheader" aria-sort={sortable && position <= 0
            ? sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none' : undefined}
            className={clsx('rds-table__cell', column.headerClassName)} data-column-id={column.id} data-hide-below={column.hideBelow} data-divider={column.desktopDivider || undefined} data-sorted={sorted || undefined}>
            {editingColumns ? <Pill id={pillId(column.id)} className="rds-table__header-pill" size="sm" selected
              icon={canHide ? X : undefined} iconPosition={dir === 'rtl' ? 'end' : 'start'}
              aria-label={canHide ? `پنهان کردن ستون ${label}` : label} disabled={!canHide} title={label}
              onSelectedChange={selected => changeVisibility(column.id, selected)}>{label}</Pill>
            : sortable ? <button type="button" className="rds-table__sort" disabled={unavailable}
              aria-label={column.label}
              aria-description={sorted && features?.multiSort ? `اولویت ${toPersianDigits(position + 1)}، ${sorted === 'asc' ? 'صعودی' : 'نزولی'}` : undefined}
              onClick={model.getToggleSortingHandler()}><span title={typeof column.header === 'string' ? column.header : undefined}>{column.header}</span><Icon aria-hidden="true" />
              {sorted && features?.multiSort && <span aria-hidden="true">{toPersianDigits(position + 1)}</span>}
            </button> : <span className="rds-table__header-label" title={typeof column.header === 'string' ? column.header : undefined}>{column.header}</span>}
            {model.getCanResize() && column !== desktopColumns.at(-1) && <ColumnResize table={table} column={column} disabled={unavailable}
              onResize={width => resizeColumn(column, width)} />}
          </div>;
        })}
        {withEndColumn && <div role="columnheader" className="rds-table__cell rds-table__row-actions" aria-label={withTools ? 'عملیات ردیف' : 'عملیات جدول'}>
          {withSettings && <IconButton ref={editButton} appearance="ghost" intent={editingColumns ? 'brand' : 'neutral'} size="sm"
            aria-label="تنظیم جدول" title="تنظیم جدول" aria-pressed={editingColumns} onClick={() => setEditing(value => !value)}>
            <Pencil />
          </IconButton>}
        </div>}
      </div></div>}
      <div role="rowgroup" className="rds-table__body">
        {unavailable || !rows.length ? <div role="row"><div role="cell">
          {loading ? <DataLoadingState compact /> : error ? <DataErrorState compact message={error} onRetry={onRetry} /> : <DataEmptyState compact title={emptyTitle} description={emptyDescription} />}
        </div></div> : rows.map((row, index) => {
          const original = row.original;
          const disabled = Boolean(isRowDisabled?.(original));
          const checked = withCheckbox && row.getIsSelected();
          const label = rowLabel(original);
          const activate = onRowClick && !disabled ? () => onRowClick(original) : undefined;
          const expanded = row.getCanExpand() && row.getIsExpanded();
          const detailId = `${tableId}-${encodeURIComponent(row.id)}`;
          const tools = () => <>
            {row.getCanExpand() && <IconButton appearance="ghost" intent="neutral" className="rds-table__disclosure" size="sm" aria-expanded={expanded}
              aria-controls={expanded ? detailId : undefined} aria-label={`${expanded ? 'بستن' : 'نمایش'} جزئیات ${label.replace(/^باز کردن /, '')}`}
              onClick={() => row.toggleExpanded()}><VerticalAnimatedChevron expanded={expanded} size="sm" /></IconButton>}
            {!disabled && renderRowActions?.(original)}
          </>;
          return <div key={row.id} role="presentation" className="rds-table__row-pair" data-expanded={expanded || undefined}>
              <DataTableMobileCard row={original} index={index} columns={visible} withCheckbox={withCheckbox}
                checked={checked} selected={checked} disabled={disabled} onToggleCheck={() => row.toggleSelected()} onRowClick={activate}
                rowLabel={label} actions={withTools ? tools() : undefined} />
              <div role="row" aria-disabled={disabled || undefined} className="rds-table__row rds-table__grid rds-table__desktop"
                data-selected={checked || undefined} data-disabled={disabled || undefined} data-clickable={Boolean(activate) || undefined}>
                <div className="rds-table__row-backdrop" aria-hidden="true" />
                {withCheckbox && <div role="cell" className="rds-table__check"><Checkbox checked={checked} disabled={disabled}
                  onChange={value => row.toggleSelected(value)} aria-label={`انتخاب ${label.replace(/^باز کردن /, '')}`} /></div>}
                {visible.map((column, columnIndex) => {
                  const raw = column.accessor?.(original);
                  return <div key={column.id} role="cell" className={clsx('rds-table__cell', column.className)}
                    data-hide-below={column.hideBelow} data-latin={column.latin || undefined} data-divider={column.desktopDivider || undefined}>
                    <div className="rds-table__cell-value" title={raw == null ? undefined : formatCellValue(raw, column.latin)}>
                      {column.cell?.({ row: original, index }) ?? formatCellValue(raw, column.latin)}
                    </div>
                    {columnIndex === Math.max(0, activationColumn) && activate && <button type="button" className="rds-table__activate" aria-label={label} onClick={activate} />}
                  </div>;
                })}
                {withEndColumn && <div role="cell" className="rds-table__tool-actions rds-table__row-actions">{withTools && tools()}</div>}
              </div>
              {reducedMotion ? expanded && <div role="row" className="rds-table__detail">
                <div role="cell" id={detailId} className="rds-table__detail-content">{renderExpandedRow?.(original)}</div>
              </div> : <AnimatePresence initial={false}>
                {expanded && <RowDetail key={detailId} id={detailId}>{renderExpandedRow?.(original)}</RowDetail>}
              </AnimatePresence>}
          </div>;
        })}
      </div>
    </div>
    {pagination && !unavailable && rowCount > 0 && (renderPagination ? renderPagination(paginationContext)
      : <DataTablePagination page={pageIndex} pageCount={pageCount} pageSize={query.pagination.pageSize}
        totalRows={rowCount} pageSizeOptions={pageSizeOptions} onPageChange={paginationContext.setPageIndex} onPageSizeChange={paginationContext.setPageSize} />)}
  </div>;
}

export default DataTable;
