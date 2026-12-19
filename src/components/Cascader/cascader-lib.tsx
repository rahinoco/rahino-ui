// Adapted from ReUI Radix Cascader under MIT. See LICENSE.txt.
import type {
  CascaderCollapse,
  CascaderFlatNode,
  CascaderIndex,
  CascaderNode,
  CascaderPathSegment,
  CascaderSelectable,
} from './cascader-types';

/** Root level key in `childrenOf`. NUL-prefixed so no real value collides. */
export const CASCADER_ROOT_KEY = '\u0000root';

/**
 * Paging pseudo-node prefix. Written as an escape sequence, not a raw 0x00
 * byte: a literal NUL makes this module read as binary and `grep -I` skips it.
 */
export const CASCADER_MORE_PREFIX = '\u0000more:';

const CASCADER_TAB_STOP_SELECTOR =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** The stop to step over: nothing here focuses the scrollport on purpose. */
const CASCADER_TAB_SKIP_SELECTOR = '[data-slot="scroll-area-viewport"]';

/** Out of the tab order whatever they contain; layout is never consulted. */
const CASCADER_TAB_HIDDEN_SELECTOR = "[hidden],[inert],[aria-hidden='true']";

/** The panel's real keyboard stops, in DOM order. */
function getCascaderTabStops(panel: HTMLElement): HTMLElement[] {
  const stops = Array.from(panel.querySelectorAll<HTMLElement>(CASCADER_TAB_STOP_SELECTOR));
  return stops.filter(
    (stop) =>
      stop.getAttribute('tabindex') !== '-1' &&
      !stop.matches(CASCADER_TAB_SKIP_SELECTOR) &&
      !stop.closest(CASCADER_TAB_HIDDEN_SELECTOR),
  );
}

/** The footer's own stops; an `aria-disabled` command still counts as one. */
export function getCascaderFooterStops(scope: HTMLElement): HTMLElement[] {
  const footer = scope.matches('[data-slot="cascader-footer"]')
    ? scope
    : scope.querySelector<HTMLElement>('[data-slot="cascader-footer"]');
  if (!footer) return [];
  return getCascaderTabStops(footer);
}

/**
 * Hands focus to the panel's search field, or the popup without one. A Retry
 * button is replaced by the loading state as the retry starts, and a focused
 * node that unmounts drops focus to the body.
 */
export function focusCascaderHome(from: HTMLElement): void {
  const panel = from.closest<HTMLElement>('[data-slot="cascader-panel"]');
  const home =
    panel?.querySelector<HTMLElement>('[data-slot="cascader-input"]') ??
    from.closest<HTMLElement>('[data-slot="cascader-content"]') ??
    panel;

  if (home && home === panel && !home.hasAttribute('tabindex')) {
    home.setAttribute('tabindex', '-1');
  }
  home?.focus();
}

/** Where Tab lands, or `null` to let the browser out: focus is never trapped. */
export function getCascaderTabTarget(
  panel: HTMLElement,
  from: Element | null,
  backwards: boolean,
): HTMLElement | null {
  const stops = getCascaderTabStops(panel);
  if (stops.length === 0 || !from) return null;

  const index = stops.indexOf(from as HTMLElement);
  if (index !== -1) return stops[index + (backwards ? -1 : 1)] ?? null;

  if (backwards) {
    for (let i = stops.length - 1; i >= 0; i -= 1) {
      const position = from.compareDocumentPosition(stops[i]);
      if (position & Node.DOCUMENT_POSITION_PRECEDING) return stops[i];
    }
    return null;
  }

  for (const stop of stops) {
    const position = from.compareDocumentPosition(stop);
    if (position & Node.DOCUMENT_POSITION_FOLLOWING) return stop;
  }
  return null;
}

/**
 * The writing direction at `element`. `DirectionProvider` may only vote yes:
 * unmounted it answers `"ltr"`, which would override a real `<html dir="rtl">`.
 */
export function isCascaderRtl(element: Element, provided: string): boolean {
  if (provided === 'rtl') return true;
  const explicit = element.closest('[dir]')?.getAttribute('dir')?.toLowerCase();
  if (explicit === 'rtl') return true;
  if (explicit === 'ltr') return false;
  return element.ownerDocument?.defaultView?.getComputedStyle(element).direction === 'rtl';
}

/**
 * The paging row as a REAL node, not a DOM-only row after the list: every index
 * Base UI hands out indexes the RENDERED array, so a DOM-only row shifts them.
 */
export function createCascaderMoreNode<T = unknown>(parentKey: string, loadedCount = 0): CascaderNode<T> {
  return {
    value: `${CASCADER_MORE_PREFIX}${parentKey}`,

    label: '',

    count: loadedCount,
  };
}

export function isCascaderMoreNode<T>(node: CascaderNode<T>): boolean {
  return node.value.startsWith(CASCADER_MORE_PREFIX);
}

/** The level key a paging pseudo-node belongs to, or `null` for a real node. */
export function getCascaderMoreParent<T>(node: CascaderNode<T>): string | null {
  if (!isCascaderMoreNode(node)) return null;
  return node.value.slice(CASCADER_MORE_PREFIX.length);
}

/** Iterative preorder keeps deep hierarchies independent of the JS call stack.
 * Return a child list to descend or undefined to prune this node.
 */
export function walkCascader<T>(
  roots: readonly CascaderNode<T>[],
  visit: (
    node: CascaderNode<T>,
    parent: string | null,
    depth: number,
    position: number,
    size: number,
  ) => readonly CascaderNode<T>[] | undefined,
) {
  type Frame = { nodes: readonly CascaderNode<T>[]; parent: string | null; next: number };
  const stack: Frame[] = [{ nodes: roots, parent: null, next: 0 }];
  while (stack.length) {
    const level = stack[stack.length - 1];
    if (level.next === level.nodes.length) {
      stack.pop();
      continue;
    }
    const node = level.nodes[level.next++];
    const children = visit(node, level.parent, stack.length - 1, level.next, level.nodes.length);
    if (children?.length) stack.push({ nodes: children, parent: node.value, next: 0 });
  }
}

/** Either input shape into one index. Cycle-guarded depths; first wins. */
export function buildCascaderIndex<T = unknown>(
  items: readonly CascaderNode<T>[] | undefined,
  getParent?: (node: CascaderNode<T>) => string | null | undefined,
): CascaderIndex<T> {
  const byValue = new Map<string, CascaderNode<T>>();
  const childrenOf = new Map<string, CascaderNode<T>[]>();
  const parentOf = new Map<string, string | null>();
  const depthOf = new Map<string, number>();
  const all: CascaderNode<T>[] = [];

  const push = (parentKey: string, node: CascaderNode<T>) => {
    const bucket = childrenOf.get(parentKey);
    if (bucket) {
      bucket.push(node);
    } else {
      childrenOf.set(parentKey, [node]);
    }
  };

  if (getParent) {
    for (const node of items ?? []) {
      if (node == null) {
        if ((import.meta as ImportMeta & { env?: { MODE: string } }).env?.MODE !== 'production') {
          warnCascaderOnce(
            'nullish-entry',
            'Ignored a null or undefined entry in `items` or `children`. Check the arrays you pass in.',
          );
        }
        continue;
      }
      if (byValue.has(node.value)) continue;
      byValue.set(node.value, node);
      all.push(node);
    }

    for (const node of all) {
      const rawParent = getParent(node);

      const parent = rawParent != null && byValue.has(rawParent) ? rawParent : null;
      parentOf.set(node.value, parent);
      push(parent ?? CASCADER_ROOT_KEY, node);
    }

    for (const node of all) {
      let depth = 0;
      let cursor = parentOf.get(node.value) ?? null;
      const seen = new Set<string>([node.value]);
      while (cursor != null && !seen.has(cursor)) {
        seen.add(cursor);
        depth += 1;
        cursor = parentOf.get(cursor) ?? null;
      }
      depthOf.set(node.value, depth);
    }
  } else {
    walkCascader(items ?? [], (node, parent, depth) => {
      if (!node) {
        warnCascaderOnce('nullish-entry', 'Ignored a null or undefined node.');
        return;
      }
      if (byValue.has(node.value)) return;
      byValue.set(node.value, node);
      parentOf.set(node.value, parent);
      depthOf.set(node.value, depth);
      all.push(node);
      push(parent ?? CASCADER_ROOT_KEY, node);
      return node.children;
    });
  }

  return {
    byValue,
    childrenOf,
    parentOf,
    depthOf,
    roots: childrenOf.get(CASCADER_ROOT_KEY) ?? [],
    all,
  };
}

/** One branch-flagged copy per node, so a re-merge keeps row identity. */
const BRANCH_COPIES = new WeakMap<object, object>();

function asCascaderBranch<T>(node: CascaderNode<T>): CascaderNode<T> {
  if (node.hasChildren) return node;
  let copy = BRANCH_COPIES.get(node) as CascaderNode<T> | undefined;
  if (!copy) {
    copy = { ...node, hasChildren: true };
    BRANCH_COPIES.set(node, copy);
  }
  return copy;
}

/**
 * Folds loaded pages into an index built from `items`, so a re-render with a
 * new `items` array keeps what the user drilled into. Static `items` wins;
 * `detached` is `byValue` ONLY, or deep search doubles it and `childrenOf` lies.
 *
 * A resolved chain node in `links` that no page placed still gets its parent,
 * so the trigger keeps its path. While its parent's level is unloaded it is
 * searchable but no row; while that level has pages left (`paging`) it is
 * LISTED, last, and in `pinned`; once the level loaded completely without it
 * (moved, deleted) it is `hidden`: no row, hit or cascade child. A node some
 * link names as a parent reads as a branch, whatever chain wrote it last.
 */
export function mergeCascaderIndex<T = unknown>(
  base: CascaderIndex<T>,
  pages: ReadonlyMap<string, readonly CascaderNode<T>[]>,
  detached?: ReadonlyMap<string, CascaderNode<T>>,
  links?: ReadonlyMap<string, string>,
  paging?: ReadonlySet<string>,
): CascaderIndex<T> {
  if (pages.size === 0 && !detached?.size) return base;

  const byValue = new Map(base.byValue);
  const childrenOf = new Map(base.childrenOf);
  const parentOf = new Map(base.parentOf);
  const depthOf = new Map(base.depthOf);

  const copied = new Set<string>();
  const append = (parentKey: string, node: CascaderNode<T>) => {
    let bucket = childrenOf.get(parentKey);
    if (!copied.has(parentKey)) {
      bucket = bucket ? bucket.slice() : [];
      childrenOf.set(parentKey, bucket);
      copied.add(parentKey);
    }
    bucket!.push(node);
  };

  const insert = (parentKey: string, nodes: readonly CascaderNode<T>[]) => {
    for (const node of nodes) {
      if (byValue.has(node.value)) continue;
      byValue.set(node.value, node);
      parentOf.set(node.value, parentKey === CASCADER_ROOT_KEY ? null : parentKey);
      append(parentKey, node);
      if (node.children?.length) insert(node.value, node.children);
    }
  };

  for (const [parentKey, nodes] of pages) insert(parentKey, nodes);

  const pinned = new Set<string>();
  const hidden = new Set<string>();
  const linkParents = new Set(links?.values());
  for (const [value, parentKey] of links ?? []) {
    const linked = detached?.get(value);
    if (!linked || byValue.has(value)) continue;
    const node = linkParents.has(value) ? asCascaderBranch(linked) : linked;
    byValue.set(value, node);
    parentOf.set(value, parentKey === CASCADER_ROOT_KEY ? null : parentKey);
    if (paging?.has(parentKey)) {
      append(parentKey, node);
      pinned.add(value);
    } else if (pages.has(parentKey) || base.childrenOf.has(parentKey)) {
      hidden.add(value);
    }
  }

  for (const value of byValue.keys()) {
    if (depthOf.has(value)) continue;
    let depth = 0;
    let cursor = parentOf.get(value) ?? null;
    const seen = new Set<string>([value]);
    while (cursor != null && !seen.has(cursor)) {
      seen.add(cursor);
      depth += 1;
      cursor = parentOf.get(cursor) ?? null;
    }
    depthOf.set(value, depth);
  }

  const roots = childrenOf.get(CASCADER_ROOT_KEY) ?? [];

  const all: CascaderNode<T>[] = [];
  const visited = new Set<string>();
  walkCascader(roots, (node) => {
    if (visited.has(node.value)) return;
    visited.add(node.value);
    all.push(node);
    return childrenOf.get(node.value);
  });

  for (const [value, node] of byValue) {
    if (visited.has(value) || hidden.has(value)) continue;
    visited.add(value);
    all.push(node);
  }

  if (detached) {
    for (const [value, node] of detached) {
      if (byValue.has(value)) continue;
      byValue.set(value, node);
    }
  }

  return { byValue, childrenOf, parentOf, depthOf, roots, all, pinned, hidden };
}

/** Per index, so a query does not rebuild it. */
const LISTED_VALUES = new WeakMap<object, ReadonlySet<string>>();

/**
 * Values reachable from the roots through `childrenOf`: the nodes a level can
 * show. A tree query keeps only these, or a resolved node no level lists left
 * its ancestors expanded over nothing.
 */
export function getCascaderListedValues<T>(index: CascaderIndex<T>): ReadonlySet<string> {
  let listed = LISTED_VALUES.get(index);
  if (listed) return listed;
  const seen = new Set<string>();
  walkCascader(index.roots, (node) => {
    if (seen.has(node.value)) return;
    seen.add(node.value);
    return index.childrenOf.get(node.value);
  });
  listed = seen;
  LISTED_VALUES.set(index, listed);
  return listed;
}

/**
 * A level's rows plus its paging row, placed BEFORE the `pinned` rows, which
 * sit last: the first row a page appends then takes the paging row's index,
 * so the highlight Base UI keeps by index lands on it.
 */
export function withCascaderMoreRow<T>(
  rows: readonly CascaderNode<T>[],
  more: CascaderNode<T>,
  pinned?: ReadonlySet<string>,
): CascaderNode<T>[] {
  const at = pinned?.size ? rows.findIndex((row) => pinned.has(row.value)) : -1;
  if (at === -1) return [...rows, more];
  return [...rows.slice(0, at), more, ...rows.slice(at)];
}

/** Children of `parent`, or the root level when `parent` is nullish. */
export function getCascaderChildren<T>(index: CascaderIndex<T>, parent?: string | null): CascaderNode<T>[] {
  return index.childrenOf.get(parent ?? CASCADER_ROOT_KEY) ?? [];
}

/** A branch has known children, or `hasChildren` for an unfetched level. */
export function isCascaderBranch<T>(index: CascaderIndex<T>, node: CascaderNode<T>): boolean {
  if (node.hasChildren) return true;
  return (index.childrenOf.get(node.value)?.length ?? 0) > 0;
}

/** Trailing count for the default row. Explicit `count` wins over the tree. */
export function getCascaderCount<T>(index: CascaderIndex<T>, node: CascaderNode<T>): number {
  if (typeof node.count === 'number') return node.count;
  return index.childrenOf.get(node.value)?.length ?? 0;
}

/**
 * Whether a node is disabled: its own flag, or any ancestor's, since a disabled
 * branch keeps its whole subtree shut. The index's copy counts as its own, so a
 * server hit that omits the flag `items` sets is still caught. Ancestry is
 * `parentOf`: a detached hit the index has never placed answers for itself.
 */
export function isCascaderDisabled<T>(index: CascaderIndex<T>, node: CascaderNode<T>): boolean {
  if (node.disabled || index.byValue.get(node.value)?.disabled) return true;
  const seen = new Set<string>([node.value]);
  let cursor = index.parentOf.get(node.value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    if (index.byValue.get(cursor)?.disabled) return true;
    cursor = index.parentOf.get(cursor) ?? null;
  }
  return false;
}

/** Whether a node may be committed as a selection. */
export function isCascaderSelectable<T>(
  index: CascaderIndex<T>,
  node: CascaderNode<T>,
  selectable: CascaderSelectable<T>,
): boolean {
  if (isCascaderMoreNode(node)) return false;

  if (isCascaderDisabled(index, node)) return false;
  if (typeof selectable === 'function') return selectable(node);
  if (selectable === 'any') return true;
  return !isCascaderBranch(index, node);
}

/** Ancestor chain for `value`, root first. Empty while async data loads. */
export function getCascaderPath<T>(
  index: CascaderIndex<T>,
  value: string | null | undefined,
): CascaderNode<T>[] {
  if (value == null) return [];
  const chain: CascaderNode<T>[] = [];
  const seen = new Set<string>();
  let cursor: string | null | undefined = value;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    const node = index.byValue.get(cursor);
    if (!node) break;
    chain.push(node);
    cursor = index.parentOf.get(cursor) ?? null;
  }
  return chain.reverse();
}

/**
 * `toLocaleLowerCase`, not `toLowerCase`: the invariant mapping turns Turkish
 * "I" into "i" not "ı", so "ışık" would never match "IŞIK". Both sides fold here.
 */
export function foldCascaderText(text: string): string {
  return text
    .toLocaleLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - '۰'.charCodeAt(0)));
}

/** Folds once so callers can hoist the cost out of a per-node loop. */
export function normalizeCascaderQuery(query: string): string {
  return foldCascaderText(query.trim());
}

/** Case-insensitive substring over label and keywords; pre-fold the query. */
export function matchesCascaderQuery<T>(node: CascaderNode<T>, normalized: string): boolean {
  if (!normalized) return true;

  if (foldCascaderText(node.label ?? '').includes(normalized)) return true;
  if (node.keywords) {
    for (const keyword of node.keywords) {
      if (foldCascaderText(keyword).includes(normalized)) return true;
    }
  }
  return false;
}

/** Filters one level in place-order. Returns the input when the query is empty. */
export function filterCascaderLevel<T>(
  nodes: readonly CascaderNode<T>[],
  query: string,
  matches: (node: CascaderNode<T>, normalized: string) => boolean = matchesCascaderQuery,
): CascaderNode<T>[] {
  const normalized = normalizeCascaderQuery(query);
  if (!normalized) return nodes as CascaderNode<T>[];
  return nodes.filter((node) => matches(node, normalized));
}

/** Searches every node, optionally under `within`, in one pass over `all`. */
export function searchCascaderDeep<T>(
  index: CascaderIndex<T>,
  query: string,
  options: {
    within?: string | null;
    limit?: number;
    matches?: (node: CascaderNode<T>, normalized: string) => boolean;
  } = {},
): CascaderNode<T>[] {
  const normalized = normalizeCascaderQuery(query);
  if (!normalized) return [];

  const { within, limit = 200, matches = matchesCascaderQuery } = options;
  const results: CascaderNode<T>[] = [];

  const ancestry = within == null ? null : new Map<string, boolean>();
  const isWithin = (node: CascaderNode<T>) => {
    if (within == null || !ancestry) return true;
    const trail: string[] = [];
    let answer = false;
    let cursor: string | null | undefined = index.parentOf.get(node.value);
    while (cursor != null) {
      if (cursor === within) {
        answer = true;
        break;
      }
      const cached = ancestry.get(cursor);
      if (cached !== undefined) {
        answer = cached;
        break;
      }
      ancestry.set(cursor, false);
      trail.push(cursor);
      cursor = index.parentOf.get(cursor) ?? null;
    }
    if (answer) for (const value of trail) ancestry.set(value, true);
    return answer;
  };

  for (const node of index.all) {
    if (results.length >= limit) break;
    if (!matches(node, normalized)) continue;
    if (!isWithin(node)) continue;
    results.push(node);
  }

  return results;
}

/**
 * Flattens the tree into tree mode's visible rows. A `sentinels` paging row
 * COUNTS as a sibling in `aria-setsize`: it holds an index of its own.
 */
export function flattenCascaderTree<T>(
  index: CascaderIndex<T>,
  expanded: ReadonlySet<string>,
  sentinels?: ReadonlySet<string>,
): CascaderFlatNode<T>[] {
  const rows: CascaderFlatNode<T>[] = [];

  const level = (nodes: readonly CascaderNode<T>[], key: string) =>
    sentinels?.has(key)
      ? withCascaderMoreRow(nodes, createCascaderMoreNode<T>(key, nodes.length), index.pinned)
      : nodes;
  walkCascader(level(index.roots, CASCADER_ROOT_KEY), (node, _, depth, posInSet, setSize) => {
    const branch = !isCascaderMoreNode(node) && isCascaderBranch(index, node);
    const open = branch && expanded.has(node.value);
    rows.push({ node, depth, branch, expanded: open, setSize, posInSet });
    if (open) return level(index.childrenOf.get(node.value) ?? [], node.value);
  });
  return rows;
}

/** Shortens a path; the ellipsis segment still carries the hidden nodes. */
export function collapseCascaderPath<T>(
  path: readonly CascaderNode<T>[],
  options: { maxSegments?: number; collapse?: CascaderCollapse } = {},
): CascaderPathSegment<T>[] {
  const { maxSegments = 3, collapse = 'middle' } = options;

  const asNodes = (nodes: readonly CascaderNode<T>[]): CascaderPathSegment<T>[] =>
    nodes.map((node) => ({ type: 'node' as const, node }));

  if (collapse === 'none' || maxSegments <= 0 || path.length <= maxSegments) {
    return asNodes(path);
  }

  if (collapse === 'start') {
    const tail = path.slice(path.length - maxSegments);
    return [{ type: 'ellipsis', hidden: path.slice(0, path.length - maxSegments) }, ...asNodes(tail)];
  }

  const head = path.slice(0, 1);
  const tailCount = maxSegments - 1;
  const tail = path.slice(path.length - tailCount);
  const hidden = path.slice(1, path.length - tailCount);

  if (hidden.length === 0) return asNodes(path);

  return [...asNodes(head), { type: 'ellipsis', hidden }, ...asNodes(tail)];
}

/** Per index, so a press does not rebuild it. */
const SELECTION_CHILDREN = new WeakMap<object, Map<string, unknown[]>>();

/**
 * Children by parent, built from `parentOf`. Unlike `childrenOf` it also holds
 * a resolved chain node whose level has not loaded, which the selection walks
 * must see: unchecking an ancestor has to take it along. A `hidden` one is left
 * out, since its level loaded without it.
 */
function getSelectionChildren<T>(index: CascaderIndex<T>): Map<string, CascaderNode<T>[]> {
  let map = SELECTION_CHILDREN.get(index) as Map<string, CascaderNode<T>[]> | undefined;
  if (map) return map;
  map = new Map();
  for (const [value, parent] of index.parentOf) {
    const node = index.byValue.get(value);
    if (!node || index.hidden?.has(value)) continue;
    const key = parent ?? CASCADER_ROOT_KEY;
    const bucket = map.get(key);
    if (bucket) bucket.push(node);
    else map.set(key, [node]);
  }
  SELECTION_CHILDREN.set(index, map);
  return map;
}

/**
 * Every KNOWN node under `value`, root first: loaded, or on a resolved chain.
 * Reaching an unfetched descendant would mean a network request per level of
 * the subtree on every selection.
 */
export function collectCascaderSubtree<T>(index: CascaderIndex<T>, value: string): CascaderNode<T>[] {
  const root = index.byValue.get(value);
  if (!root) return [];

  const childrenOf = getSelectionChildren(index);
  const out: CascaderNode<T>[] = [];
  const seen = new Set<string>();
  walkCascader([root], (node) => {
    if (seen.has(node.value)) return;
    seen.add(node.value);
    out.push(node);
    return childrenOf.get(node.value);
  });
  return out;
}

/**
 * Toggles `value` with its known subtree (loaded, or on a resolved chain), then
 * reconciles ancestors. One flat array, no hidden "checked" state: a branch is
 * in the selection exactly when every selectable known child of it is, which
 * keeps a row's checked state an O(1) lookup. Nodes `isSelectable` rejects are skipped down AND ignored up,
 * the pressed node excepted.
 */
export function applyCascadeSelection<T>(
  index: CascaderIndex<T>,
  selected: readonly string[],
  value: string,
  select: boolean,
  isSelectable: (node: CascaderNode<T>) => boolean = () => true,
): string[] {
  const next = new Set(selected);
  const subtree = collectCascaderSubtree(index, value);

  if (subtree.length === 0) {
    if (select) next.add(value);
    else next.delete(value);
  }

  for (const node of subtree) {
    if (node.value !== value && !isSelectable(node)) continue;
    if (select) next.add(node.value);
    else next.delete(node.value);
  }

  const seen = new Set<string>([value]);
  let cursor = index.parentOf.get(value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    const parent = index.byValue.get(cursor);
    const children = getSelectionChildren(index).get(cursor) ?? [];
    const selectable = children.filter((child) => isSelectable(child));
    const full =
      selectable.length > 0 &&
      selectable.every((child) => next.has(child.value)) &&
      !!parent &&
      isSelectable(parent);
    if (full) next.add(cursor);
    else next.delete(cursor);
    cursor = index.parentOf.get(cursor) ?? null;
  }

  return Array.from(next);
}

/**
 * How many selected nodes each value has BELOW it, itself excluded. Walks UP
 * from each selection: a per-row subtree scan would be quadratic and re-paid.
 */
export function getCascaderSelectedDescendants<T>(
  index: CascaderIndex<T>,
  selected: readonly string[],
): Map<string, number> {
  const counts = new Map<string, number>();

  for (const value of selected) {
    const seen = new Set<string>([value]);
    let cursor = index.parentOf.get(value) ?? null;
    while (cursor != null && !seen.has(cursor)) {
      seen.add(cursor);
      counts.set(cursor, (counts.get(cursor) ?? 0) + 1);
      cursor = index.parentOf.get(cursor) ?? null;
    }
  }

  return counts;
}

/** The PARTIALLY selected values, read off counts the caller already holds. */
export function getCascaderIndeterminateFrom(
  counts: ReadonlyMap<string, number>,
  selected: readonly string[],
): Set<string> {
  const selectedSet = new Set(selected);
  const partial = new Set<string>();

  for (const [value, count] of counts) {
    if (count > 0 && !selectedSet.has(value)) partial.add(value);
  }

  return partial;
}

/** The one-call form; the root uses the two halves above and its own counts. */
export function getCascaderIndeterminate<T>(
  index: CascaderIndex<T>,
  selected: readonly string[],
): Set<string> {
  return getCascaderIndeterminateFrom(getCascaderSelectedDescendants(index, selected), selected);
}

/** How `getCascaderCheckedValues` condenses a full-closure selection. */
export type CascaderCheckedStrategy = 'all' | 'parent' | 'child';

/**
 * The cascade selection under a reporting strategy. DERIVED OUTPUT ONLY: the
 * STORED value stays the full closure, which keeps a checked state an O(1)
 * lookup. `"all"` is the closure; `"parent"` drops a value whose parent is
 * selected; `"child"` drops one with a selected child.
 */
export function getCascaderCheckedValues<T>(
  index: CascaderIndex<T>,
  selected: readonly string[],
  strategy: CascaderCheckedStrategy,
): readonly string[] {
  if (strategy === 'all') return selected;

  const set = new Set(selected);
  if (strategy === 'parent') {
    return selected.filter((value) => {
      const parent = index.parentOf.get(value);
      return parent == null || !set.has(parent);
    });
  }

  const withSelectedChild = new Set<string>();
  for (const value of selected) {
    if (index.hidden?.has(value)) continue;
    const parent = index.parentOf.get(value);
    if (parent != null) withSelectedChild.add(parent);
  }
  return selected.filter((value) => !withSelectedChild.has(value));
}

/** Values in `nodes` whose label collides, so the chip must show its path. */
export function findAmbiguousCascaderLabels<T>(nodes: readonly CascaderNode<T>[]): Set<string> {
  const firstByLabel = new Map<string, string>();
  const ambiguous = new Set<string>();

  for (const node of nodes) {
    const first = firstByLabel.get(node.label);
    if (first === undefined) {
      firstByLabel.set(node.label, node.value);
      continue;
    }
    ambiguous.add(node.value);
    ambiguous.add(first);
  }

  return ambiguous;
}

/** Warnings already emitted. Module scoped, or they repeat once per render. */
const CASCADER_WARNED = new Set<string>();

/** Warns once per `key`, never in production, never by throwing. */
export function warnCascaderOnce(key: string, message: string): void {
  if ((import.meta as ImportMeta & { env?: { MODE: string } }).env?.MODE === 'production') return;
  if (CASCADER_WARNED.has(key)) return;
  CASCADER_WARNED.add(key);
  console.warn(`[Cascader] ${message}`);
}

/** Empties the ledger. Tests only; a warning is meant to be seen once. */
export function resetCascaderWarnings(): void {
  CASCADER_WARNED.clear();
}

/** What a dev-time scan of the consumer's `items` found wrong with it. */
export interface CascaderDataIssues {
  /** Values appearing more than once. First wins, so a duplicate drops a row. */
  duplicates: string[];
  /** Values on a `getParent` cycle. Depth is clamped, so the tree reads wrong. */
  cycles: string[];
}

/** Dev-time scan, kept out of `buildCascaderIndex` so the build stays hot. */
export function findCascaderDataIssues<T>(
  items: readonly CascaderNode<T>[] | undefined,
  getParent?: (node: CascaderNode<T>) => string | null | undefined,
): CascaderDataIssues {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  const flat: CascaderNode<T>[] = [];

  walkCascader(items ?? [], (node) => {
    if (!node) return;
    if (seen.has(node.value)) {
      duplicates.add(node.value);
      return;
    }
    seen.add(node.value);
    flat.push(node);
    return node.children;
  });

  const cycles: string[] = [];
  if (getParent) {
    const parentOf = new Map<string, string | null>();
    for (const node of flat) {
      if (parentOf.has(node.value)) continue;
      const raw = getParent(node);
      parentOf.set(node.value, raw != null && seen.has(raw) ? raw : null);
    }
    for (const node of flat) {
      const walked = new Set<string>([node.value]);
      let cursor = parentOf.get(node.value) ?? null;
      while (cursor != null) {
        if (walked.has(cursor)) {
          cycles.push(node.value);
          break;
        }
        walked.add(cursor);
        cursor = parentOf.get(cursor) ?? null;
      }
    }
  }

  return { duplicates: Array.from(duplicates), cycles };
}
