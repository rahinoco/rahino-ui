// Adapted from ReUI Radix Cascader under MIT. See LICENSE.txt.
import { indentSize } from './surface';
import { DURATION } from '../../foundations/metrics';
import { CheckboxMark } from '../Checkbox/Checkbox';

import * as React from 'react';
import { useCascaderActions, useCascaderRender, useCascaderState } from './cascader-context';
import { getCascaderCount, getCascaderMoreParent, getCascaderPath, isCascaderMoreNode } from './cascader-lib';
import type { CascaderLoadState, CascaderNode } from './cascader-types';
import { Combobox as ComboboxPrimitive } from '@base-ui/react';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';

import { Spinner } from '../Button/buttonShared';
import { VerticalAnimatedChevron, HorizontalAnimatedChevron } from '../AnimatedChevron';
import { CheckIcon, RotateCwIcon } from 'lucide-react';

type VetoableEvent = { preventBaseUIHandler?: () => void };

/** A row press. The veto hook is optional: an `as="button"` row is outside Base
 *  UI's listbox and gets a plain React event. */
export type CascaderRowEvent = React.MouseEvent<HTMLElement> & VetoableEvent;

const CASCADER_HOVER_EXPAND_DELAY = parseFloat(DURATION.feedback);

export interface CascaderItemProps extends Omit<
  ComboboxPrimitive.Item.Props,
  'value' | 'children' | 'className' | 'style' | 'onClick' | 'onMouseUp'
> {
  /** No state callback: the row merges `className` and `style` itself. */
  className?: string;
  style?: React.CSSProperties;
  onClick?: (event: CascaderRowEvent) => void;
  onMouseUp?: (event: CascaderRowEvent) => void;
  node: CascaderNode;
  /** Explicit render index. Required while virtualized and DELIBERATELY IGNORED
   *  otherwise: it self-registers the row and breaks `aria-activedescendant`. */
  index?: number;
  /** Indentation depth. Drives `--cascader-indent` in tree mode. */
  depth?: number;
  /** Renders the ancestor chain under the label, for deep and global search. */
  showPath?: boolean;
  /** `option` renders a real `Combobox.Item`; `button` renders identical markup
   *  outside the listbox, for the ancestor columns in columns mode. */
  as?: 'option' | 'button';
  /** Tree mode: this row is an expanded branch. */
  expanded?: boolean;
  /** Indent each depth by this many pixels. Tree mode only. */
  indent?: number;
  /** Whether the node has children. Defaults to the cascader's own answer, as do
   *  the three below: callers pass them because they already hold the level,
   *  which keeps a memoised row off the volatile context. */
  branch?: boolean;
  /** Whether the node may be committed. Defaults to the cascader's own answer. */
  selectable?: boolean;
  /** Whether the node is currently selected. Defaults to the cascader's answer. */
  selected?: boolean;
  /** Some but not all of the loaded subtree selected. `cascade` only. */
  indeterminate?: boolean;
  /** Selected nodes below this one, at any depth. Drives the trailing count. */
  selectedCount?: number;
  /** Paging row only: a request for this level is in flight. */
  loading?: boolean;
  /** Paging row only: this level's last request failed. */
  error?: boolean;
  /** Branch row only: this node's OWN children are being fetched. The chevron
   *  (or, in tree mode, the expander) becomes a spinner IN PLACE, in the same
   *  16px box: no skeleton row appears below, nothing reflows. */
  childrenLoading?: boolean;
  /** Branch row only: the last fetch of this node's children failed. The same
   *  box becomes the retry. The press path is unchanged: it goes through
   *  `navigate`, which refires the failed level rather than moving. */
  childrenError?: boolean;
  children?: React.ReactNode;
}

/** One row. Branch presses navigate instead of selecting, vetoed here with
 *  `preventBaseUIHandler()` on `onClick` (Enter too) and on `onMouseUp`. */
const CascaderItem = React.memo(function CascaderItem({
  node,
  index,
  depth,
  showPath = false,
  as = 'option',
  expanded,
  indent = indentSize,
  branch: branchProp,
  selectable: selectableProp,
  selected: selectedProp,
  indeterminate: indeterminateProp,
  selectedCount: selectedCountProp,
  loading,
  error,
  childrenLoading = false,
  childrenError = false,
  className,
  children,
  onClick,
  onMouseUp,
  style,
  ...props
}: CascaderItemProps) {
  const {
    index: treeIndex,
    mode,
    labels,
    isBranch,
    isSelectable,
    isDisabled,
    isSelected,
    isIndeterminate,
    selectedDescendantCount,
    multiple,
    branchesSelectable,
    indicator: indicatorEnabled,
    expandTrigger = 'click',
    navigate,
    navigateAt,
    toggleExpanded,
    commit,
    getState,
    virtualized,
    loadMore,
    retryLevel,
  } = useCascaderActions();

  const { renderItem, renderLabel } = useCascaderRender();

  const branch = branchProp ?? isBranch(node);
  const selectable = selectableProp ?? isSelectable(node);

  const disabled = isDisabled(node);
  const selected = selectedProp ?? isSelected(node);

  const indeterminate = !selected && (indeterminateProp ?? isIndeterminate(node));
  const count = branch ? getCascaderCount(treeIndex, node) : 0;
  const nodeDepth = depth ?? treeIndex.depthOf.get(node.value) ?? 0;

  const selectedDescendants = branch ? (selectedCountProp ?? selectedDescendantCount(node)) : 0;

  const showsSelectedCount = multiple && selectedDescendants > 0;
  const trailingCount = showsSelectedCount ? selectedDescendants : count;

  const showCount = trailingCount > 0;

  const leadingCheckbox = mode === 'tree' && multiple;

  const showsIndicator = indicatorEnabled || multiple;

  const veto = React.useCallback((event: VetoableEvent) => {
    event.preventBaseUIHandler?.();
  }, []);

  const handleClick = React.useCallback(
    (event: CascaderRowEvent) => {
      onClick?.(event);
      if (disabled) return;
      if (branch && !selectable) {
        veto(event);
        navigate(node);
      }
    },
    [onClick, node, disabled, branch, selectable, veto, navigate],
  );

  const handleMouseUp = React.useCallback(
    (event: CascaderRowEvent) => {
      onMouseUp?.(event);
      if (disabled) return;
      if (branch && !selectable) veto(event);
    },
    [onMouseUp, disabled, branch, selectable, veto],
  );

  const handleExpanderClick = React.useCallback(
    (event: CascaderRowEvent) => {
      event.stopPropagation();
      veto(event);
      if (expanded) {
        if (!disabled || getState().expanded.has(node.value)) {
          toggleExpanded(node.value);
        }
      } else if (!disabled) navigate(node);
    },
    [veto, node, disabled, expanded, getState, toggleExpanded, navigate],
  );

  const handleExpanderMouseUp = React.useCallback(
    (event: CascaderRowEvent) => {
      event.stopPropagation();
      veto(event);
    },
    [veto],
  );

  const handleChevronClick = React.useCallback(
    (event: CascaderRowEvent) => {
      event.stopPropagation();
      veto(event);
      if (disabled) return;

      if (as === 'button') navigateAt(node, depth ?? 0);
      else navigate(node);
    },
    [veto, node, disabled, as, navigateAt, depth, navigate],
  );

  const handleChevronMouseUp = React.useCallback((event: CascaderRowEvent) => veto(event), [veto]);

  const handleButtonMouseDown = React.useCallback((event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
  }, []);

  const handleButtonClick = React.useCallback(
    (event: CascaderRowEvent) => {
      onClick?.(event);
      if (disabled) return;
      if (branch && !selectable) {
        navigateAt(node, depth ?? 0);
        return;
      }
      if (selectable) commit(node);
    },
    [onClick, node, disabled, branch, selectable, navigateAt, depth, commit],
  );

  const handleMoreClick = React.useCallback(
    (event: CascaderRowEvent) => {
      onClick?.(event);
      veto(event);
      const parent = getCascaderMoreParent(node);
      if (parent == null) return;
      if (error) retryLevel(parent);
      else if (!loading) loadMore(parent);
    },
    [onClick, veto, node, error, loading, retryLevel, loadMore],
  );

  const hoverNavigates =
    expandTrigger === 'hover' && mode === 'columns' && as === 'option' && branch && !disabled;
  const hoverTimerRef = React.useRef<number | null>(null);

  const cancelHoverNavigate = React.useCallback(() => {
    if (hoverTimerRef.current == null) return;
    window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = null;
  }, []);

  const handleHoverPointerEnter = React.useCallback(() => {
    cancelHoverNavigate();
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      navigate(node);
    }, CASCADER_HOVER_EXPAND_DELAY);
  }, [cancelHoverNavigate, navigate, node]);

  React.useEffect(() => {
    if (!hoverNavigates) cancelHoverNavigate();
  }, [hoverNavigates, cancelHoverNavigate]);
  React.useEffect(() => cancelHoverNavigate, [cancelHoverNavigate]);

  if (isCascaderMoreNode(node)) {
    const text = error
      ? labels.error
      : loading
        ? node.count
          ? labels.loadingMore
          : labels.loading
        : labels.loadMore;

    const moreStyle =
      mode === 'tree' && nodeDepth > 0
        ? ({
            ...style,
            '--cascader-indent': `${nodeDepth * indent}px`,
          } as React.CSSProperties)
        : style;

    const moreShared = {
      'data-slot': 'cascader-item',
      'data-more': '',
      'data-state': error ? 'error' : loading ? 'loading' : 'idle',
      'data-depth': nodeDepth,
      style: moreStyle,
      className,
    };

    const moreBody = children ?? (
      <>
        {loading ? <Spinner /> : null}
        <span>{text}</span>

        {error ? <span>{labels.retry}</span> : null}
      </>
    );

    if (as === 'button') {
      const buttonProps = { ...(props as React.ComponentProps<'button'>) };
      delete buttonProps['aria-setsize'];
      delete buttonProps['aria-posinset'];
      delete buttonProps['aria-level'];

      return (
        <button type="button" {...moreShared} tabIndex={-1} onClick={handleMoreClick} {...buttonProps}>
          {moreBody}
        </button>
      );
    }

    return (
      <ComboboxPrimitive.Item
        {...moreShared}
        value={node}
        {...(virtualized && index != null ? { index } : null)}
        {...(mode === 'tree' ? { role: 'treeitem' as const, 'aria-level': nodeDepth + 1 } : null)}
        onClick={handleMoreClick}
        onMouseUp={veto}
        {...props}
      >
        {moreBody}
      </ComboboxPrimitive.Item>
    );
  }

  const itemState = {
    branch,
    selected,
    disabled,
    depth: nodeDepth,
    count,
    path: showPath ? getCascaderPath(treeIndex, node.value).slice(0, -1) : [],
  };

  const custom = renderItem?.(node, itemState);
  const customLabel = renderLabel?.(node, itemState);

  const srDetails = [
    branch ? labels.itemCount(count) : null,
    showsSelectedCount ? labels.selectedCount(selectedDescendants) : null,
    branch && mode !== 'tree' ? labels.branchAffordance : null,
    as === 'button' && selected ? labels.selectedState : null,

    as === 'button' && indeterminate ? labels.partiallySelectedState : null,
  ]
    .filter(Boolean)
    .map((detail) => `, ${detail}`)
    .join('');

  const checkbox = (
    <span
      className="rds-checkbox"
      data-slot="cascader-item-checkbox"
      aria-hidden="true"
      data-selected={selected || indeterminate || undefined}
    >
      <CheckboxMark checked={selected} indeterminate={indeterminate} />
    </span>
  );
  const indicator = (
    <>{multiple ? checkbox : <CheckIcon aria-hidden="true" data-slot="cascader-item-check" />}</>
  );

  const body = custom ?? children ?? (
    <>
      {mode === 'tree' && branch ? (
        <span
          data-slot="cascader-item-expander"
          aria-hidden="true"
          data-state={childrenError ? 'error' : childrenLoading ? 'loading' : 'idle'}
          onClick={handleExpanderClick}
          onMouseUp={handleExpanderMouseUp}
        >
          {childrenLoading ? (
            <Spinner />
          ) : childrenError ? (
            <RotateCwIcon aria-hidden="true" />
          ) : (
            <VerticalAnimatedChevron expanded={!!expanded} size="sm" />
          )}
        </span>
      ) : mode === 'tree' ? (
        <span data-slot="cascader-item-expander-spacer" aria-hidden="true" />
      ) : null}

      {leadingCheckbox ? (
        selectable ? (
          checkbox
        ) : (
          <span data-slot="cascader-item-checkbox-spacer" aria-hidden="true" />
        )
      ) : null}

      {node.icon ? <span data-slot="cascader-item-icon">{node.icon}</span> : null}

      <span className="rds-cascader-copy">
        {customLabel ?? (
          <>
            <span>{node.label}</span>
            {node.description ? <span data-slot="cascader-item-description">{node.description}</span> : null}
          </>
        )}
        {showPath ? <CascaderItemPath node={node} /> : null}
      </span>

      {srDetails ? (
        <span data-slot="cascader-item-details" className="rds-cascader-hidden">
          {srDetails}
        </span>
      ) : null}

      {branch && mode !== 'tree' ? (
        <span data-slot="cascader-item-trailing" aria-hidden="true">
          {showCount ? (
            <span
              data-slot="cascader-item-count"

              {...(showsSelectedCount ? { 'data-selected-count': '' } : null)}
            >
              {trailingCount}
            </span>
          ) : null}

          <span
            data-slot="cascader-item-chevron"
            data-state={childrenError ? 'error' : childrenLoading ? 'loading' : 'idle'}
            onClick={selectable ? handleChevronClick : undefined}
            onMouseUp={selectable ? handleChevronMouseUp : undefined}
            onMouseDown={as === 'button' ? handleButtonMouseDown : undefined}
          >
            {childrenLoading ? (
              <Spinner />
            ) : childrenError ? (
              <RotateCwIcon aria-hidden="true" />
            ) : (
              <HorizontalAnimatedChevron expanded={props['aria-expanded'] === true} size="sm" />
            )}
          </span>
        </span>
      ) : null}

      {branch && mode === 'tree' && showCount ? (
        <span
          data-slot="cascader-item-count"
          {...(showsSelectedCount ? { 'data-selected-count': '' } : null)}
          aria-hidden="true"
        >
          {trailingCount}
        </span>
      ) : null}

      {selectable && !leadingCheckbox && showsIndicator ? (
        as === 'button' ? (
          (multiple || selected) && <span data-slot="cascader-item-indicator">{indicator}</span>
        ) : (
          <ComboboxPrimitive.ItemIndicator
            keepMounted={multiple || indeterminate}
            render={<span data-slot="cascader-item-indicator" />}
          >
            {indicator}
          </ComboboxPrimitive.ItemIndicator>
        )
      ) : null}
    </>
  );

  const rowStyle =
    mode === 'tree' && nodeDepth > 0
      ? ({
          ...style,
          '--cascader-indent': `${nodeDepth * indent}px`,
        } as React.CSSProperties)
      : style;

  const shared = {
    'data-slot': 'cascader-item',
    'data-branch': branch || undefined,
    'data-selected': selected || undefined,
    'data-indeterminate': indeterminate || undefined,
    'data-depth': nodeDepth,
    'data-expanded': expanded || undefined,

    style: rowStyle,
    className,
  };

  if (as === 'button') {
    const buttonProps = { ...(props as React.ComponentProps<'button'>) };

    delete buttonProps['aria-setsize'];
    delete buttonProps['aria-posinset'];
    delete buttonProps['aria-level'];

    return (
      <button
        type="button"
        {...shared}
        tabIndex={-1}
        disabled={disabled}
        aria-disabled={disabled || undefined}
        onClick={handleButtonClick}
        onMouseDown={handleButtonMouseDown}
        {...buttonProps}
      >
        {body}
      </button>
    );
  }

  return (
    <ComboboxPrimitive.Item
      {...shared}
      value={node}

      {...(virtualized && index != null ? { index } : null)}
      disabled={disabled}

      {...(mode === 'tree'
        ? {
            role: 'treeitem' as const,
            'aria-level': nodeDepth + 1,
            ...(branch ? { 'aria-expanded': !!expanded } : null),
          }
        : branch
          ? { 'aria-haspopup': 'listbox' as const }
          : null)}

      {...(indeterminate ? { 'aria-checked': 'mixed' as const } : null)}
      {...(hoverNavigates
        ? {
            onPointerEnter: handleHoverPointerEnter,
            onPointerLeave: cancelHoverNavigate,
          }
        : null)}
      onClick={handleClick}
      onMouseUp={handleMouseUp}
      {...props}
    >
      {body}
    </ComboboxPrimitive.Item>
  );
});

/** Ancestor chain under a deep or global hit: "Name" alone is ambiguous. */
function CascaderItemPath({ node }: { node: CascaderNode }) {
  const { index, labels } = useCascaderActions();
  const ancestors = getCascaderPath(index, node.value).slice(0, -1);
  if (!ancestors.length) return null;

  return (
    <span data-slot="cascader-item-path">
      {ancestors.map((ancestor, i) => (
        <React.Fragment key={ancestor.value}>
          {i > 0 ? <span aria-hidden="true">{labels.pathSeparator}</span> : null}
          <span>{ancestor.label}</span>
        </React.Fragment>
      ))}
    </span>
  );
}

/** Every load-derived prop a row needs. A PAGING row reports the level it
 *  belongs to, a BRANCH row the level it OWNS; mutually exclusive, so one call
 *  answers both. Exported because a memoised row cannot read them itself. */
export function getCascaderMoreProps(
  node: CascaderNode,
  loadStates: ReadonlyMap<string, CascaderLoadState>,
): {
  loading: boolean;
  error: boolean;
  childrenLoading: boolean;
  childrenError: boolean;
} {
  const parent = getCascaderMoreParent(node);
  if (parent == null) {
    const own = loadStates.get(node.value);
    return {
      loading: false,
      error: false,
      childrenLoading: !!own?.loading,
      childrenError: !!own?.error,
    };
  }
  const state = loadStates.get(parent);
  return {
    loading: !!state?.loading,
    error: !!state?.error,
    childrenLoading: false,
    childrenError: false,
  };
}

export interface CascaderItemsProps {
  /** Replaces the default row for every item. */
  children?: (node: CascaderNode, index: number) => React.ReactNode;
}

/** Whatever the active view is: the current level, the deepest column, or the
 *  flattened tree rows. Lives here so `cascader.tsx` never imports a row
 *  component, which would cycle with the context. `index` is deliberately not
 *  passed; see `CascaderItemProps`. */
function CascaderItems({ children }: CascaderItemsProps) {
  const { mode, isBranch, isSelectable, isSelected, isIndeterminate } = useCascaderActions();
  const { renderedItems, deepResults, treeRows, loadStates } = useCascaderState();
  const showPath = deepResults !== null;

  if (mode === 'tree') {
    return (
      <>
        {treeRows.map((row, i) =>
          children ? (
            <React.Fragment key={row.node.value}>{children(row.node, i)}</React.Fragment>
          ) : (
            <CascaderItem
              key={row.node.value}
              node={row.node}
              depth={row.depth}
              expanded={row.expanded}
              branch={row.branch}
              selectable={isSelectable(row.node)}
              selected={isSelected(row.node)}
              indeterminate={isIndeterminate(row.node)}
              {...getCascaderMoreProps(row.node, loadStates)}
              aria-setsize={row.setSize}
              aria-posinset={row.posInSet}
            />
          ),
        )}
      </>
    );
  }

  return (
    <>
      {renderedItems.map((node, i) =>
        children ? (
          <React.Fragment key={node.value}>{children(node, i)}</React.Fragment>
        ) : (
          <CascaderItem
            key={node.value}
            node={node}
            showPath={showPath}
            branch={isBranch(node)}
            selectable={isSelectable(node)}
            selected={isSelected(node)}
            indeterminate={isIndeterminate(node)}
            {...getCascaderMoreProps(node, loadStates)}
            aria-setsize={renderedItems.length}
            aria-posinset={i + 1}
          />
        ),
      )}
    </>
  );
}

const CascaderGroupContext = React.createContext(false);

export interface CascaderGroupProps extends Omit<ComboboxPrimitive.Group.Props, 'className'> {
  /** Base UI also accepts a state callback here; the group has no state. */
  className?: string;
}

/** A run of related rows, named by the `CascaderLabel` inside it: the group is
 *  `role="group"` and Base UI points its `aria-labelledby` at the label, where a
 *  heading alone inside a listbox is dropped from the accessibility tree.
 *  Grouping is composition, not data: `CascaderItems` renders one flat run per
 *  level, so its indices line up with `listRef`. */
function CascaderGroup({ className, ...props }: CascaderGroupProps) {
  return (
    <CascaderGroupContext.Provider value={true}>
      <ComboboxPrimitive.Group data-slot="cascader-group" className={className} {...props} />
    </CascaderGroupContext.Provider>
  );
}

export interface CascaderLabelProps extends Omit<ComboboxPrimitive.GroupLabel.Props, 'className' | 'style'> {
  /** No state callback; outside a group this is not a Base UI part at all. */
  className?: string;
  style?: React.CSSProperties;
}

/** Inside a group: the real thing, with the id association Base UI wires up. */
function CascaderGroupLabel({ className, ...props }: CascaderLabelProps) {
  return <ComboboxPrimitive.GroupLabel data-slot="cascader-label" className={className} {...props} />;
}

function CascaderPlainLabel({ className, ...props }: CascaderLabelProps) {
  const defaultProps = {
    'data-slot': 'cascader-label',
    className,
  };

  return useRender({
    defaultTagName: 'div',
    render: props.render,
    props: mergeProps<'div'>(defaultProps, props),
  });
}

/** A heading. Inside `CascaderGroup` it is the group's accessible name; outside
 *  one (the footer flyout is a menu, not a listbox) it is decoration only. */
function CascaderLabel(props: CascaderLabelProps) {
  const grouped = React.useContext(CascaderGroupContext);
  return grouped ? <CascaderGroupLabel {...props} /> : <CascaderPlainLabel {...props} />;
}

export interface CascaderSeparatorProps extends Omit<ComboboxPrimitive.Separator.Props, 'className'> {
  /** Base UI also accepts a state callback here; only the orientation varies. */
  className?: string;
}

/** Decorative on purpose: Base UI's separator is `role="separator"`, which a
 *  `listbox` may not own, and a run that needs separating for a screen reader
 *  needs a `CascaderGroup`, not a line. A consumer can pass the role back. */
function CascaderSeparator({ className, ...props }: CascaderSeparatorProps) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="cascader-separator"
      role="presentation"
      aria-hidden="true"
      className={className}
      {...props}
    />
  );
}

export { CascaderGroup, CascaderItem, CascaderItems, CascaderLabel, CascaderSeparator };
