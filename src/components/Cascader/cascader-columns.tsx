// Adapted from ReUI Radix Cascader under MIT. See LICENSE.txt.
import { columnSize } from './surface';
import Button from '../Button';

import * as React from 'react';
import { useCascaderActions, useCascaderState } from './cascader-context';
import type { CascaderColumn } from './cascader-context';
import { CascaderItem, getCascaderMoreProps } from './cascader-item';
import { CASCADER_ROOT_KEY, focusCascaderHome, warnCascaderOnce } from './cascader-lib';
import { Combobox as ComboboxPrimitive } from '@base-ui/react';

import { ScrollArea } from './surface';
import { Spinner } from '../Button/buttonShared';

export interface CascaderColumnsProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** Width of each column. */
  columnWidth?: number | string;

  maxHeight?: number | string;
  /** Replaces the default panel; the seam a windowed column plugs into. */
  children?: (column: CascaderColumn) => React.ReactNode;
}

/**
 * Miller columns: the open trail side by side, one panel per level. Only the
 * DEEPEST column is a real listbox (Base UI owns exactly one list); the trail
 * behind is plain buttons, which keeps one state machine instead of a second,
 * 2D one. `CascaderInput` moves between columns with ArrowLeft/ArrowRight.
 */
function CascaderColumns({
  className,
  columnWidth = columnSize,
  maxHeight: maxHeightProp,
  children,
  ...props
}: CascaderColumnsProps) {
  const { maxHeight, mode, labels } = useCascaderActions();
  const { columns } = useCascaderState();

  React.useEffect(() => {
    if ((import.meta as ImportMeta & { env?: { MODE: string } }).env?.MODE === 'production') return;
    if (mode === 'columns') return;
    warnCascaderOnce(
      `columns-outside-columns-mode:${mode}`,
      `\`CascaderColumns\` renders nothing in \`mode="${mode}"\`, so \`columnWidth\` and everything else on it does nothing. Set \`mode="columns"\` on the root, or render \`CascaderList\` instead.`,
    );
  }, [mode]);

  if (mode !== 'columns') return null;

  const height = maxHeightProp ?? maxHeight;
  const toCss = (value: number | string) => (typeof value === 'number' ? `${value}px` : value);

  return (
    <div
      data-slot="cascader-columns"
      role="group"
      aria-label={labels.columnsLabel}
      style={
        {
          '--cascader-column-width': toCss(columnWidth),

          ...(height != null ? { '--cascader-max-height': toCss(height) } : null),
        } as React.CSSProperties
      }
      className={['rds-scroll rds-scroll-sm', className].filter(Boolean).join(' ')}
      {...props}
    >
      {columns.map((column) =>
        children ? (
          <React.Fragment key={column.depth}>{children(column)}</React.Fragment>
        ) : (
          <CascaderColumnPanel key={column.depth} column={column} />
        ),
      )}
    </div>
  );
}

export interface CascaderColumnPanelProps {
  column: CascaderColumn;
  /** Replaces the panel's rows; the empty state still wins on an empty column. */
  children?: React.ReactNode;
  /** Containing block for the windowed column's absolutely positioned rows. */
  virtualized?: boolean;
}

function CascaderColumnPanel({ column, children, virtualized }: CascaderColumnPanelProps) {
  const { labels, baseId, isBranch, isSelectable, isSelected, isIndeterminate, retryLevel, searchScope } =
    useCascaderActions();
  const { loadStates, deepResults } = useCascaderState();

  const bounds = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const pane = bounds.current;
    const strip = pane?.parentElement;
    if (!column.active || !strip) return;
    const reveal = () => {
      const rtl = getComputedStyle(strip).direction === 'rtl';
      strip.scrollLeft = (rtl ? -1 : 1) * (strip.scrollWidth - strip.clientWidth);
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [column.active, column.depth]);

  const columnKey = column.parent?.value ?? CASCADER_ROOT_KEY;
  const loadState = loadStates.get(columnKey);

  let emptyBody: React.ReactNode = labels.empty;
  if (loadState?.error) {
    emptyBody = (
      <>
        {labels.error}{' '}
        <Button
          size="sm"
          appearance="ghost"
          type="button"
          data-slot="cascader-retry"
          onClick={(event) => {
            focusCascaderHome(event.currentTarget);
            retryLevel(columnKey);
          }}
        >
          {labels.retry}
        </Button>
      </>
    );
  } else if (loadState?.loading) {
    emptyBody = (
      <span>
        <Spinner />
        {labels.loading}
      </span>
    );
  }

  const rows =
    column.items.length === 0 ? (
      <p
        data-slot="cascader-column-empty"
        data-state={loadState?.error ? 'error' : loadState?.loading ? 'loading' : 'empty'}
      >
        {emptyBody}
      </p>
    ) : (
      (children ??
      column.items.map((node, i) => {
        const open = node.value === column.activeValue;
        return (
          <CascaderItem
            key={node.value}
            node={node}
            as={column.active ? 'option' : 'button'}
            depth={column.depth}
            branch={isBranch(node)}
            selectable={isSelectable(node)}
            selected={isSelected(node)}
            indeterminate={isIndeterminate(node)}
            {...getCascaderMoreProps(node, loadStates)}
            data-open={open || undefined}
            data-trail={open || undefined}

            {...(column.active
              ? {
                  'aria-setsize': column.items.length,
                  'aria-posinset': i + 1,
                }
              : null)}
            {...(!column.active && open
              ? {
                  'aria-expanded': true,
                  'aria-controls': `${baseId}-column-${column.depth + 1}`,
                }
              : null)}
          />
        );
      }))
    );

  const shared = {
    'data-slot': 'cascader-column',
    'data-active': column.active || undefined,
    'data-depth': column.depth,

    id: `${baseId}-column-${column.depth}`,

    'aria-label':
      column.active && searchScope === 'global' && deepResults
        ? labels.rootLevel
        : (column.parent?.label ?? labels.rootLevel),

    ...(virtualized ? { 'data-virtualized': true } : null),
  };

  const body = column.active ? (
    <ComboboxPrimitive.List {...shared}>{rows}</ComboboxPrimitive.List>
  ) : (
    <div {...shared} role="group">
      {rows}
    </div>
  );

  return (
    <div
      ref={bounds}
      data-slot="cascader-column-bounds"
      data-active={column.active || undefined}
      data-depth={column.depth}
    >
      <ScrollArea>{body}</ScrollArea>
    </div>
  );
}

export { CascaderColumnPanel, CascaderColumns };
