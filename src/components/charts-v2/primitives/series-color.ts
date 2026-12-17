import { chartCssVars, type LineConfig } from './chart-context';

export function datumPaint(datum?: Record<string, unknown>, colorKey?: string) {
  const value = colorKey ? datum?.[colorKey] : undefined;
  return typeof value === 'string' && value.trim() ? value : undefined;
}

// HTML swatches and solid SVG indicators cannot use a gradient or pattern URL.
export function solidSeriesColor(...paints: (string | undefined)[]) {
  return paints.find(paint => paint?.trim() && !/^(?:url\s*\(|none$|transparent$)/i.test(paint.trim()))
    ?? chartCssVars.linePrimary;
}

export function resolveSeriesColor(series?: LineConfig, datum?: Record<string, unknown>) {
  return solidSeriesColor(datumPaint(datum, series?.colorKey), series?.stroke);
}
