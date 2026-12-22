export type SliderRangeValue = readonly [number, number];

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function decimalPlaces(value: number) {
  const [digits, power = '0'] = String(value).split('e');
  return Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(power));
}

function gridIndex(index: number) {
  const nearest = Math.round(index);
  return Math.abs(index - nearest) <= Number.EPSILON * Math.max(1, Math.abs(index)) * 2 ? nearest : index;
}

function add(value: number, delta: number) {
  const precision = Math.max(decimalPlaces(value), decimalPlaces(delta));
  const sum = value + delta;
  return precision <= 100 ? Number(sum.toFixed(precision)) : sum;
}

export function createSliderScale(min: number, max: number, requestedStep?: number) {
  const span = max - min;
  const step = requestedStep && Number.isFinite(requestedStep) && requestedStep > 0 ? requestedStep : undefined;
  const keyStep = step ?? (span / 100 || 1);
  const precision = Math.max(decimalPlaces(min), decimalPlaces(max), decimalPlaces(keyStep));
  const atStep = (index: number) => {
    const value = min + index * (step ?? keyStep);
    return clamp(precision <= 100 ? Number(value.toFixed(precision)) : value, min, max);
  };

  function atOrBelow(value: number) {
    if (!step || value <= min || value >= max) return clamp(value, min, max);
    return atStep(Math.floor(gridIndex((value - min) / step)));
  }

  function atOrAbove(value: number) {
    if (!step || value <= min || value >= max) return clamp(value, min, max);
    return atStep(Math.ceil(gridIndex((value - min) / step)));
  }

  function snap(value: number, lower = min, upper = max) {
    const bounded = clamp(Number.isFinite(value) ? value : lower, lower, upper);
    const before = clamp(atOrBelow(bounded), lower, upper);
    const after = clamp(atOrAbove(bounded), lower, upper);
    return bounded - before < after - bounded ? before : after;
  }

  function move(value: number, increments: number) {
    if (!step) return add(value, increments * keyStep);
    // At an off-grid maximum, the previous step is the last full step below it.
    const index = gridIndex((value - min) / step);
    return atStep((increments < 0 ? Math.ceil(index) : Math.floor(index)) + increments);
  }

  function automaticTicks() {
    // Bound the number of marks even when the selection has thousands of steps.
    if (!step || !span) return [...new Set([min, max])];
    const steps = Math.floor(gridIndex(span / step));
    const intervals = Math.min(9, steps);
    return [...new Set([min, ...Array.from({ length: intervals },
      (_, index) => atStep(Math.round((index + 1) * steps / intervals))), max])];
  }

  function inputStep(lower: number, upper: number) {
    // A native numeric input has no exception for a final partial step.
    if (!step) return undefined;
    const intervals = gridIndex((upper - lower) / step);
    return Number.isInteger(intervals) ? step : undefined;
  }

  const fractionDigits = Math.min(20, step ? precision : Math.max(2, decimalPlaces(min), decimalPlaces(max)));
  return { min, max, span, fractionDigits, inputStep, atOrBelow, atOrAbove, snap, move, automaticTicks,
    fraction: (value: number) => span ? (value - min) / span : 0 };
}

export type SliderScale = ReturnType<typeof createSliderScale>;

export function rangeLimits(scale: SliderScale, values: SliderRangeValue, index: number, distance: number) {
  return index === 0
    ? [scale.min, scale.atOrBelow(add(values[1], -distance))] as const
    : [scale.atOrAbove(add(values[0], distance)), scale.max] as const;
}

export function normalizeRange(scale: SliderScale, values: SliderRangeValue, distance: number): SliderRangeValue {
  const a = scale.snap(values[0]);
  const b = scale.snap(values[1]);
  const sorted: SliderRangeValue = [Math.min(a, b), Math.max(a, b)];
  const [, highestLower] = rangeLimits(scale, [scale.min, scale.max], 0, distance);
  const lower = Math.min(sorted[0], highestLower);
  const [lowestUpper] = rangeLimits(scale, [lower, sorted[1]], 1, distance);
  return [lower, Math.max(sorted[1], lowestUpper)];
}
