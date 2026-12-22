export type ChartDomain = readonly [min: number, max: number];

export interface ChartPoint {
  id: string;
  label: string;
  values: Readonly<Record<string, number | null | undefined>>;
}

export const GRID_INTERVALS = 4;

export function chartValue(point: ChartPoint, seriesId: string): number | undefined {
  const value = Object.hasOwn(point.values, seriesId) ? point.values[seriesId] : undefined;
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export function chartDomain(points: readonly ChartPoint[], seriesIds: readonly string[], domain?: ChartDomain): ChartDomain {
  if (domain && Number.isFinite(domain[0]) && Number.isFinite(domain[1]) && domain[0] < domain[1]) return domain;

  // Keep the scale fixed when a series is hidden. Including zero keeps area magnitudes comparable.
  let min = 0;
  let max = 0;
  for (const point of points) {
    for (const id of seriesIds) {
      const value = chartValue(point, id);
      if (value === undefined) continue;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }
  if (min === max) return [0, 1];

  const rawStep = max / GRID_INTERVALS - min / GRID_INTERVALS;
  const power = 10 ** Math.floor(Math.log10(rawStep));
  const multiplier = [1, 2, 2.5, 5, 10].find(candidate => candidate * power >= rawStep);
  if (!multiplier || !power) return [min, max];
  const step = multiplier * power;
  const lower = min === 0 ? 0 : (max === 0 ? -GRID_INTERVALS : Math.floor(min / step)) * step;
  const upper = max === 0 ? 0 : (min === 0 ? GRID_INTERVALS : Math.ceil(max / step)) * step;
  return [Number.isFinite(lower) ? lower : min, Number.isFinite(upper) ? upper : max];
}

export function xPosition(index: number, count: number) {
  return (index + 0.5) / count;
}

export function yPosition(value: number, [min, max]: ChartDomain) {
  const span = max - min;
  if (Number.isFinite(span)) return (max - value) / span;
  return (max / 2 - value / 2) / (max / 2 - min / 2);
}

interface Coordinate { x: number; y: number; }
export type ChartCurve = 'linear' | 'monotone';

export function seriesSegments(points: readonly ChartPoint[], seriesId: string, domain: ChartDomain) {
  const segments: Coordinate[][] = [];
  let segment: Coordinate[] = [];
  points.forEach((point, index) => {
    const value = chartValue(point, seriesId);
    if (value === undefined) {
      if (segment.length) segments.push(segment);
      segment = [];
      return;
    }
    segment.push({ x: xPosition(index, points.length), y: yPosition(value, domain) });
  });
  if (segment.length) segments.push(segment);
  return segments;
}

export function seriesPath(points: readonly Coordinate[], curve: ChartCurve) {
  const [first, ...rest] = points;
  if (!first) return '';
  let path = `M ${first.x} ${first.y}`;

  // With evenly spaced categories, harmonic tangents keep each cubic within adjacent values.
  const slopes = rest.map((point, index) => point.y - points[index].y);
  const tangents = points.map((_, index) => {
    const previous = slopes[index - 1];
    const next = slopes[index];
    if (previous === undefined || next === undefined) return previous ?? next ?? 0;
    if (!previous || !next || Math.sign(previous) !== Math.sign(next)) return 0;
    return 2 / (1 / previous + 1 / next);
  });

  rest.forEach(({ x, y }, index) => {
    if (curve === 'linear') {
      path += ` L ${x} ${y}`;
      return;
    }
    const previous = points[index];
    const third = (x - previous.x) / 3;
    path += ` C ${previous.x + third} ${previous.y + tangents[index] / 3}, ${x - third} ${y - tangents[index + 1] / 3}, ${x} ${y}`;
  });
  return path;
}
