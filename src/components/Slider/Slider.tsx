import { clsx } from 'clsx';
import {
  useId, useLayoutEffect, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode,
} from 'react';
import NumberInput from '../NumberInput';
import type { ProgressSize } from '../Progress';
import { clamp, createSliderScale, normalizeRange, rangeLimits, type SliderRangeValue } from './sliderScale';

export type { SliderRangeValue } from './sliderScale';
export type SliderSelection = 'standard' | 'discrete' | 'range' | 'centered';
export type SliderAppearance = 'filled' | 'unfilled';
export type SliderOrientation = 'horizontal' | 'vertical';
export type SliderColor = 'neutral' | 'accent';
export type SliderSize = ProgressSize;
export type SliderTick = { value: number; label?: string };

type SliderValue = number | SliderRangeValue;
type Thumb = 0 | 1;

interface SliderOptions {
  appearance?: SliderAppearance;
  orientation?: SliderOrientation;
  color?: SliderColor;
  size?: SliderSize;
  min?: number;
  max?: number;
  /** Defaults to 1 in discrete mode and continuous selection in other modes. */
  step?: number;
  disabled?: boolean;
  invalid?: boolean;
  description?: ReactNode;
  showValue?: boolean;
  /** Reveal on hover, focus and drag, or keep the last active value visible. */
  valueIndicator?: 'auto' | 'always';
  showEndpoints?: boolean;
  minLabel?: ReactNode;
  maxLabel?: ReactNode;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** True displays automatically sampled marks. Custom marks snap to selectable values. */
  ticks?: boolean | readonly SliderTick[];
  showTickLabels?: boolean;
  showNumberInput?: boolean;
  formatValue?: (value: number) => string;
  locale?: string;
  dir?: 'rtl' | 'ltr';
  id?: string;
  className?: string;
  'aria-describedby'?: string;
}

type SliderName = { label?: string; 'aria-label'?: string; 'aria-labelledby'?: string } & (
  { label: string } | { 'aria-label': string } | { 'aria-labelledby': string }
);

type SliderEvents<Value> = {
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  onValueCommit?: (value: Value) => void;
};

export type SliderProps = SliderOptions & SliderName & (
  | ({ selection?: 'standard' | 'discrete' } & SliderEvents<number>)
  | ({ selection: 'centered'; referenceValue?: number } & SliderEvents<number>)
  | ({ selection: 'range'; minDistance?: number; thumbLabels?: readonly [string, string] } & SliderEvents<SliderRangeValue>)
);

interface Interaction {
  index: Thumb;
  start: number;
  latest: number;
}

interface Drag extends Interaction {
  pointerId: number;
  offset: number;
  pointerPosition: number;
  chooseDirection: boolean;
}

function SliderNumberField({ value, label, min, max, step, size, disabled, invalid, describedBy,
  change, commit, fa }: {
  value: number; label: string; min: number; max: number; step?: number; size: SliderSize;
  disabled: boolean; invalid: boolean; describedBy?: string; fa: boolean;
  change: (raw: number) => number; commit: (start: number, latest: number) => void;
}) {
  const [draft, setDraft] = useState<string>();
  const edit = useRef<{ start: number; latest: number } | null>(null);

  function finish() {
    const pending = edit.current;
    edit.current = null;
    setDraft(undefined);
    if (pending) commit(pending.start, pending.latest);
  }

  return <NumberInput label={label} value={draft ?? value} min={min} max={max} step={step ?? 'any'}
    fieldWidth="fill" controlSize={size} disabled={disabled} aria-invalid={invalid || undefined}
    aria-describedby={describedBy} decrementLabel={fa ? 'کاهش مقدار' : 'Decrease value'}
    incrementLabel={fa ? 'افزایش مقدار' : 'Increase value'}
    onChange={event => {
      const input = event.currentTarget;
      setDraft(input.value);
      if (Number.isFinite(input.valueAsNumber)) {
        const start = edit.current?.start ?? value;
        edit.current = { start, latest: change(input.valueAsNumber) };
      }
      // NumberInput's step buttons can change the input without focusing it.
      if (input.ownerDocument.activeElement !== input) finish();
    }}
    onBlur={finish}
    onKeyDown={event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        finish();
      }
    }} />;
}

function ValueIndicator({ text, fraction, visible }: { text: string; fraction: number; visible: boolean }) {
  const node = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const element = node.current;
    if (!element) return;
    const measure = (width: number) => element.style.setProperty('--rds-slider-indicator-width', `${width}px`);
    measure(element.offsetWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => measure(entry.borderBoxSize?.[0]?.inlineSize ?? element.offsetWidth));
    observer.observe(element, { box: 'border-box' });
    return () => observer.disconnect();
  }, []);

  return <span ref={node} className="rds-slider__indicator" data-visible={visible || undefined}
    style={{ '--rds-slider-position': fraction } as CSSProperties} aria-hidden="true"><bdi>{text}</bdi></span>;
}

/** An input for choosing a value or range on a bounded scale. */
export function Slider(props: SliderProps) {
  const {
    selection = 'standard', appearance = 'filled', orientation = 'horizontal', color = 'neutral', size = 'md',
    min: minProp = 0, max: maxProp = 100, step, disabled = false, invalid = false, label, description,
    showValue = false, valueIndicator, showEndpoints = false, minLabel, maxLabel, leadingIcon, trailingIcon,
    ticks, showTickLabels = false, showNumberInput = false, formatValue, locale = 'fa-IR', dir, id, className,
  } = props;
  const autoId = useId();
  const baseId = id ?? autoId;
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const describedBy = [props['aria-describedby'], description != null && descriptionId].filter(Boolean).join(' ') || undefined;
  const labelledBy = props['aria-labelledby'] ?? (props['aria-label'] == null && label ? labelId : undefined);
  const ariaLabel = props['aria-label'] ?? label;
  const min = Number.isFinite(minProp) ? minProp : 0;
  const max = Math.max(min, Number.isFinite(maxProp) ? maxProp : 100);
  const validStep = step != null && Number.isFinite(step) && step > 0 ? step : selection === 'discrete' ? 1 : undefined;
  const scale = useMemo(() => createSliderScale(min, max, validStep), [min, max, validStep]);
  const isRange = props.selection === 'range';
  const minDistance = isRange && Number.isFinite(props.minDistance) ? clamp(props.minDistance!, 0, scale.span) : 0;
  const reference = props.selection === 'centered' && Number.isFinite(props.referenceValue)
    ? clamp(props.referenceValue!, min, max) : min + scale.span / 2;
  const [internal, setInternal] = useState<SliderValue>(() => props.defaultValue
    ?? (isRange ? [min, max] : selection === 'centered' ? reference : min));
  const supplied = props.value ?? internal;
  const values = isRange ? normalizeRange(scale, typeof supplied === 'number' ? [min, max] : supplied, minDistance)
    : [scale.snap(typeof supplied === 'number' ? supplied : supplied[0])] as const;
  const current: SliderValue = values[1] === undefined ? values[0] : [values[0], values[1]];
  const text = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: scale.fractionDigits }), [locale, scale.fractionDigits]);
  const format = formatValue ?? ((value: number) => text.format(value));
  const fa = locale.toLowerCase().startsWith('fa');
  const thumbLabels = isRange ? props.thumbLabels ?? (fa ? ['کران پایین', 'کران بالا'] : ['Lower bound', 'Upper bound']) : undefined;
  const vertical = orientation === 'vertical';
  const axis = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLDivElement | null)[]>([]);
  const drag = useRef<Drag | null>(null);
  const key = useRef<Interaction | null>(null);
  const [pressed, setPressed] = useState<Thumb>();
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState<Thumb>();
  const [hovered, setHovered] = useState<Thumb>();
  const [lastActive, setLastActive] = useState<Thumb>(0);
  const active = pressed ?? hovered ?? focused ?? (values[1] === undefined ? 0 : lastActive);
  const indicatorVisible = !disabled && (valueIndicator === 'always' || pressed != null || hovered != null || focused != null);
  const tickMarks = useMemo(() => {
    const markers = new Map<number, string | undefined>();
    if (ticks === true) scale.automaticTicks().forEach(value => markers.set(value, undefined));
    else if (ticks) ticks.forEach(tick => {
      if (Number.isFinite(tick.value) && tick.value >= min && tick.value <= max) markers.set(scale.snap(tick.value), tick.label);
    });
    return [...markers].sort(([a], [b]) => a - b);
  }, [ticks, scale, min, max]);
  const fillOrigin = scale.fraction(isRange ? values[0] : selection === 'centered' ? reference : min);
  const fillValue = scale.fraction(values[1] ?? values[0]);

  function limits(index: Thumb) {
    return typeof current === 'number' ? [min, max] as const : rangeLimits(scale, current, index, minDistance);
  }

  function withValue(index: Thumb, next: number): SliderValue {
    if (typeof current === 'number') return next;
    return index === 0 ? [next, current[1]] : [current[0], next];
  }

  function notify(value: SliderValue, event: 'change' | 'commit') {
    if (props.selection === 'range' && typeof value !== 'number') {
      (event === 'change' ? props.onValueChange : props.onValueCommit)?.(value);
    } else if (props.selection !== 'range' && typeof value === 'number') {
      (event === 'change' ? props.onValueChange : props.onValueCommit)?.(value);
    }
  }

  function change(index: Thumb, raw: number, previous = values[index]!) {
    const [lower, upper] = limits(index);
    const next = scale.snap(raw, lower, upper);
    if (next !== previous) {
      const nextValue = withValue(index, next);
      if (props.value === undefined) setInternal(nextValue);
      notify(nextValue, 'change');
    }
    return next;
  }

  function commit({ index, start, latest }: Interaction) {
    if (start !== latest) notify(withValue(index, latest), 'commit');
  }

  function pointerFraction(event: PointerEvent<HTMLDivElement>) {
    const bounds = axis.current!.getBoundingClientRect();
    if (vertical) return bounds.height ? (bounds.bottom - event.clientY) / bounds.height : 0;
    const fraction = bounds.width ? (event.clientX - bounds.left) / bounds.width : 0;
    return getComputedStyle(event.currentTarget).direction === 'rtl' ? 1 - fraction : fraction;
  }

  function movePointer(event: PointerEvent<HTMLDivElement>, session: Drag) {
    const position = pointerFraction(event);
    if (position === session.pointerPosition) return;
    session.pointerPosition = position;
    const fraction = clamp(position - session.offset, 0, 1);
    if (session.chooseDirection) {
      const direction = fraction - scale.fraction(session.start);
      if (!direction) return;
      session.chooseDirection = false;
      session.index = direction < 0 ? 0 : 1;
      thumbs.current[session.index]?.focus({ preventScroll: true });
      setPressed(session.index);
      setLastActive(session.index);
    }
    session.latest = change(session.index, min + fraction * scale.span, session.latest);
  }

  function startPointer(event: PointerEvent<HTMLDivElement>) {
    if (disabled || drag.current || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    const fraction = pointerFraction(event);
    const first = scale.fraction(values[0]);
    const second = values[1] === undefined ? undefined : scale.fraction(values[1]);
    const samePosition = second === first;
    const index = second === undefined ? 0 : samePosition
      ? (fraction === first ? lastActive : fraction < first ? 0 : 1)
      : (Math.abs(fraction - first) <= Math.abs(fraction - second) ? 0 : 1);
    const start = values[index]!;
    const face = thumbs.current[index]?.firstElementChild?.getBoundingClientRect();
    const onFace = face && event.clientX >= face.left && event.clientX <= face.right
      && event.clientY >= face.top && event.clientY <= face.bottom;
    const session: Drag = { index, start, latest: start, pointerId: event.pointerId,
      offset: onFace ? fraction - scale.fraction(start) : 0, pointerPosition: onFace ? fraction : NaN,
      chooseDirection: !!(samePosition && onFace) };
    drag.current = session;
    event.currentTarget.setPointerCapture(event.pointerId);
    thumbs.current[index]?.focus({ preventScroll: true });
    setPressed(index);
    setLastActive(index);
    if (!onFace) movePointer(event, session);
  }

  function finishPointer(event: PointerEvent<HTMLDivElement>) {
    const session = drag.current;
    if (!session || session.pointerId !== event.pointerId) return;
    if (!disabled && event.type === 'pointerup') movePointer(event, session);
    drag.current = null;
    setPressed(undefined);
    setDragging(false);
    commit(session);
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>, index: Thumb) {
    if (disabled || drag.current || event.altKey || event.ctrlKey || event.metaKey) return;
    const previous = key.current?.index === index ? key.current.latest : values[index]!;
    const rtl = !vertical && getComputedStyle(event.currentTarget).direction === 'rtl';
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = scale.move(previous, rtl ? -1 : 1); break;
      case 'ArrowLeft': next = scale.move(previous, rtl ? 1 : -1); break;
      case 'ArrowUp': next = scale.move(previous, 1); break;
      case 'ArrowDown': next = scale.move(previous, -1); break;
      case 'PageUp': next = scale.move(previous, 10); break;
      case 'PageDown': next = scale.move(previous, -10); break;
      case 'Home': next = limits(index)[0]; break;
      case 'End': next = limits(index)[1]; break;
      default: return;
    }
    event.preventDefault();
    const start = key.current?.index === index ? key.current.start : previous;
    key.current = { index, start, latest: change(index, next, previous) };
  }

  function finishKey(index: Thumb) {
    if (key.current?.index !== index) return;
    const session = key.current;
    key.current = null;
    commit(session);
  }

  const endpoints = showEndpoints || minLabel != null || maxLabel != null;
  const tickLabels = tickMarks.some(([, tickLabel]) => showTickLabels || tickLabel != null);

  return <div id={id} dir={dir} className={clsx('rds-linear-track', 'rds-slider', className)}
    data-size={size} data-color={color} data-appearance={appearance} data-orientation={orientation}
    data-disabled={disabled || undefined} data-invalid={invalid || undefined}
    role={isRange || showNumberInput ? 'group' : undefined}
    aria-labelledby={(isRange || showNumberInput) ? labelledBy : undefined}
    aria-label={(isRange || showNumberInput) && !labelledBy ? ariaLabel : undefined}>
    {(label || showValue) && <div className="rds-slider__header">
      {label && <span id={labelId}>{label}</span>}
      {showValue && <bdi className="rds-slider__current" aria-hidden="true">{values.map(format).join(' – ')}</bdi>}
    </div>}
    {description != null && <div className="rds-slider__description" id={descriptionId}>{description}</div>}
    <div className="rds-slider__viewport" data-indicator={!!valueIndicator || undefined}
      data-tick-labels={tickLabels || undefined} data-endpoints={endpoints || undefined}>
      <div className="rds-slider__track-layout">
        {leadingIcon && <span className="rds-slider__icon" aria-hidden="true">{leadingIcon}</span>}
        <div className="rds-slider__interaction" data-pressed={!disabled && pressed != null || undefined}
          data-dragging={!disabled && dragging || undefined} onPointerDown={startPointer}
          onPointerMove={event => {
            const session = drag.current;
            if (disabled || !session || session.pointerId !== event.pointerId) return;
            setDragging(true);
            movePointer(event, session);
          }}
          onPointerUp={finishPointer} onPointerCancel={finishPointer} onLostPointerCapture={finishPointer}>
          <div className="rds-slider__axis" ref={axis}>
            <div className="rds-linear-track__rail rds-slider__rail" aria-hidden="true">
              {appearance === 'filled' && fillOrigin !== fillValue && <div className="rds-linear-track__fill rds-slider__fill"
                style={{ '--rds-slider-fill-start': `${Math.min(fillOrigin, fillValue) * 100}%`,
                  '--rds-slider-fill-end': `${(1 - Math.max(fillOrigin, fillValue)) * 100}%` } as CSSProperties} />}
            </div>
            {tickMarks.map(([value, tickLabel], index) => {
              const previous = tickMarks[index - 1]?.[0];
              const next = tickMarks[index + 1]?.[0];
              const interval = Math.min(previous == null ? 1 : scale.fraction(value) - scale.fraction(previous),
                next == null ? 1 : scale.fraction(next) - scale.fraction(value));
              return <span key={value} className="rds-slider__tick" aria-hidden="true"
                style={{ '--rds-slider-point': `${scale.fraction(value) * 100}%`,
                  '--rds-slider-tick-interval': `${interval * 100}%` } as CSSProperties}>
                <span className="rds-slider__tick-mark" />
                {(showTickLabels || tickLabel != null) && <span className="rds-slider__tick-label"><bdi>{tickLabel ?? format(value)}</bdi></span>}
              </span>;
            })}
            {values.map((value, rawIndex) => {
              const index = rawIndex as Thumb;
              const suffix = thumbLabels?.[index];
              const suffixId = `${baseId}-thumb-${index}`;
              const [lower, upper] = limits(index);
              return <div key={index} className="rds-slider__thumb-anchor" data-active={index === active || undefined}
                style={{ '--rds-slider-point': `${scale.fraction(value) * 100}%` } as CSSProperties}>
                {suffix && labelledBy && <span hidden id={suffixId}>{suffix}</span>}
                <div ref={element => { thumbs.current[index] = element; }} className="rds-slider__thumb" role="slider"
                  tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined} aria-invalid={invalid || undefined}
                  aria-labelledby={labelledBy && (suffix ? `${labelledBy} ${suffixId}` : labelledBy)}
                  aria-label={!labelledBy ? [ariaLabel, suffix].filter(Boolean).join(' ') : undefined}
                  aria-describedby={describedBy} aria-orientation={orientation} aria-valuemin={lower} aria-valuemax={upper}
                  aria-valuenow={value} aria-valuetext={formatValue ? format(value) : undefined}
                  data-pressed={!disabled && pressed === index || undefined}
                  onFocus={() => { setFocused(index); setLastActive(index); }}
                  onBlur={() => { setFocused(undefined); finishKey(index); }}
                  onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(index); }}
                  onPointerLeave={() => setHovered(previous => previous === index ? undefined : previous)}
                  onKeyDown={event => handleKey(event, index)} onKeyUp={() => finishKey(index)}>
                  <span className="rds-slider__thumb-face" />
                </div>
              </div>;
            })}
            {endpoints && <div className="rds-slider__endpoints" aria-hidden="true">
              <bdi>{minLabel ?? format(min)}</bdi><bdi>{maxLabel ?? format(max)}</bdi>
            </div>}
          </div>
          {valueIndicator && <ValueIndicator text={format(values[active] ?? values[0])}
            fraction={scale.fraction(values[active] ?? values[0])} visible={indicatorVisible} />}
        </div>
        {trailingIcon && <span className="rds-slider__icon" data-trailing aria-hidden="true">{trailingIcon}</span>}
      </div>
    </div>
    {showNumberInput && <div className="rds-slider__numbers">
      {values.map((value, rawIndex) => {
        const index = rawIndex as Thumb;
        const [lower, upper] = limits(index);
        return <SliderNumberField key={index} value={value} min={lower} max={upper} step={scale.inputStep(lower, upper)}
          size={size} disabled={disabled} invalid={invalid} describedBy={describedBy} fa={fa}
          label={thumbLabels?.[index] ?? label ?? props['aria-label'] ?? (fa ? 'مقدار' : 'Value')}
          change={raw => change(index, raw)} commit={(start, latest) => commit({ index, start, latest })} />;
      })}
    </div>}
  </div>;
}
