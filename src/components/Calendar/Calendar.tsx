import * as React from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import Button from '../Button';
import IconButton from '../IconButton';
import { cn } from '../../lib/cn';
import { useNumerals } from '../Input/Numerals';
import { displayDigits } from '../../utils/dateTime';
import { GregorianDayPicker, PersianDayPicker, getDefaultClassNames, type Labels, type Matcher } from './engine';
import { CalendarPickerPanel } from './CalendarPickerPanel';
import { CalendarDayButton, CalendarDropdown } from './CalendarControls';
import { calendarParts, fullDayLabel, getDateTimeFormat, safeDate, startOfCalendarMonth, visibleLocale } from './dates';
import type { CalendarProps, CalendarView } from './Calendar.types';
export type { CalendarProps, CalendarSystem, CalendarCaptionLayout, CalendarDateRange, CalendarMatcher } from './Calendar.types';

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
  const preferred = useNumerals();
  const digits = props.numerals ?? (calendar === 'jalali' ? preferred : 'latn');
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
        year: 'numeric', numberingSystem: digits,
        ...(timeZone ? { timeZone } : {}),
      }).format(safeDate(date)),
    [calendar, timeZone, digits],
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
      labelWeekNumber: (weekNumber) => `هفته ${displayDigits(weekNumber, digits === 'latn' ? 'latn' : 'arabext')}`,
      labelWeekNumberHeader: () => 'شماره هفته',
    }),
    [calendar, timeZone, monthName, yearLabel, digits],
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
        numerals={digits}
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

export { Calendar, CalendarDayButton };
export default Calendar;
