import * as React from 'react';
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { DURATION } from '../../foundations/metrics';
import Button, { type ButtonAppearance } from '../Button';
import IconButton from '../IconButton';
import { cn } from '../../lib/cn';
import type { CalendarSystem, CalendarView } from './Calendar.types';
import { calendarParts, startOfCalendarMonth } from './dates';

const YEARS_PER_PAGE = 12;

export function CalendarPickerPanel({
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
