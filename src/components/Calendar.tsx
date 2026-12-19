import * as React from 'react';
import { DURATION } from '../foundations/canonical/Motion';
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import {
  DateLib,
  DayPicker as GregorianDayPicker,
  getDefaultClassNames,
  useDayPicker,
  type DateRange,
  type DayButton,
  type DropdownProps,
  type Labels,
  type Matcher,
} from 'react-day-picker';
import { DayPicker as PersianDayPicker } from 'react-day-picker/persian';

import Button, { type ButtonAppearance } from '@/components/Button';
import IconButton from '@/components/IconButton';
import Select from '@/components/Select';
import { cn } from '@/lib/cn';
import { toPersianDigits } from '@/utils/persianDigits';

/**
 * Calendar — integrated from DIG Design System (`https://docs.digdesign.ir/r/calendar.json`, v1.0.2).
 * Engine: `react-day-picker` (v9) + `react-day-picker/persian` (`date-fns-jalali`).
 *
 * Licensing & attribution:
 * - Source: https://docs.digdesign.ir/docs/components/calendar
 * - Attribution: DIG Design System team (no explicit OSI license header in registry item).
 * - RDS adaptations: defaults `calendar` to `'jalali'` (supports `'gregorian'`), reuses RDS
 *   `Button`, `IconButton`, `cn`, `toPersianDigits`, Lucide icons, and isolated `rds-calendar*`
 *   token-bound CSS.
 */

export type CalendarSystem = 'gregorian' | 'jalali';

/**
 * Header layout:
 * - `panel` (default): month and year names are buttons that switch the grid to a month/year picker.
 * - `label`: plain text caption with prev/next arrows only.
 * - `dropdown*`: RDS Select controls with DayPicker navigation options.
 */
export type CalendarCaptionLayout =
  | 'panel'
  | 'label'
  | 'dropdown'
  | 'dropdown-months'
  | 'dropdown-years';

type CalendarView = 'days' | 'months' | 'years';

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const YEARS_PER_PAGE = 12;

// Cache pure digit maps on DateLib.prototype so react-day-picker does not rebuild
// Intl.NumberFormat(0..9) on every cell render.
const digitMapCache = new Map<string, Record<string, string>>();
const dateLibProto = DateLib.prototype as unknown as {
  getDigitMap?: ((this: DateLib) => Record<string, string>) & { __rdsCached?: boolean };
};
const origGetDigitMap = dateLibProto.getDigitMap;
if (typeof origGetDigitMap === 'function' && !origGetDigitMap.__rdsCached) {
  const cachedGetDigitMap = function (this: DateLib): Record<string, string> {
    const key = this.options.numerals ?? 'latn';
    let map = digitMapCache.get(key);
    if (!map) {
      map = origGetDigitMap.call(this);
      digitMapCache.set(key, map);
    }
    return map;
  };
  cachedGetDigitMap.__rdsCached = true;
  dateLibProto.getDigitMap = cachedGetDigitMap;
}

const dtfCache = new Map<string, Intl.DateTimeFormat>();
function getDateTimeFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${options.timeZone ?? ''}|${options.weekday ?? ''}|${options.year ?? ''}|${options.month ?? ''}|${options.day ?? ''}|${options.hour ?? ''}|${options.hourCycle ?? ''}`;
  let dtf = dtfCache.get(key);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat(locale, options);
    dtfCache.set(key, dtf);
  }
  return dtf;
}

/** Display locale for screen-reader labels (Persian month names and numerals in the active calendar). */
function displayLocale(calendar: CalendarSystem): string {
  return calendar === 'jalali' ? 'fa-IR-u-ca-persian' : 'fa-IR-u-ca-gregory';
}

/** Visible caption locale: Persian for Jalali, Latin/English for Gregorian. */
function visibleLocale(calendar: CalendarSystem): string {
  return calendar === 'jalali' ? 'fa-IR-u-ca-persian' : 'en-US-u-ca-gregory';
}

function safeDate(date: Date): Date {
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

/** Numeric year/month/day in the selected calendar system (and optional IANA timezone). */
function calendarParts(date: Date, calendar: CalendarSystem, timeZone?: string) {
  const parts = getDateTimeFormat(
    calendar === 'jalali' ? 'en-u-ca-persian' : 'en-u-ca-gregory',
    {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      ...(timeZone ? { timeZone } : {}),
    },
  ).formatToParts(safeDate(date));

  const valueOf = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: valueOf('year'),
    month: valueOf('month'),
    day: valueOf('day'),
  };
}

/** Full spoken date label for screen readers in the active calendar system. */
function fullDayLabel(date: Date, calendar: CalendarSystem, timeZone?: string): string {
  return getDateTimeFormat(displayLocale(calendar), {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(timeZone ? { timeZone } : {}),
  }).format(safeDate(date));
}

function centerAtNoon(date: Date, timeZone?: string): Date {
  const base = safeDate(date);
  if (!timeZone) {
    return new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12);
  }
  const hourStr = getDateTimeFormat('en-US', {
    hour: 'numeric',
    hourCycle: 'h23',
    timeZone,
  }).format(base);
  const hour = Number(hourStr);
  if (Number.isNaN(hour)) return base;
  return new Date(base.getTime() + (12 - hour) * HOUR_MS);
}

/**
 * Resolves the first day of `(year, month)` in the selected calendar system as a JS `Date`.
 * Anchors at noon so DST / historical midnight offset transitions do not shift the day.
 */
function startOfCalendarMonth(
  year: number,
  month: number,
  calendar: CalendarSystem,
  from: Date,
  timeZone?: string,
): Date {
  const target = year * 12 + (month - 1);
  let date = centerAtNoon(from, timeZone);

  for (let step = 0; step < 120; step++) {
    const parts = calendarParts(date, calendar, timeZone);
    const current = parts.year * 12 + (parts.month - 1);

    if (current === target) {
      const first = new Date(date.getTime() - (parts.day - 1) * DAY_MS);
      return centerAtNoon(first, timeZone);
    }

    const distance = target - current;
    date = new Date(
      date.getTime() +
        Math.sign(distance) * Math.min(Math.abs(distance) * 28, 3_650) * DAY_MS,
    );
  }

  return date;
}

/**
 * Preserves discriminated selection unions (`mode="single" | "range" | "multiple"`)
 * when omitting `captionLayout` from `DayPickerProps`.
 */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type CalendarDateRange = DateRange;
export type CalendarMatcher = Matcher;

export type CalendarProps = DistributiveOmit<
  React.ComponentProps<typeof GregorianDayPicker>,
  'captionLayout'
> & {
  /** Calendar system. Defaults to `'jalali'` (supports `'gregorian'`). */
  calendar?: CalendarSystem;
  /** Root `data-slot` attribute. Defaults to `'calendar'`. */
  slot?: string;
  /** Header caption layout. Defaults to `'panel'`. */
  captionLayout?: CalendarCaptionLayout;
  /** RDS Button appearance for header navigation and caption buttons. Defaults to `'ghost'`. */
  buttonAppearance?: ButtonAppearance;
  /** Official holidays matcher (styled with error ink, remains selectable unless also in `disabled`). */
  holidays?: Matcher | Matcher[];
  /** Weekend weekday indices (`0` Sunday .. `6` Saturday). Defaults to `[5]` (Friday); `false` disables. */
  weekend?: number[] | false;
};

function Calendar({
  className,
  classNames,
  slot = 'calendar',
  calendar = 'jalali',
  dir,
  showOutsideDays = true,
  fixedWeeks = true,
  captionLayout = 'panel',
  buttonAppearance = 'ghost',
  formatters,
  components,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  startMonth,
  endMonth,
  holidays,
  weekend = [5],
  modifiers,
  modifiersClassNames,
  labels,
  timeZone,
  noonSafe,
  ...props
}: CalendarProps) {
  const defaultClassNames = getDefaultClassNames();

  const resolvedDir: 'rtl' | 'ltr' =
    dir === 'rtl' || dir === 'ltr' ? dir : calendar === 'jalali' ? 'rtl' : 'ltr';

  const [view, updateView] = React.useState<CalendarView>('days');
  const [hasNavigated, setHasNavigated] = React.useState(false);
  function setView(next: CalendarView) {
    setHasNavigated(true);
    updateView(next);
  }
  const captionToRestore = React.useRef<'months' | 'years' | null>(null);
  const monthCaptionRef = React.useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const yearCaptionRef = React.useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  React.useEffect(() => {
    if (view !== 'days' || captionToRestore.current === null) return;
    const captionRef = captionToRestore.current === 'months' ? monthCaptionRef : yearCaptionRef;
    captionToRestore.current = null;
    captionRef.current?.focus({ preventScroll: true });
  }, [view]);
  const [monthState, setMonthState] = React.useState<Date>(
    () => monthProp ?? defaultMonth ?? new Date(),
  );
  const month = monthProp ?? monthState;

  const goToMonth = React.useCallback(
    (next: Date) => {
      if (monthProp === undefined) setMonthState(next);
      onMonthChange?.(next);
    },
    [monthProp, onMonthChange],
  );

  const monthName = React.useCallback(
    (date: Date) =>
      getDateTimeFormat(visibleLocale(calendar), {
        month: 'long',
        ...(timeZone ? { timeZone } : {}),
      }).format(safeDate(date)),
    [calendar, timeZone],
  );

  const yearLabel = React.useCallback(
    (date: Date) =>
      getDateTimeFormat(visibleLocale(calendar), {
        year: 'numeric',
        ...(timeZone ? { timeZone } : {}),
      }).format(safeDate(date)),
    [calendar, timeZone],
  );

  const persianLabels: Partial<Labels> = React.useMemo(
    () => ({
      labelNav: () => 'ناوبری ماه',
      labelPrevious: () => 'ماه قبل',
      labelNext: () => 'ماه بعد',
      labelGrid: (date) => `${monthName(date)} ${yearLabel(date)}`,
      labelGridcell: (date) => fullDayLabel(date, calendar, timeZone),
      labelDayButton: (date, dayModifiers) => {
        const label = fullDayLabel(date, calendar, timeZone);
        return dayModifiers.holiday ? `${label}، تعطیل` : label;
      },
      labelWeekday: (date) =>
        getDateTimeFormat('fa-IR', {
          weekday: 'long',
          ...(timeZone ? { timeZone } : {}),
        }).format(safeDate(date)),
      labelMonthDropdown: () => 'ماه',
      labelYearDropdown: () => 'سال',
      labelWeekNumber: (weekNumber) => `هفته ${toPersianDigits(weekNumber)}`,
      labelWeekNumberHeader: () => 'شماره هفته',
    }),
    [calendar, timeZone, monthName, yearLabel],
  );

  const anchorYear = calendarParts(month, calendar, timeZone).year;
  const resolvedStartMonth = React.useMemo(
    () => startMonth ?? startOfCalendarMonth(anchorYear - 100, 1, calendar, month, timeZone),
    [startMonth, anchorYear, calendar, timeZone],
  );
  const resolvedEndMonth = React.useMemo(
    () => endMonth ?? startOfCalendarMonth(anchorYear + 10, 12, calendar, month, timeZone),
    [endMonth, anchorYear, calendar, timeZone],
  );

  const rootClassName = cn('rds-calendar', hasNavigated && 'rds-calendar--transition', className);

  const mergedClassNames = {
    ...classNames,
    root: cn('rds-calendar__root', defaultClassNames.root, classNames?.root),
    months: cn('rds-calendar__months', defaultClassNames.months, classNames?.months),
    month: cn('rds-calendar__month', defaultClassNames.month, classNames?.month),
    nav: cn('rds-calendar__nav', defaultClassNames.nav, classNames?.nav),
    button_previous: cn(
      'rds-calendar__nav-button rds-calendar__nav-button--previous',
      defaultClassNames.button_previous,
      classNames?.button_previous,
    ),
    button_next: cn(
      'rds-calendar__nav-button rds-calendar__nav-button--next',
      defaultClassNames.button_next,
      classNames?.button_next,
    ),
    month_caption: cn(
      'rds-calendar__caption',
      defaultClassNames.month_caption,
      classNames?.month_caption,
    ),
    dropdowns: cn(
      'rds-calendar__dropdowns',
      defaultClassNames.dropdowns,
      classNames?.dropdowns,
    ),
    dropdown_root: cn(
      'rds-calendar__dropdown-root',
      defaultClassNames.dropdown_root,
      classNames?.dropdown_root,
    ),
    dropdown: cn(
      'rds-calendar__dropdown',
      defaultClassNames.dropdown,
      classNames?.dropdown,
    ),
    caption_label: cn(
      'rds-calendar__caption-label',
      defaultClassNames.caption_label,
      classNames?.caption_label,
    ),
    month_grid: cn('rds-calendar__grid', defaultClassNames.month_grid, classNames?.month_grid),
    weekdays: cn('rds-calendar__weekdays', defaultClassNames.weekdays, classNames?.weekdays),
    weekday: cn('rds-calendar__weekday', defaultClassNames.weekday, classNames?.weekday),
    week: cn('rds-calendar__week', defaultClassNames.week, classNames?.week),
    week_number_header: cn(
      'rds-calendar__week-number-header',
      defaultClassNames.week_number_header,
      classNames?.week_number_header,
    ),
    week_number: cn(
      'rds-calendar__week-number',
      defaultClassNames.week_number,
      classNames?.week_number,
    ),
    day: cn(
      'rds-calendar__day',
      defaultClassNames.day,
      classNames?.day,
    ),
    day_button: cn(defaultClassNames.day_button, classNames?.day_button),
    range_start: cn(
      'rds-calendar__day--range-start',
      defaultClassNames.range_start,
      classNames?.range_start,
    ),
    range_middle: cn(
      'rds-calendar__day--range-middle',
      defaultClassNames.range_middle,
      classNames?.range_middle,
    ),
    range_end: cn(
      'rds-calendar__day--range-end',
      defaultClassNames.range_end,
      classNames?.range_end,
    ),
    today: cn('rds-calendar__day--today', defaultClassNames.today, classNames?.today),
    outside: cn('rds-calendar__day--outside', defaultClassNames.outside, classNames?.outside),
    disabled: cn('rds-calendar__day--disabled', defaultClassNames.disabled, classNames?.disabled),
    hidden: cn('rds-calendar__day--hidden', defaultClassNames.hidden, classNames?.hidden),
  };

  const mergedComponents = React.useMemo(
    () => ({
      Root: ({
        className: rClassName,
        rootRef,
        ...rootProps
      }: React.HTMLAttributes<HTMLDivElement> & { rootRef?: React.Ref<HTMLDivElement> }) => (
        <div
          data-slot={slot}
          data-calendar={calendar}
          ref={(node) => {
            if (typeof rootRef === 'function') rootRef(node);
            else if (rootRef && 'current' in rootRef) {
              (rootRef as { current: HTMLDivElement | null }).current = node;
            }
          }}
          className={cn(rClassName)}
          {...rootProps}
        />
      ),
      PreviousMonthButton: ({
        className: btnClassName,
        'aria-label': ariaLabel,
        'aria-disabled': ariaDisabled,
        disabled: btnDisabled,
        children,
        ...btnProps
      }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
        <IconButton
          appearance={buttonAppearance}
          size="sm"
          mirror
          disabled={Boolean(btnDisabled || ariaDisabled === true || ariaDisabled === 'true')}
          aria-label={ariaLabel ?? 'ماه قبل'}
          className={btnClassName}
          {...(btnProps as Record<string, unknown>)}
        >
          {children}
        </IconButton>
      ),
      NextMonthButton: ({
        className: btnClassName,
        'aria-label': ariaLabel,
        'aria-disabled': ariaDisabled,
        disabled: btnDisabled,
        children,
        ...btnProps
      }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
        <IconButton
          appearance={buttonAppearance}
          size="sm"
          mirror
          disabled={Boolean(btnDisabled || ariaDisabled === true || ariaDisabled === 'true')}
          aria-label={ariaLabel ?? 'ماه بعد'}
          className={btnClassName}
          {...(btnProps as Record<string, unknown>)}
        >
          {children}
        </IconButton>
      ),
      Chevron: ({
        className: chevronClassName,
        orientation,
      }: {
        className?: string;
        orientation?: 'left' | 'right' | 'up' | 'down';
      }) => {
        if (orientation === 'left') return <ChevronLeft className={chevronClassName} />;
        if (orientation === 'right') return <ChevronRight className={chevronClassName} />;
        if (orientation === 'up') return <ChevronUp className={chevronClassName} />;
        return <ChevronDown className={chevronClassName} />;
      },
      DayButton: CalendarDayButton,
      Dropdown: CalendarDropdown,
      WeekNumber: ({
        children,
        week: _week,
        ...weekNumberProps
      }: React.TdHTMLAttributes<HTMLTableCellElement> & { week?: unknown }) => (
        <td {...weekNumberProps} className={cn('rds-calendar__week-number-cell', weekNumberProps.className)}>
          {children}
        </td>
      ),
      ...(captionLayout === 'panel'
        ? {
            MonthCaption: ({
              calendarMonth,
              displayIndex,
              className: captionClassName,
              ...captionProps
            }: {
              calendarMonth: { date: Date };
              displayIndex: number;
            } & React.HTMLAttributes<HTMLDivElement>) => (
              <div
                className={cn(mergedClassNames.month_caption, captionClassName)}
                {...captionProps}
              >
                <div className="rds-calendar__caption-buttons">
                  <Button
                    ref={displayIndex === 0 ? monthCaptionRef : undefined}
                    type="button"
                    appearance={buttonAppearance}
                    size="sm"
                    iconEnd={<ChevronDown />}
                    className="rds-calendar__caption-button"
                    onClick={() => {
                      captionToRestore.current = 'months';
                      goToMonth(calendarMonth.date);
                      setView('months');
                    }}
                  >
                    <span className={calendar === 'gregorian' ? 'rds-latin' : undefined}>
                      {monthName(calendarMonth.date)}
                    </span>
                    <span className="rds-calendar__sr-only">، انتخاب ماه</span>
                  </Button>
                  <Button
                    ref={displayIndex === 0 ? yearCaptionRef : undefined}
                    type="button"
                    appearance={buttonAppearance}
                    size="sm"
                    className="rds-calendar__caption-button rds-calendar__caption-button--year"
                    onClick={() => {
                      captionToRestore.current = 'years';
                      goToMonth(calendarMonth.date);
                      setView('years');
                    }}
                  >
                    <span className={calendar === 'gregorian' ? 'rds-latin' : undefined}>
                      {yearLabel(calendarMonth.date)}
                    </span>
                    <span className="rds-calendar__sr-only">، انتخاب سال</span>
                  </Button>
                </div>
              </div>
            ),
          }
        : {}),
      ...components,
    }),
    [
      slot,
      calendar,
      buttonAppearance,
      captionLayout,
      mergedClassNames.month_caption,
      goToMonth,
      monthName,
      yearLabel,
      components,
    ],
  );

  const mergedFormatters = React.useMemo(
    () => ({
      formatMonthDropdown: (date: Date) =>
        getDateTimeFormat(calendar === 'jalali' ? 'fa-IR-u-ca-persian' : 'en-US-u-ca-gregory', {
          month: 'short',
          ...(timeZone ? { timeZone } : {}),
        }).format(safeDate(date)),
      ...formatters,
    }),
    [calendar, timeZone, formatters],
  );

  if (captionLayout === 'panel' && view !== 'days') {
    return (
      <CalendarPickerPanel
        key={view + month.getTime()}
        view={view}
        month={month}
        calendar={calendar}
        slot={slot}
        dir={resolvedDir}
        className={rootClassName}
        buttonAppearance={buttonAppearance}
        showWeekNumber={props.showWeekNumber}
        fixedWeeks={fixedWeeks}
        startMonth={resolvedStartMonth}
        endMonth={resolvedEndMonth}
        timeZone={timeZone}
        monthName={monthName}
        yearLabel={yearLabel}
        onBack={() => setView(view === 'years' ? 'months' : 'days')}
        onSwitchView={setView}
        onPick={(next) => {
          goToMonth(next);
          setView(view === 'years' ? 'months' : 'days');
        }}
      />
    );
  }

  const holidayMatchers: Matcher[] = [
    ...(weekend && weekend.length > 0 ? [{ dayOfWeek: weekend }] : []),
    ...(holidays ? (Array.isArray(holidays) ? holidays : [holidays]) : []),
  ];

  const shared = {
    dir: resolvedDir,
    showOutsideDays,
    fixedWeeks,
    timeZone,
    noonSafe: noonSafe ?? Boolean(timeZone),
    modifiers: {
      ...(holidayMatchers.length > 0 ? { holiday: holidayMatchers } : {}),
      ...modifiers,
    },
    modifiersClassNames: {
      holiday: 'rds-calendar__day--holiday',
      ...modifiersClassNames,
    },
    className: rootClassName,
    captionLayout: captionLayout === 'panel' ? ('label' as const) : captionLayout,
    month,
    onMonthChange: goToMonth,
    startMonth: resolvedStartMonth,
    endMonth: resolvedEndMonth,
    classNames: mergedClassNames,
    components: mergedComponents,
    labels: { ...persianLabels, ...labels },
  };

  if (calendar === 'jalali') {
    return (
      <PersianDayPicker
        {...shared}
        formatters={mergedFormatters}
        {...(props as React.ComponentProps<typeof PersianDayPicker>)}
      />
    );
  }

  return (
    <GregorianDayPicker
      {...shared}
      formatters={mergedFormatters}
      {...props}
    />
  );
}

function CalendarPickerPanel({
  view,
  month,
  calendar,
  slot,
  dir,
  className,
  buttonAppearance,
  showWeekNumber,
  fixedWeeks,
  startMonth,
  endMonth,
  timeZone,
  monthName,
  yearLabel,
  onBack,
  onSwitchView,
  onPick,
}: {
  view: Exclude<CalendarView, 'days'>;
  month: Date;
  calendar: CalendarSystem;
  slot: string;
  dir: 'rtl' | 'ltr';
  className?: string;
  buttonAppearance: ButtonAppearance;
  showWeekNumber?: boolean;
  fixedWeeks: boolean;
  startMonth?: Date;
  endMonth?: Date;
  timeZone?: string;
  monthName: (date: Date) => string;
  yearLabel: (date: Date) => string;
  onBack: () => void;
  onSwitchView: (view: CalendarView) => void;
  onPick: (date: Date) => void;
}) {
  const [pending, setPending] = React.useState<Date>();
  const current = calendarParts(month, calendar, timeZone);
  const highlighted = pending ? calendarParts(pending, calendar, timeZone) : current;
  const pickRef = React.useRef(onPick);
  React.useLayoutEffect(() => { pickRef.current = onPick; }, [onPick]);
  React.useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => pickRef.current(pending), parseFloat(DURATION.feedback));
    return () => window.clearTimeout(timer);
  }, [pending]);
  const titleRef = React.useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  React.useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [view]);

  const bounds = React.useMemo(() => {
    const startParts = startMonth
      ? calendarParts(startMonth, calendar, timeZone)
      : { year: current.year - 80, month: 1, day: 1 };
    const endParts = endMonth
      ? calendarParts(endMonth, calendar, timeZone)
      : { year: current.year + 10, month: 12, day: 1 };
    const first = startParts.year;
    const last = Math.max(endParts.year, first);
    return {
      first,
      last,
      firstIndex: startParts.year * 12 + (startParts.month - 1),
      lastIndex: Math.max(endParts.year * 12 + (endParts.month - 1), startParts.year * 12 + (startParts.month - 1)),
    };
  }, [startMonth, endMonth, calendar, current.year, timeZone]);

  const [pageYear, setPageYear] = React.useState(current.year);
  const [yearPageStart, setYearPageStart] = React.useState(
    () =>
      bounds.first +
      Math.floor((current.year - bounds.first) / YEARS_PER_PAGE) * YEARS_PER_PAGE,
  );

  const months = React.useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) =>
        startOfCalendarMonth(pageYear, index + 1, calendar, month, timeZone),
      ),
    [pageYear, calendar, month, timeZone],
  );

  const years = React.useMemo(
    () =>
      Array.from({ length: YEARS_PER_PAGE }, (_, index) => yearPageStart + index).filter(
        (year) => year >= bounds.first && year <= bounds.last,
      ),
    [yearPageStart, bounds],
  );

  const isMonths = view === 'months';
  const canGoBack = isMonths
    ? pageYear - 1 >= bounds.first
    : yearPageStart - YEARS_PER_PAGE >= bounds.first;
  const canGoForward = isMonths
    ? pageYear + 1 <= bounds.last
    : yearPageStart + YEARS_PER_PAGE <= bounds.last;

  const step = (direction: -1 | 1) => {
    setPending(undefined);
    if (isMonths) {
      setPageYear((year) =>
        Math.min(Math.max(year + direction, bounds.first), bounds.last),
      );
      return;
    }
    setYearPageStart((start) => {
      const next = start + direction * YEARS_PER_PAGE;
      return next < bounds.first ? start : next > bounds.last ? start : next;
    });
  };

  const title = isMonths
    ? yearLabel(startOfCalendarMonth(pageYear, 1, calendar, month, timeZone))
    : `${yearLabel(startOfCalendarMonth(years[0] ?? bounds.first, 1, calendar, month, timeZone))} – ${yearLabel(
        startOfCalendarMonth(
          years[years.length - 1] ?? bounds.last,
          1,
          calendar,
          month,
          timeZone,
        ),
      )}`;

  return (
    <div
      data-slot={slot}
      data-calendar={calendar}
      data-week-numbers={showWeekNumber}
      data-fixed-weeks={fixedWeeks}
      dir={dir}
      className={cn('rds-calendar rds-calendar--panel', className)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        onBack();
      }}
    >
      <div className="rds-calendar__panel-header">
        <IconButton
          appearance={buttonAppearance}
          size="sm"
          mirror
          className="rds-calendar__nav-button"
          onClick={onBack}
          aria-label={isMonths ? 'بازگشت به تقویم' : 'بازگشت به فهرست ماه‌ها'}
        >
          <ArrowLeft />
        </IconButton>

        <Button
          ref={titleRef}
          type="button"
          appearance={buttonAppearance}
          size="sm"
          iconEnd={<ChevronDown />}
          className="rds-calendar__panel-title"
          onClick={() => onSwitchView(isMonths ? 'years' : 'months')}
        >
          <span className={calendar === 'gregorian' ? 'rds-latin' : undefined}>{title}</span>
          <span className="rds-calendar__sr-only">
            {isMonths ? '، انتخاب سال' : '، انتخاب ماه'}
          </span>
        </Button>

        <div className="rds-calendar__panel-arrows">
          <IconButton
            appearance={buttonAppearance}
            size="sm"
            mirror
            className="rds-calendar__nav-button"
            disabled={!canGoBack}
            onClick={() => step(-1)}
            aria-label={isMonths ? 'سال قبل' : 'صفحه قبل'}
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            appearance={buttonAppearance}
            size="sm"
            mirror
            className="rds-calendar__nav-button"
            disabled={!canGoForward}
            onClick={() => step(1)}
            aria-label={isMonths ? 'سال بعد' : 'صفحه بعد'}
          >
            <ChevronRight />
          </IconButton>
        </div>
      </div>

      <div className="rds-calendar__panel-grid">
        {isMonths
          ? months.map((date, index) => {
              const monthIndex = pageYear * 12 + index;
              const isOutOfBounds =
                monthIndex < bounds.firstIndex || monthIndex > bounds.lastIndex;
              const isCurrent =
                index + 1 === highlighted.month && pageYear === highlighted.year;
              return (
                <Button
                  key={index}
                  type="button"
                  appearance={isCurrent ? 'solid' : 'ghost'}
                  intent={isCurrent ? 'brand' : 'neutral'}
                  size="sm"
                  disabled={isOutOfBounds}
                  className="rds-calendar__panel-item"
                  aria-current={isCurrent ? 'date' : undefined}
                  onClick={() => setPending(date)}
                >
                  <span className={calendar === 'gregorian' ? 'rds-latin' : undefined}>{monthName(date)}</span>
                </Button>
              );
            })
          : years.map((year) => {
              const isCurrent = year === highlighted.year;
              const clampedMonth = Math.min(
                Math.max(
                  current.month,
                  year === bounds.first ? (bounds.firstIndex % 12) + 1 : 1,
                ),
                year === bounds.last ? (bounds.lastIndex % 12) + 1 : 12,
              );
              const date = startOfCalendarMonth(
                year,
                clampedMonth,
                calendar,
                month,
                timeZone,
              );
              return (
                <Button
                  key={year}
                  type="button"
                  appearance={isCurrent ? 'solid' : 'ghost'}
                  intent={isCurrent ? 'brand' : 'neutral'}
                  size="sm"
                  className="rds-calendar__panel-item rds-calendar__panel-item--year"
                  aria-current={isCurrent ? 'date' : undefined}
                  onClick={() => setPending(date)}
                >
                  <span className={calendar === 'gregorian' ? 'rds-latin' : undefined}>{yearLabel(date)}</span>
                </Button>
              );
            })}
      </div>
    </div>
  );
}

function CalendarDropdown({
  'aria-label': label,
  className,
  disabled,
  options,
  value,
  onChange,
}: DropdownProps) {
  const { dayPickerProps } = useDayPicker();
  return (
    <Select
      aria-label={label}
      className={className}
      controlSize="sm"
      dir={dayPickerProps.dir === 'rtl' ? 'rtl' : 'ltr'}
      textScript={dayPickerProps.locale?.code?.startsWith('fa') ? 'fa' : 'latin'}
      width="fit"
      searchable={false}
      disabled={disabled}
      options={options?.map((option) => ({ ...option, value: String(option.value) }))}
      value={value == null ? null : String(value)}
      onChange={(next) => {
        // DayPicker reads target.value to apply its calendar-aware month or year change.
        onChange?.({ target: { value: next } } as React.ChangeEvent<HTMLSelectElement>);
      }}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  color: _color,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <button
      ref={ref}
      type="button"
      aria-current={modifiers.today ? 'date' : undefined}
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn('rds-calendar__day-button', defaultClassNames.day_button, className)}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
export default Calendar;
