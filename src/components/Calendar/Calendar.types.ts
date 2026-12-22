import type * as React from 'react';
import type { ButtonAppearance } from '../Button';
import type { DateRange, GregorianDayPicker, Matcher } from './engine';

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

export type CalendarView = 'days' | 'months' | 'years';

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
