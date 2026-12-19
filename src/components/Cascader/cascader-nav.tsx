// Adapted from ReUI Radix Cascader under MIT. See LICENSE.txt.
import { Breadcrumb } from '../Breadcrumb';
import Input from '../Input';
import IconButton from '../IconButton';

import * as React from 'react';
import { useCascaderActions, useCascaderState } from './cascader-context';
import { resolveCascaderSearchLabel } from './cascader-i18n';
import { collapseCascaderPath, getCascaderFooterStops, getCascaderPath, isCascaderRtl } from './cascader-lib';
import type { CascaderCollapse, CascaderNode, CascaderValueDisplay } from './cascader-types';
import { Combobox as ComboboxPrimitive } from '@base-ui/react';
import { useDirection } from '@base-ui/react/direction-provider';
import * as Slot from '@radix-ui/react-slot';

import { HorizontalAnimatedChevron } from '../AnimatedChevron';

/**
 * The child element `Slot.Root` should be handed, with this part's own content
 * already cloned inside it, REPLACING that element's own children.
 *
 * `CascaderValue` builds its own content, so handing
 * `Slot.Root` that content directly deleted the part: Radix clones its child to
 * merge props onto it, and a Fragment or an array rejects them. Answers `null`
 * for anything that is not a single element, so the caller falls back to its
 * default tag rather than vanishing.
 *
 * The base twin ships no counterpart: Base UI's `useRender` already splits the
 * element (`render`) from the content (the merged `children`), and this is the
 * same split expressed the Radix way.
 */
function cascaderSlotChild(child: React.ReactNode, content: React.ReactNode): React.ReactElement | null {
  if (!React.isValidElement(child)) return null;
  return React.cloneElement(child as React.ReactElement<{ children?: React.ReactNode }>, undefined, content);
}

export interface CascaderNavProps extends React.ComponentProps<'div'> {
  asChild?: boolean;
}

/**
 * Header: back control, search input, and the separator under them. The
 * breadcrumb belongs with the list below: it describes the rows, not the field.
 */
function CascaderNav({ className, asChild = false, children, ...props }: CascaderNavProps) {
  const Comp = asChild ? Slot.Root : 'div';

  return (
    <Comp data-slot="cascader-nav" className={className} {...props}>
      {children}
    </Comp>
  );
}

export interface CascaderBackProps extends Omit<React.ComponentProps<'button'>, 'children'> {
  asChild?: boolean;
  children?: React.ReactNode;
}

/** Pops one level. Renders nothing at the root, so no dead header space. */
function CascaderBack({ className, asChild = false, children, ...props }: CascaderBackProps) {
  const { popLevel, labels, mode } = useCascaderActions();
  const { path } = useCascaderState();

  const hidden = mode !== 'drill' || path.length === 0;
  if (hidden) return null;

  const Comp = asChild ? Slot.Root : IconButton;

  return (
    <Comp
      {...(!asChild && { size: 'sm' as const, appearance: 'ghost' as const })}
      data-slot="cascader-back"
      type="button"
      aria-label={labels.back}
      onClick={() => popLevel()}
      className={className}
      {...props}
    >
      {children ?? <HorizontalAnimatedChevron expanded size="sm" />}
    </Comp>
  );
}

export interface CascaderBreadcrumbProps extends Omit<React.ComponentProps<'nav'>, 'children'> {
  /** Maximum visible node segments before the middle collapses. */
  maxSegments?: number;
  collapse?: CascaderCollapse;
  /** Clicking a segment navigates back to that level. Defaults to true. */
  interactive?: boolean;
  asChild?: boolean;
  /**
   * With `asChild`, the single element the trail renders into: the trail is
   * built here and becomes that element's children. Ignored without `asChild`.
   */
  children?: React.ReactElement;
}

/**
 * Compact trail of the current level AND its ancestors, collapsed by the same
 * helper as `CascaderValue` so panel and trigger cannot disagree. The current
 * level IS the last crumb: dropping it read as a rendering bug, a trail naming
 * only the places you are not.
 */
function CascaderBreadcrumb({
  className,
  maxSegments = 3,
  collapse = 'middle',
  interactive = true,
  asChild = false,
  children,
  ...props
}: CascaderBreadcrumbProps) {
  const { goToDepth, mode, labels } = useCascaderActions();
  const { path, index } = useCascaderState();

  const nodes = path.map((value) => index.byValue.get(value)).filter(Boolean) as CascaderNode[];
  if (mode !== 'drill' || !nodes.length) return null;
  const segments = collapseCascaderPath(nodes, {
    maxSegments,
    collapse: maxSegments === 1 && collapse === 'middle' ? 'start' : collapse,
  });
  return (
    <Breadcrumb
      size="sm"
      className={className}
      data-slot="cascader-breadcrumb"
      aria-label={labels.breadcrumbLabel}
      render={asChild ? children : undefined}
      segments={segments.map(segment => {
        if (segment.type === 'ellipsis') {
          return {
            key: 'gap',
            label: '…',
            title: segment.hidden.map(n => n.label).join(' ' + labels.pathSeparator + ' '),
            'data-slot': 'cascader-breadcrumb-ellipsis',
          };
        }
        const { value, label } = segment.node;
        return {
          key: 'level-' + value,
          label,
          onSelect: interactive ? () => goToDepth(path.indexOf(value) + 1) : undefined,
          'data-slot': 'cascader-breadcrumb-item',
        };
      })}
      {...props}
    />
  );
}

export interface CascaderInputProps extends ComboboxPrimitive.Input.Props {
  /** Renders the back control inline, before the field. Defaults to true. */
  showBack?: boolean;
}

/** Base UI hands its input handlers an event carrying the veto hook. */
type CascaderInputKeyEvent = Parameters<NonNullable<ComboboxPrimitive.Input.Props['onKeyDown']>>[0];

/**
 * Search field. MUST render inside the positioner: only there does Base UI skip
 * the refill from the committed selection that would fight every level swap.
 */
function CascaderInput({
  className,
  showBack = true,
  placeholder,
  onKeyDown,
  'aria-describedby': ariaDescribedBy,
  ...props
}: CascaderInputProps) {
  const {
    labels,
    popLevel,
    mode,
    getHighlighted,
    isBranch,
    isDisabled,
    navigate,
    index,
    toggleExpanded,
    inline,
    invalid,
    baseId,
    searchScope,
  } = useCascaderActions();
  const direction = useDirection();
  const { currentParent, query, path, expanded, renderedItems, treeRows } = useCascaderState();

  const resolvedPlaceholder =
    placeholder ??
    resolveCascaderSearchLabel(labels, searchScope === 'global' ? undefined : currentParent?.label);

  const hintId = `${baseId}-hint`;

  const listId = `${baseId}-column-${mode === 'columns' ? path.length : 0}`;

  const hintRef = React.useRef<HTMLSpanElement>(null);
  const [hintDir, setHintDir] = React.useState<'ltr' | 'rtl'>('ltr');
  React.useLayoutEffect(() => {
    const hint = hintRef.current;
    if (!hint) return;
    setHintDir(isCascaderRtl(hint, direction) ? 'rtl' : 'ltr');
  }, [direction]);

  /**
   * Moves the highlight to `targetIndex` in `treeRows`. Base UI has no
   * imperative setter (`actionsRef` is `{ unmount }`), so the move is arrow
   * presses, sound only because `useListNavigation` fires `onItemHighlighted`
   * SYNCHRONOUSLY per keydown. A press that fails to close the gap ends it.
   */
  const moveHighlightTo = (field: HTMLInputElement, targetIndex: number) => {
    const rowIndex = () => {
      const highlighted = getHighlighted();
      if (!highlighted) return -1;
      return treeRows.findIndex((row) => row.node.value === highlighted.value);
    };

    let current = rowIndex();
    for (let step = 0; step < treeRows.length; step += 1) {
      if (current === -1 || current === targetIndex) return;
      const key = current > targetIndex ? 'ArrowUp' : 'ArrowDown';
      field.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      const next = rowIndex();
      const progressed =
        key === 'ArrowUp' ? next < current && next >= targetIndex : next > current && next <= targetIndex;
      if (next === -1 || !progressed) return;
      current = next;
    }
  };

  /**
   * The tree pattern's two level keys; Base UI leaves both alone (list
   * navigation is vertical-only, the chip handler no-ops without
   * `Combobox.Chips`). Passed in rather than hardcoded because RTL swaps them:
   * APG defines them as "toward the children", not as a physical arrow.
   */
  const handleTreeKeyDown = (
    event: CascaderInputKeyEvent,
    field: HTMLInputElement,
    caretAtStart: boolean,
    caretAtEnd: boolean,
    forwardKey: 'ArrowLeft' | 'ArrowRight',
    backKey: 'ArrowLeft' | 'ArrowRight',
  ) => {
    const forward = event.key === forwardKey;
    if (!forward && event.key !== backKey) return;
    if (forward ? !caretAtEnd : !caretAtStart) return;

    const highlighted = getHighlighted();
    if (!highlighted) return;
    const rowIndex = treeRows.findIndex((row) => row.node.value === highlighted.value);
    if (rowIndex < 0) return;
    const row = treeRows[rowIndex];

    if (forward) {
      if (!row.branch) return;
      event.preventDefault();
      if (!row.expanded) {
        navigate(row.node);
        return;
      }

      const child = treeRows[rowIndex + 1];
      if (child && child.depth === row.depth + 1) {
        moveHighlightTo(field, rowIndex + 1);
      }
      return;
    }

    const heldByQuery = isDisabled(row.node) && !expanded.has(row.node.value);
    if (row.branch && row.expanded && !heldByQuery) {
      event.preventDefault();
      toggleExpanded(row.node.value);
      return;
    }

    const parentValue = index.parentOf.get(row.node.value);
    if (!parentValue) return;
    const parentIndex = treeRows.findIndex((entry) => entry.node.value === parentValue);
    if (parentIndex < 0) return;
    event.preventDefault();
    moveHighlightTo(field, parentIndex);
  };

  const handleKeyDown = (event: CascaderInputKeyEvent) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const field = event.currentTarget;
    const caretAtStart = field.selectionStart === 0 && field.selectionEnd === 0;
    const caretAtEnd = field.selectionStart === query.length && field.selectionEnd === query.length;

    if (event.key === 'ArrowDown' && !event.altKey) {
      const rowCount = mode === 'tree' ? treeRows.length : renderedItems.length;
      const lastValue =
        mode === 'tree' ? treeRows[rowCount - 1]?.node.value : renderedItems[rowCount - 1]?.value;
      const highlighted = getHighlighted();
      const atEnd = rowCount === 0 || (highlighted != null && highlighted.value === lastValue);
      if (atEnd) {
        const panel = field.closest<HTMLElement>('[data-slot="cascader-panel"]');
        const stop = panel ? getCascaderFooterStops(panel)[0] : undefined;
        if (stop) {
          event.preventDefault();

          stop.focus();
          return;
        }
      }
    }

    const rtl = isCascaderRtl(field, direction);
    const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backKey = rtl ? 'ArrowRight' : 'ArrowLeft';

    if (mode === 'tree') {
      handleTreeKeyDown(event, field, caretAtStart, caretAtEnd, forwardKey, backKey);
      return;
    }

    if (event.key === forwardKey && caretAtEnd) {
      const highlighted = getHighlighted();
      if (highlighted && isBranch(highlighted)) {
        event.preventDefault();
        navigate(highlighted);
        return;
      }
    }

    if ((event.key === backKey && caretAtStart) || (event.key === 'Backspace' && query.length === 0)) {
      if (path.length > 0) {
        event.preventDefault();
        popLevel();
      }
    }
  };

  return (
    <div data-slot="cascader-input-row">
      {showBack ? <CascaderBack /> : null}
      <ComboboxPrimitive.Input
        render={<Input controlSize="sm" dense />}
        data-slot="cascader-input"
        aria-label={typeof resolvedPlaceholder === 'string' ? resolvedPlaceholder : labels.panelLabel}
        placeholder={resolvedPlaceholder}
        onKeyDown={handleKeyDown}
        aria-describedby={[ariaDescribedBy, hintId].filter(Boolean).join(' ')}

        {...(mode === 'tree' ? { 'aria-haspopup': 'tree' as const } : null)}

        {...(inline ? { 'aria-expanded': true, 'aria-controls': listId } : null)}

        {...(invalid ? { 'aria-invalid': true, 'data-invalid': '' } : null)}
        className={className}
        {...props}
      />
      <span id={hintId} ref={hintRef} className="rds-cascader-hidden">
        {labels.keyboardHint(mode, hintDir)}
      </span>
    </div>
  );
}

export interface CascaderValueProps extends Omit<React.ComponentProps<'span'>, 'children'> {
  /** `path` shows the full trail, `leaf` only the node, `count` only a total. */
  display?: CascaderValueDisplay;
  maxSegments?: number;
  collapse?: CascaderCollapse;
  separator?: React.ReactNode;
  /** Renders the selected node's icon before the trail. */
  showIcon?: boolean;
  placeholder?: React.ReactNode;
  asChild?: boolean;
  /**
   * A function replaces the whole rendering, receiving the resolved selection
   * and path; with `asChild`, the element the display renders into instead.
   */
  children?: ((selected: CascaderNode[], path: CascaderNode[]) => React.ReactNode) | React.ReactElement;
}

/**
 * Trigger display. Defaults to the collapsed selection path rather than a bare
 * leaf label, which in a nested picker is frequently ambiguous.
 */
function CascaderValue({
  className,
  display = 'path',
  maxSegments = 3,
  collapse = 'middle',
  separator,
  showIcon = true,
  placeholder,
  asChild = false,
  children,
  ...props
}: CascaderValueProps) {
  const { labels, multiple, resolveNode } = useCascaderActions();
  const { index, selectedValues } = useCascaderState();

  const selected = selectedValues.map(resolveNode);

  const resolvedPath = selectedValues.length === 1 ? getCascaderPath(index, selectedValues[0]) : [];

  const path = resolvedPath.length > 0 ? resolvedPath : selected.length === 1 ? selected : [];

  const renderContent = typeof children === 'function' ? children : undefined;
  const slotElement = typeof children === 'function' ? undefined : children;

  let content: React.ReactNode;

  if (renderContent) {
    content = renderContent(selected, path);
  } else if (selectedValues.length === 0) {
    content = <span className="rds-cascader-placeholder">{placeholder}</span>;
  } else if (display === 'count' || (multiple && selectedValues.length > 1)) {
    content = labels.selectedCount(selectedValues.length);
  } else {
    const leaf = path[path.length - 1] ?? selected[0];
    const segments =
      display === 'leaf'
        ? [{ type: 'node' as const, node: leaf }]
        : collapseCascaderPath(path, { maxSegments, collapse });

    content = (
      <>
        {showIcon && leaf?.icon ? <span data-slot="cascader-value-icon">{leaf.icon}</span> : null}
        {segments.map((segment, i) => (
          <React.Fragment key={segment.type === 'node' ? segment.node.value : `gap-${i}`}>
            {i > 0 ? (separator ?? <span aria-hidden="true">{labels.pathSeparator}</span>) : null}
            {segment.type === 'ellipsis' ? (
              <span
                data-slot="cascader-value-ellipsis"
                title={segment.hidden.map((n) => n.label).join(` ${labels.pathSeparator} `)}
              >
                &hellip;
              </span>
            ) : (
              <span>{segment.node?.label}</span>
            )}
          </React.Fragment>
        ))}
      </>
    );
  }

  const slotChild = asChild ? cascaderSlotChild(slotElement, content) : null;

  const shared = {
    'data-slot': 'cascader-value',
    className,
    ...props,
  };

  return slotChild ? <Slot.Root {...shared}>{slotChild}</Slot.Root> : <span {...shared}>{content}</span>;
}

export { CascaderNav, CascaderBack, CascaderBreadcrumb, CascaderInput, CascaderValue };
