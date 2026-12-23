import { clsx } from 'clsx';
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Pencil, Plus, X } from 'lucide-react';
import { AnimatePresence, motion, useIsPresent, useMotionValue, useTransform, type Transition } from 'framer-motion';
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import type { Table } from '@tanstack/react-table';
import { VerticalAnimatedChevron } from '@/components/AnimatedChevron';
import Checkbox from '@/components/Checkbox';
import IconButton from '@/components/IconButton';
import { Pill, PillLabel } from '@/components/Pill';
import { DataFeedback } from '@/components/DataFeedback';
import { DURATION, EASING, SPACING } from '@/foundations/metrics';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useScrollbarHover } from '@/hooks/useScrollbarHover';
import { toPersianDigits } from '@/utils/persianDigits';
import { DataTableControls, minimumColumnWidth } from './DataTableControls';
import { columnInsertion, columnLabel, movedColumnOrder, type Insertion } from './DataTableColumnSettings';
import { DataTablePagination } from './DataTablePagination';
import { formatCellValue } from './formatCellValue';
import { DATA_TABLE_PAGE_SIZES, type DataTableColumn, type DataTableProps } from './types';
import { useDataTableModel } from './useDataTableModel';
import { useDataTableTooltip } from './useDataTableTooltip';

// sm and md columns both fit in the first grid layout.
const columnTier = { sm: 1, md: 1, lg: 2, xl: 3 };
const [x1, y1, x2, y2] = EASING.standard.slice('cubic-bezier('.length, -1).split(',').map(Number);
const revealTransition: Transition = {
  type: 'tween',
  duration: Number.parseFloat(DURATION.feedback) / 1000,
  ease: [x1, y1, x2, y2],
};
const collapsedReveal = { '--rds-table-reveal-progress': 0 };

function TableReveal({ className, role, children }: { className?: string; role?: 'row'; children: ReactNode }) {
  const present = useIsPresent();
  const progress = useMotionValue(1);
  const gridTemplateRows = useTransform(progress, value => `minmax(0, ${value}fr)`);
  const overflow = useTransform(progress, value => value === 1 ? 'visible' : 'clip');
  const style = { '--rds-table-reveal-progress': progress, gridTemplateRows, overflow };
  return <motion.div role={role} className={clsx('rds-table__reveal', className)} inert={!present}
    style={style}
    initial={{ ...collapsedReveal, gridTemplateRows: 'minmax(0, 0fr)', overflow: 'clip' }}
    animate={{ '--rds-table-reveal-progress': 1 }}
    exit={collapsedReveal}
    transition={revealTransition}>
    {children}
  </motion.div>;
}

const rowControlSelector = 'button, a, input, select, textarea, label, summary, [tabindex], [contenteditable], [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="combobox"], audio[controls], video[controls]';

function isRowSurfaceClick({ currentTarget, target, defaultPrevented }: MouseEvent<HTMLDivElement>) {
  if (defaultPrevented || !(target instanceof Element) || !currentTarget.contains(target)) return false;
  const control = target.closest(rowControlSelector);
  return !control || !currentTarget.contains(control);
}

type Widths = Record<string, number>;
type ResizeBaseline = { group: string; widths: Widths; sizing: Widths };

function columnsAt<T>(columns: DataTableColumn<T>[], tier: number) {
  return columns.filter(column => !column.hideBelow || columnTier[column.hideBelow] <= tier);
}

function fitColumns<T>(columns: DataTableColumn<T>[], available: number) {
  let total = columns.reduce((sum, column) => sum + minimumColumnWidth(column), 0);
  const optional = columns.filter(column => typeof column.priority === 'number')
    .reverse().sort((a, b) => Number(a.priority) - Number(b.priority));
  const hidden = new Set<DataTableColumn<T>>();
  for (const column of optional) {
    if (total <= available || hidden.size === columns.length - 1) break;
    hidden.add(column);
    total -= minimumColumnWidth(column);
  }
  return columns.filter(column => !hidden.has(column));
}

function columnGroup<T>(columns: DataTableColumn<T>[]) {
  return JSON.stringify(columns.map(column => column.id));
}

function gridTemplate<T extends object>(table: Table<T>, columns: DataTableColumn<T>[], selection: boolean, tools: boolean, baseline?: Widths, priority = false) {
  const resizing = table.options.enableColumnResizing;
  const tracks = columns.map((column, index) => {
    const minWidth = priority || column.minWidth != null || resizing ? minimumColumnWidth(column) : 0;
    const minimumWidth = `${minWidth}px`;
    if (resizing && index === columns.length - 1) return `minmax(${minimumWidth}, ${Math.max(1, column.flex ?? 1)}fr)`;
    const sized = table.getState().columnSizing[column.id] != null || column.width != null;
    const preferredWidth = sized ? table.getColumn(column.id)!.getSize() : baseline?.[column.id];
    if (preferredWidth != null) {
      if (priority) return `minmax(${minimumWidth}, ${Math.max(minWidth, preferredWidth)}px)`;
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
  const tooltips = useDataTableTooltip();
  const {
    columns, rowKey, variant = 'compact', surface = 'frame', loading = false, error, onRetry, features,
    pagination = true, pageSizeOptions = [...DATA_TABLE_PAGE_SIZES],
    rowSelection, onRowClick, getRowLabel, isRowDisabled, headingActions, filters, renderToolbar,
    renderExpandedRow, renderRowActions, renderPagination, hoverTone = 'neutral',
    emptyTitle = 'داده‌ای یافت نشد', emptyDescription, className, height, showHeader = true,
    'aria-label': ariaLabel = 'جدول داده', dir = 'rtl',
  } = props;
  const tableId = useId();
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useScrollbarHover(content);
  const header = useRef<HTMLDivElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const pendingPillFocus = useRef<{ id: string; visible: boolean } | null>(null);
  const pendingMoveFocus = useRef<string | null>(null);
  const draggedColumn = useRef<string | null>(null);
  const [dropTarget, setDropTarget] = useState<Insertion | null>(null);
  const [editing, setEditing] = useState(false);
  const [resizeBaseline, setResizeBaseline] = useState<ResizeBaseline>();
  const [tier, setTier] = useState(0);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useLayoutEffect(() => {
    const container = frame.current;
    const tableContent = content.current;
    if (!container || !tableContent) return;
    // Read the tier selected by the container queries that lay out the rows.
    const measure = () => setTier(Number(getComputedStyle(tableContent).getPropertyValue('--rds-table-column-tier')));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  const activeTier = Math.max(tier, columnTier.md);
  const { table, rows, columnsById, query, setQuery, pageIndex, pageCount, rowCount, beginLayoutEdit, saveLayoutEdit } = useDataTableModel(props);
  const sorting = table.getState().sorting;
  const showSortPriority = features?.multiSort && sorting.length > 1;
  const animateSort = showHeader && features?.sorting !== false && !props.server && !reducedMotion;
  const sortLayoutDependency = animateSort ? JSON.stringify(sorting) : undefined;
  const visible = table.getVisibleLeafColumns().map(column => columnsById.get(column.id)!);
  if (visible[0] && visible.every(column => column.hideBelow && columnTier[column.hideBelow] > columnTier.md)) {
    visible[0] = { ...visible[0], hideBelow: undefined };
  }
  const withTools = Boolean(renderExpandedRow || renderRowActions);
  const withSettings = Boolean(features?.columnVisibility || features?.columnReordering || features?.columnResizing);
  const withEndColumn = withTools || (showHeader && withSettings);
  const editingColumns = showHeader && withSettings && editing;
  const withSelection = rowSelection === 'multiple';
  const unavailable = loading || Boolean(error);
  const selectable = rows.filter(row => row.getCanSelect());
  const selectedCount = selectable.filter(row => row.getIsSelected()).length;
  const allSelected = selectable.length > 0 && selectedCount === selectable.length;
  const pageSelectionLabel = 'انتخاب همه ردیف‌های این صفحه';
  const pageSelection = (showLabel = false) => <Checkbox checked={allSelected}
    label={showLabel ? pageSelectionLabel : undefined}
    indeterminate={selectedCount > 0 && !allSelected} disabled={unavailable || !selectable.length}
    onChange={checked => table.setRowSelection(previous => {
      const next = { ...previous };
      for (const row of selectable) {
        if (checked) next[row.id] = true;
        else delete next[row.id];
      }
      return next;
    })} aria-label={pageSelectionLabel} />;
  const priority = props.responsiveMode === 'priority';
  const [budget, setBudget] = useState(Infinity);
  useLayoutEffect(() => {
    const viewport = content.current;
    const tracks = viewport?.firstElementChild;
    if (!priority || !viewport || !tracks) return;
    // The subgrid shares its technical tracks across rows. Cell padding and
    // dividers are inside the column box, so only subtract the outer tracks. The subgrid uses zero column gap.
    const measure = () => {
      const css = getComputedStyle(tracks);
      const widths = css.gridTemplateColumns.split(' ').map(value => parseFloat(value));
      const start = 1 + Number(withSelection);
      const end = widths.length - 1 - Number(withEndColumn);
      const chrome = [...widths.slice(0, start), ...widths.slice(end)].reduce((sum, px) => sum + px, 0);
      if (Number.isFinite(chrome)) setBudget(viewport.clientWidth - chrome);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    // Observe one cell per shared track, including changes to custom row actions.
    for (const selector of ['.rds-table__check', '.rds-table__row-actions']) {
      const cell = tracks.querySelector(selector);
      if (cell) observer.observe(cell);
    }
    return () => observer.disconnect();
  }, [priority, withSelection, withEndColumn, variant, showHeader, rows.length]);
  const sized = priority || Boolean(features?.columnResizing || visible.some(column => column.width != null || column.minWidth != null || table.getState().columnSizing[column.id] != null));
  const gridColumns = priority ? fitColumns(visible, budget) : columnsAt(visible, activeTier);
  const rendered = priority ? gridColumns : visible;
  const unavailableColumns = visible.filter(column => !gridColumns.includes(column));
  const canReorder = editingColumns && features?.columnReordering && gridColumns.length > 1;
  const hiddenColumns = editingColumns && features?.columnVisibility
    ? table.getAllLeafColumns().filter(column => !column.getIsVisible()) : [];
  const pillId = (id: string) => `${tableId}-pill-${encodeURIComponent(id)}`;
  const moveId = (id: string) => `${tableId}-move-${encodeURIComponent(id)}`;
  useLayoutEffect(() => {
    if (pendingMoveFocus.current) {
      document.getElementById(moveId(pendingMoveFocus.current))?.focus();
      pendingMoveFocus.current = null;
    }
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
  const clearColumnDrag = () => {
    draggedColumn.current = null;
    setDropTarget(null);
  };
  const moveHeaderWithKeyboard = (event: KeyboardEvent, id: string) => {
    if (!event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    const step = (event.key === 'ArrowRight') !== (dir === 'rtl') ? 1 : -1;
    const index = gridColumns.findIndex(column => column.id === id);
    const target = gridColumns[index + step];
    if (!target) return;
    const next = movedColumnOrder(table, id, { id: target.id, after: step > 0 });
    if (!next) return;
    pendingMoveFocus.current = id;
    table.setColumnOrder(next);
  };
  const exitEditing = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented || !editingColumns) return;
    event.stopPropagation();
    clearColumnDrag();
    saveLayoutEdit();
    setEditing(false);
    editButton.current?.focus({ preventScroll: true });
  };
  const columnSizing = table.getState().columnSizing;
  const baseline = resizeBaseline
    && Object.keys(columnSizing).length === Object.keys(resizeBaseline.sizing).length
    && Object.entries(columnSizing).every(([id, width]) => resizeBaseline.sizing[id] === width)
    ? resizeBaseline : undefined;
  const tracksAt = (tier: number) => {
    const columns = priority ? gridColumns : columnsAt(visible, tier);
    return gridTemplate(table, columns, withSelection, withEndColumn,
      features?.columnResizing && baseline?.group === columnGroup(columns) ? baseline.widths : undefined, priority);
  };
  const resizeColumn = (column: DataTableColumn<T>, width?: number) => {
    const next = { ...columnSizing };
    const group = columnGroup(gridColumns);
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
      const last = gridColumns.at(-1);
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
    setResizeBaseline(gridColumns.slice(0, -1).some(item => next[item.id] != null) ? { group, widths, sizing: next } : undefined);
    table.setColumnSizing(next);
  };
  const style = {
    height: typeof height === 'number' ? `${height}px` : height,
    '--rds-table-grid-md': tracksAt(columnTier.md),
    '--rds-table-grid-lg': tracksAt(columnTier.lg),
    '--rds-table-grid-xl': tracksAt(columnTier.xl),
  } as CSSProperties;
  const filled = height != null || /\bh-full\b/.test(className ?? '');
  const activationColumn = priority ? 0 : visible.findIndex(column => !column.hideBelow || column.hideBelow === 'sm' || column.hideBelow === 'md');
  const rowLabel = (row: T) => getRowLabel?.(row) ?? `باز کردن ${columns.map(column => column.accessor?.(row)).filter(value => value != null && value !== '').join('، ') || rowKey(row)}`;
  const toolbar = renderToolbar?.({ query, setQuery });
  const toolbarContent = toolbar && <div className="rds-table__custom-toolbar">{toolbar}</div>;
  const hiddenColumnTray = hiddenColumns.length > 0 && <div className="rds-table__hidden-columns" role="group" aria-label="ستون‌های پنهان" onKeyDown={exitEditing}>
    {hiddenColumns.map(model => {
      const column = columnsById.get(model.id)!;
      const label = columnLabel(column);
      const fits = priority || !column.hideBelow || columnTier[column.hideBelow] <= activeTier;
      return <Pill key={model.id} id={pillId(model.id)} size="sm" selected={false}
        icon={Plus} iconPosition={dir === 'rtl' ? 'start' : 'end'}
        disabled={!model.getCanHide() || !fits} aria-label={`نمایش ستون ${label}`}
        aria-description={fits ? undefined : 'این ستون در عرض فعلی نمایش داده نمی‌شود'}
        data-table-tooltip={fits ? undefined : 'این ستون در عرض فعلی نمایش داده نمی‌شود'}
        onSelectedChange={selected => changeVisibility(model.id, selected)}>{label}</Pill>;
    })}
  </div>;
  const paginationContext = {
    pageIndex, pageSize: query.pagination.pageSize, rowCount, pageCount,
    setPageIndex: (page: number) => table.setPageIndex(Math.max(0, Math.min(page, pageCount - 1))),
    setPageSize: (size: number) => {
      if (Number.isSafeInteger(size) && size > 0) table.setPagination({ pageIndex: 0, pageSize: size });
    },
  };

  return <div ref={frame} {...tooltips.handlers} className={clsx('rahino-table rds-table', className)} data-variant={variant} data-surface={surface} data-hover-tone={hoverTone}
    data-priority={priority || undefined} data-filled={filled || undefined} data-sized={sized || undefined}
    data-editing-columns={editingColumns || undefined} dir={dir} style={style}>
    <DataTableControls table={table} columnsById={columnsById} visibleColumns={visible} unavailableColumns={unavailableColumns}
      features={features} showColumnSettings={!showHeader} headingActions={headingActions} filters={filters} />
    {reducedMotion ? toolbarContent : <AnimatePresence initial={false}>
      {toolbarContent && <TableReveal key="toolbar">{toolbarContent}</TableReveal>}
    </AnimatePresence>}
    {!showHeader && tier === 0 && withSelection && features &&
      <div className="rds-table__custom-toolbar">{pageSelection(true)}</div>}
    {reducedMotion ? hiddenColumnTray : <AnimatePresence initial={false}>
      {hiddenColumnTray && <TableReveal key="hidden-columns">{hiddenColumnTray}</TableReveal>}
    </AnimatePresence>}
    <motion.div ref={content} role="table" aria-label={ariaLabel} aria-busy={loading || undefined} className="rds-table__content rds-scroll" data-scroll-size="sm" layoutScroll={animateSort}
      tabIndex={filled || sized || tier === 0 ? 0 : undefined}>
      <div role="presentation" className="rds-table__tracks">
        {showHeader && <div role="rowgroup" className="rds-table__headgroup"><div ref={header} role="row" className="rds-table__header rds-table__grid" onKeyDown={exitEditing}>
          {withSelection && <div role="columnheader" className="rds-table__check" inert={editingColumns}>{pageSelection()}</div>}
          {rendered.map(column => {
            const model = table.getColumn(column.id)!;
            const sorted = model.getIsSorted();
            const position = model.getSortIndex();
            const sortable = model.getCanSort();
            const label = columnLabel(column);
            const canHide = model.getCanHide() && gridColumns.length > 1;
            const drop = canReorder && dropTarget?.id === column.id ? (dropTarget.after ? 'after' : 'before') : undefined;
            const Icon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown;
            return <div key={column.id} role="columnheader" aria-sort={sortable && position <= 0
              ? sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none' : undefined}
              className={clsx('rds-table__cell', column.headerClassName)} data-column-id={column.id} data-hide-below={priority ? undefined : column.hideBelow}
              data-sorted={sorted || undefined} data-drop={drop}
              onDragOver={canReorder ? event => {
                if (!draggedColumn.current || draggedColumn.current === column.id) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                const target = columnInsertion(event, column.id, dir === 'rtl');
                setDropTarget(previous => previous?.id === target.id && previous.after === target.after ? previous : target);
              } : undefined}
              onDragLeave={canReorder ? event => {
                if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
                setDropTarget(previous => previous?.id === column.id ? null : previous);
              } : undefined}
              onDrop={canReorder ? event => {
                const source = draggedColumn.current;
                if (!source) return;
                event.preventDefault();
                clearColumnDrag();
                const next = movedColumnOrder(table, source, columnInsertion(event, column.id, dir === 'rtl'));
                if (next) table.setColumnOrder(next);
              } : undefined}>
              {editingColumns ? <PillLabel className="rds-table__header-pill"
                labelProps={{
                  ...{ 'data-table-tooltip': label, 'data-table-tooltip-overflow': true },
                  ...(canReorder && {
                    id: moveId(column.id), tabIndex: 0, draggable: true,
                    'aria-description': 'برای جابه‌جایی ستون، Alt و کلید جهت چپ یا راست را بزنید.',
                    onKeyDown: event => moveHeaderWithKeyboard(event, column.id),
                    onDragStart: event => {
                      draggedColumn.current = column.id;
                      event.dataTransfer.setData('text/plain', label);
                      event.dataTransfer.effectAllowed = 'move';
                    },
                    onDragEnd: clearColumnDrag,
                  }),
                }}
                action={canHide && <IconButton id={pillId(column.id)} appearance="ghost" intent="brand" size="sm"
                  aria-label={`پنهان کردن ستون ${label}`} onClick={() => changeVisibility(column.id, false)}><X /></IconButton>}>
                {label}
              </PillLabel>
              : sortable ? <button type="button" className="rds-table__sort" disabled={unavailable}
                data-table-tooltip={typeof column.header === 'string' ? column.header : undefined} data-table-tooltip-overflow
                aria-label={column.label}
                aria-description={sorted && showSortPriority ? `اولویت ${toPersianDigits(position + 1)}، ${sorted === 'asc' ? 'صعودی' : 'نزولی'}` : undefined}
                onClick={model.getToggleSortingHandler()}>
                <span data-table-tooltip-text>{column.header}</span>
                <span className="rds-table__sort-indicator" aria-hidden="true"><Icon /></span>
                {sorted && showSortPriority && <span aria-hidden="true">{toPersianDigits(position + 1)}</span>}
              </button> : <span className="rds-table__header-label" data-table-tooltip={typeof column.header === 'string' ? column.header : undefined} data-table-tooltip-overflow>{column.header}</span>}
              {column !== gridColumns.at(-1) && (editingColumns && model.getCanResize()
                ? <ColumnResize table={table} column={column} disabled={unavailable} onResize={width => resizeColumn(column, width)} />
                : <span className="rds-table__column-divider" aria-hidden="true" />)}
            </div>;
          })}
          {withEndColumn && <div role="columnheader" className="rds-table__cell rds-table__row-actions" aria-label={withTools ? 'عملیات ردیف' : 'عملیات جدول'}>
            {withSettings && <IconButton ref={editButton} appearance="ghost" intent={editingColumns ? 'brand' : 'neutral'} size="sm"
              aria-label={editingColumns ? 'ذخیره تنظیمات جدول' : 'تنظیم جدول'}
              data-table-tooltip={editingColumns ? 'ذخیره تنظیمات جدول' : 'تنظیم جدول'} aria-pressed={editingColumns}
              onClick={() => {
                clearColumnDrag();
                if (editingColumns) saveLayoutEdit();
                else beginLayoutEdit();
                setEditing(value => !value);
              }}>
              {editingColumns ? <Check /> : <Pencil />}
            </IconButton>}
          </div>}
        </div></div>}
        <div role="rowgroup" className="rds-table__body">
          {unavailable || !rows.length ? <div role="row"><div role="cell">
            {loading ? <DataFeedback loading compact /> : error ? <DataFeedback error compact message={error} onRetry={onRetry} /> : <DataFeedback compact title={emptyTitle} description={emptyDescription} />}
          </div></div> : rows.map((row, index) => {
            const original = row.original;
            const disabled = Boolean(isRowDisabled?.(original));
            const checked = row.getIsSelected();
            const selected = withSelection && !editingColumns && checked;
            const label = rowLabel(original);
            const activate = onRowClick && !disabled ? () => onRowClick(original) : undefined;
            const canExpand = row.getCanExpand();
            const expanded = canExpand && row.getIsExpanded();
            const toggleDetails = () => row.toggleExpanded();
            const onSurfaceClick = canExpand && !activate ? (event: MouseEvent<HTMLDivElement>) => {
              if (isRowSurfaceClick(event)) toggleDetails();
            } : undefined;
            const detailId = `${tableId}-${encodeURIComponent(row.id)}`;
            const tools = () => <>
              {canExpand && <IconButton appearance="ghost" intent="neutral" className="rds-table__disclosure" size="sm" aria-expanded={expanded}
                aria-controls={expanded ? detailId : undefined} aria-label={`${expanded ? 'بستن' : 'نمایش'} جزئیات ${label.replace(/^باز کردن /, '')}`}
                onClick={toggleDetails}><VerticalAnimatedChevron expanded={expanded} size="sm" /></IconButton>}
              {!disabled && renderRowActions?.(original)}
            </>;
            return <motion.div key={row.id} role="presentation" className="rds-table__row-pair" data-expanded={expanded || undefined}
              layout={animateSort ? 'position' : false} layoutDependency={sortLayoutDependency} transition={revealTransition}>
                <div className="rds-table__row-backdrop" aria-hidden="true" />
                <div role="row" aria-disabled={disabled || undefined} className="rds-table__row rds-table__grid rds-table__desktop"
                  data-selected={selected || undefined} data-disabled={disabled || undefined} data-clickable={Boolean(activate || onSurfaceClick) || undefined} onClick={onSurfaceClick}>
                  {withSelection && <div role="cell" className="rds-table__check" inert={editingColumns}><Checkbox checked={checked} disabled={disabled}
                    onChange={value => row.toggleSelected(value)} aria-label={`انتخاب ${label.replace(/^باز کردن /, '')}`} /></div>}
                  {rendered.map((column, columnIndex) => {
                    const raw = column.accessor?.(original);
                    return <div key={column.id} role="cell" className={clsx('rds-table__cell', column.className)}
                      data-hide-below={priority ? undefined : column.hideBelow} data-latin={column.latin || undefined} data-divider={column.desktopDivider || undefined}
                      data-table-tooltip={raw == null ? undefined : formatCellValue(raw, column.latin)} data-table-tooltip-overflow>
                      <div className="rds-table__cell-value" data-table-tooltip-text>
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
                  {expanded && <TableReveal key={detailId} role="row" className="rds-table__detail">
                    <div role="cell" id={detailId} className="rds-table__detail-content">{renderExpandedRow?.(original)}</div>
                  </TableReveal>}
                </AnimatePresence>}
            </motion.div>;
          })}
        </div>
      </div>
    </motion.div>
    {tooltips.popup}
    {pagination && !unavailable && rowCount > 0 && (renderPagination ? renderPagination(paginationContext)
      : <DataTablePagination page={pageIndex} pageCount={pageCount} pageSize={query.pagination.pageSize}
        totalRows={rowCount} pageSizeOptions={pageSizeOptions} onPageChange={paginationContext.setPageIndex} onPageSizeChange={paginationContext.setPageSize} />)}
  </div>;
}

export default DataTable;
