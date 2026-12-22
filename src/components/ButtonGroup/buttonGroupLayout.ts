export interface ButtonGroupRows {
  wide?: readonly number[];
  medium?: readonly number[];
  narrow?: readonly number[];
}

export interface ButtonGroupLayout {
  phase: 'wide' | 'medium' | 'narrow';
  rowCount: number;
  fillBelow: number;
  stackBelow: number;
  overflowCount: number;
}

export interface ButtonGroupItemSize {
  index: number;
  width: number;
  fixed: boolean;
}

interface LayoutOptions {
  available: number;
  gap: number;
  items: ButtonGroupItemSize[];
  rows?: ButtonGroupRows;
  wide?: 'intrinsic' | 'fill';
  align?: 'start' | 'center' | 'end';
  fillBelow?: number;
  stackBelow?: number;
  collapse?: number;
  hasMenuOnlyActions?: boolean;
}

export function positiveBreakpoint(value?: number) {
  return value !== undefined && Number.isFinite(value) && value > 0 ? value : undefined;
}

function partition(items: ButtonGroupItemSize[], counts?: readonly number[]) {
  const rows: ButtonGroupItemSize[][] = [];
  let start = 0;
  for (const count of counts ?? []) {
    if (!Number.isInteger(count) || count < 1 || start >= items.length) continue;
    rows.push(items.slice(start, start + count));
    start += count;
  }
  if (start < items.length) rows.push(items.slice(start));
  return rows;
}

function requiredWidth(row: ButtonGroupItemSize[], gap: number, fill: boolean) {
  const text = row.filter((item) => !item.fixed);
  const largest = Math.max(0, ...text.map((item) => item.width));
  return row.reduce((total, item) => total + (fill && !item.fixed ? largest : item.width), 0)
    + gap * Math.max(0, row.length - 1);
}

function fitNarrowRow(row: ButtonGroupItemSize[], available: number, gap: number) {
  const result: ButtonGroupItemSize[][] = [];
  let remaining = row;
  while (remaining.length > 1 && requiredWidth(remaining, gap, true) > available) {
    // Keep trailing controls together when possible. Icon sets wrap from inline start.
    let count = 1;
    if (remaining.every((item) => item.fixed)) {
      while (count < remaining.length && requiredWidth(remaining.slice(0, count + 1), gap, false) <= available) count += 1;
    }
    result.push(remaining.slice(0, count));
    remaining = remaining.slice(count);
  }
  if (remaining.length) result.push(remaining);
  return result;
}

export function resolveButtonGroupLayout({
  available, gap, items, rows, wide, align, fillBelow, stackBelow, collapse = 0, hasMenuOnlyActions = false,
}: LayoutOptions) {
  const trigger = collapse > 0 || hasMenuOnlyActions ? items.at(-1) : undefined;
  const inlineItems = trigger && !hasMenuOnlyActions ? items.slice(0, -1) : items;
  // Keep the measured trigger in the existing phase thresholds even when it is hidden.
  const wideRows = partition(items, rows?.wide);
  const mediumRows = partition(items, rows?.medium ?? rows?.wide);
  const minimum = (lines: ButtonGroupItemSize[][], fill: boolean) =>
    Math.max(0, ...lines.map((line) => requiredWidth(line, gap, fill)));
  const wideMinimum = minimum(wideRows, wide === 'fill');
  const mediumMinimum = minimum(mediumRows, true);
  const stackAt = positiveBreakpoint(stackBelow) ?? mediumMinimum;
  // Start filling once there's no room left for another button of the same group.
  const largestButton = Math.max(0, ...items.map((item) => item.width));
  const fillAt = positiveBreakpoint(fillBelow) ?? Math.max(wideMinimum, mediumMinimum) + largestButton + gap;
  let phase: ButtonGroupLayout['phase'] = available < stackAt ? 'narrow' : available < fillAt ? 'medium' : 'wide';
  if (phase === 'wide' && available < wideMinimum) phase = 'medium';
  if (phase === 'medium' && available < mediumMinimum) phase = 'narrow';

  let displaced: number[] = [];
  let activeRows = phase === 'wide' ? wideRows : mediumRows;
  if (inlineItems !== items) activeRows = partition(inlineItems, phase === 'wide' ? rows?.wide : rows?.medium ?? rows?.wide);
  if (phase === 'narrow') {
    let remaining = inlineItems;
    if (trigger && collapse > 0 && items.length > 2) {
      const end = items.length - 1;
      const start = Math.max(1, end - collapse);
      displaced = items.slice(start, end).map((item) => item.index);
      remaining = [...items.slice(0, start), trigger];
    }
    const narrowCounts = rows?.narrow ?? (collapse || remaining.every((item) => item.fixed)
      ? undefined : remaining.map(() => 1));
    activeRows = partition(remaining, narrowCounts).flatMap((line) => fitNarrowRow(line, available, gap));
  }

  const fill = phase !== 'wide' || wide === 'fill';
  const placements = activeRows.flatMap((line, rowIndex) => {
    const fixedWidth = line.reduce((total, item) => total + (item.fixed ? item.width : 0), 0);
    const textCount = line.filter((item) => !item.fixed).length;
    const free = available - gap * (line.length - 1) - fixedWidth;
    const fillWidth = Math.max(0, free / Math.max(1, textCount));
    const spare = Math.max(0, available - requiredWidth(line, gap, false));
    let offset = fill && textCount ? 0 : spare * (align === 'end' ? 1 : align === 'center' ? 0.5 : 0);
    return line.map((item) => {
      const width = fill && !item.fixed ? fillWidth : item.width;
      const placement = { index: item.index, row: rowIndex + 1, width, offset };
      offset += width + gap;
      return placement;
    });
  });

  const info: ButtonGroupLayout = { phase, rowCount: activeRows.length, fillBelow: fillAt, stackBelow: stackAt, overflowCount: displaced.length };
  return { info, placements, displaced };
}
