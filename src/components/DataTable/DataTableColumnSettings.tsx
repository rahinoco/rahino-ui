import { useId, useLayoutEffect, useRef, useState, type DragEvent } from 'react';
import type { Table } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import Button from '@/components/Button';
import { Pill } from '@/components/Pill';
import Select from '@/components/Select';
import { toPersianDigits } from '@/utils/persianDigits';
import type { DataTableColumn } from './types';

export type Insertion = { id: string; after: boolean };
type Undo = { type: 'visibility'; id: string; before: boolean }
  | { type: 'order'; id: string; before: string[]; after: string[] };

export function columnLabel<T>(column: DataTableColumn<T>) {
  return column.label ?? (typeof column.header === 'string' ? column.header : column.id);
}

export function movedColumnOrder<T>(table: Table<T>, source: string, target: Insertion) {
  const order = table.getAllLeafColumns().map(column => column.id);
  if (source === target.id || !order.includes(source) || !order.includes(target.id)) return;
  const next = order.filter(id => id !== source);
  const position = next.indexOf(target.id) + Number(target.after);
  if (order[position] === source) return;
  next.splice(position, 0, source);
  // Keep IDs currently absent from the schema so a controlled layout can reuse them later.
  return [...next, ...table.getState().columnOrder.filter(id => !order.includes(id))];
}

export function columnInsertion(event: DragEvent<HTMLElement>, id: string, rtl: boolean): Insertion {
  const rect = event.currentTarget.getBoundingClientRect();
  return { id, after: (event.clientX > rect.left + rect.width / 2) !== rtl };
}

export function DataTableColumnSettings<T extends object>({
  id, open, table, columnsById, visibleColumns, unavailableColumns, reordering, onClose,
}: {
  id: string;
  open: boolean;
  table: Table<T>;
  columnsById: Map<string, DataTableColumn<T>>;
  visibleColumns: DataTableColumn<T>[];
  unavailableColumns: DataTableColumn<T>[];
  reordering: boolean;
  onClose: () => void;
}) {
  const headingId = useId();
  const helpId = useId();
  const moveId = useId();
  const columnSelectId = useId();
  const pills = useRef(new Map<string, HTMLButtonElement>());
  const reorderTrigger = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const earlier = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const later = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const pendingFocus = useRef<HTMLElement | null>(null);
  const dragging = useRef<string | null>(null);
  const [reorderOpen, setReorderOpen] = useState(false);
  const [moving, setMoving] = useState<string | null>(null);
  const [insertion, setInsertion] = useState<Insertion | null>(null);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [status, setStatus] = useState('');
  const columns = table.getAllLeafColumns();
  const order = columns.map(column => column.id);
  const movingIndex = Math.max(0, moving == null ? -1 : order.indexOf(moving));
  const configuredOrder = table.getState().columnOrder;
  const canReorder = reordering && columns.length > 1;
  const label = (columnId: string) => columnLabel(columnsById.get(columnId)!);

  useLayoutEffect(() => {
    if (!open) {
      setReorderOpen(false);
      setMoving(null);
      setStatus('');
      dragging.current = null;
      setInsertion(null);
    }
  }, [open]);

  useLayoutEffect(() => {
    if (open && reorderOpen && canReorder) document.getElementById(columnSelectId)?.focus();
  }, [open, reorderOpen, canReorder, columnSelectId]);

  useLayoutEffect(() => {
    pendingFocus.current?.focus();
    pendingFocus.current = null;
  });

  function move(source: string, target: Insertion) {
    const after = movedColumnOrder(table, source, target);
    if (!after) return;
    setUndo({ type: 'order', id: source, before: configuredOrder, after });
    table.setColumnOrder(after);
    setStatus(`${label(source)} به جایگاه ${toPersianDigits(after.indexOf(source) + 1)} منتقل شد.`);
  }

  function moveOne(step: -1 | 1) {
    const target = movingIndex + step;
    if (target < 0 || target >= order.length) return;
    const source = order[movingIndex];
    setMoving(source);
    if (target === 0) pendingFocus.current = later.current;
    if (target === order.length - 1) pendingFocus.current = earlier.current;
    move(source, { id: order[target], after: step > 0 });
  }

  function insertionAt(event: DragEvent<HTMLLIElement>, columnId: string): Insertion {
    return columnInsertion(event, columnId, table.options.columnResizeDirection === 'rtl');
  }

  function dragOver(event: DragEvent<HTMLLIElement>, columnId: string) {
    if (!dragging.current || dragging.current === columnId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const target = insertionAt(event, columnId);
    setInsertion(previous => previous?.id === columnId && previous.after === target.after ? previous : target);
  }

  const undoColumn = undo?.type === 'visibility' ? table.getColumn(undo.id) : undefined;
  const canUndo = undo?.type === 'order'
    ? canReorder && configuredOrder.length === undo.after.length && configuredOrder.every((columnId, index) => columnId === undo.after[index])
    : undo?.type === 'visibility' && undoColumn?.getCanHide() && undoColumn.getIsVisible() !== undo.before
      && (undo.before || visibleColumns.length > 1);

  function undoChange() {
    if (!undo || !canUndo) return;
    if (undo.type === 'order') table.setColumnOrder(undo.before);
    else undoColumn?.toggleVisibility(undo.before);
    pendingFocus.current = pills.current.get(undo.id) ?? null;
    setUndo(null);
    setStatus('آخرین تغییر ستون‌ها بازگردانده شد.');
  }

  return <div id={id} hidden={!open}>
    {open && <section className="rds-table__visibility" aria-labelledby={headingId} onKeyDown={event => {
      if (event.key !== 'Escape' || dragging.current) return;
      event.stopPropagation();
      if (reorderOpen) {
        reorderTrigger.current?.focus();
        setReorderOpen(false);
      } else onClose();
    }}>
      <div className="rds-table__settings-heading">
        <strong id={headingId}>چیدمان ستون‌ها</strong>
        <span>{toPersianDigits(visibleColumns.length)} از {toPersianDigits(columns.length)} برای نمایش</span>
      </div>
      <p id={helpId} className="rds-table__settings-help">
        {table.options.enableHiding && 'برای نمایش یا پنهان کردن ستون، نام آن را انتخاب کنید.'}
        {table.options.enableHiding && canReorder && ' '}
        {canReorder && 'برای جابه‌جایی، ستون را بکشید یا «تغییر ترتیب» را انتخاب کنید.'}
      </p>
      <ol role="list" className="rds-table__column-list rds-scroll rds-scroll-sm" aria-label="ترتیب ستون‌ها" aria-describedby={helpId}>
        {columns.map(column => {
          const columnId = column.id;
          const selected = column.getIsVisible();
          const canHide = column.getCanHide();
          const last = selected && visibleColumns.length === 1;
          const drop = insertion?.id === columnId ? (insertion.after ? 'after' : 'before') : undefined;
          return <li key={columnId} className="rds-table__column-item" data-drop={drop} onDragOver={event => dragOver(event, columnId)}
            onDragLeave={event => {
              if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
              setInsertion(previous => previous?.id === columnId ? null : previous);
            }}
            onDrop={event => {
              const source = dragging.current;
              if (!source || source === columnId) return;
              event.preventDefault();
              dragging.current = null;
              setInsertion(null);
              pendingFocus.current = pills.current.get(source) ?? null;
              move(source, insertionAt(event, columnId));
            }}>
            <Pill ref={node => { if (node) pills.current.set(columnId, node); else pills.current.delete(columnId); }}
              size="sm" selected={selected} draggable={canReorder} aria-label={`نمایش ستون ${label(columnId)}`}
              icon={selected ? undefined : Plus} iconPosition={table.options.columnResizeDirection === 'rtl' ? 'start' : 'end'}
              aria-disabled={!canHide || last || undefined}
              aria-description={!canHide ? 'نمایش این ستون قابل تغییر نیست.' : last ? 'دست‌کم یک ستون باید برای نمایش انتخاب شود.' : undefined}
              onSelectedChange={next => {
                setUndo({ type: 'visibility', id: columnId, before: selected });
                column.toggleVisibility(next);
                setStatus(`${label(columnId)} ${next ? 'برای نمایش انتخاب شد.' : 'پنهان شد.'}`);
              }}
              onDragStart={event => {
                if (!canReorder) return;
                dragging.current = columnId;
                event.dataTransfer.setData('text/plain', label(columnId));
                event.dataTransfer.effectAllowed = 'move';
              }}
              onDragEnd={() => { dragging.current = null; setInsertion(null); }}>{label(columnId)}</Pill>
            {selected && !canHide && table.options.enableHiding && <span className="rds-table__column-note">همیشه نمایان</span>}
            {selected && canHide && last && <span className="rds-table__column-note">دست‌کم یک ستون</span>}
          </li>;
        })}
      </ol>
      {unavailableColumns.length > 0 && <p className="rds-table__settings-help">
        {unavailableColumns.map(columnLabel).join('، ')} در این عرض {unavailableColumns.length === 1 ? 'نمایش داده نمی‌شود.' : 'نمایش داده نمی‌شوند.'}
      </p>}
      <div className="rds-table__column-feedback">
        <p role="status" aria-atomic="true">{status}</p>
        <div className="rds-table__column-commands">
          {canReorder && <Button ref={reorderTrigger} size="sm" appearance="ghost" aria-expanded={reorderOpen} aria-controls={moveId}
            onClick={() => setReorderOpen(previous => !previous)}>تغییر ترتیب</Button>}
          {canUndo && <Button size="sm" appearance="ghost" onClick={undoChange}>واگرد</Button>}
        </div>
      </div>
      {canReorder && <div id={moveId} hidden={!reorderOpen}>
        {reorderOpen && <div className="rds-table__column-actions" role="group" aria-label="تغییر ترتیب ستون‌ها">
          <Select id={columnSelectId} label="ستون برای جابه‌جایی" searchable={false} controlSize="sm"
            value={order[movingIndex]} onChange={setMoving} options={order.map(columnId => ({ value: columnId, label: label(columnId) }))} />
          <Button ref={earlier} size="sm" appearance="soft" disabled={movingIndex === 0} onClick={() => moveOne(-1)}>یک جایگاه جلوتر</Button>
          <Button ref={later} size="sm" appearance="soft" disabled={movingIndex === order.length - 1} onClick={() => moveOne(1)}>یک جایگاه عقب‌تر</Button>
        </div>}
      </div>}
    </section>}
  </div>;
}
