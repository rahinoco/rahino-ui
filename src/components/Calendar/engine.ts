// The only dependency boundary for DayPicker. Never patch shared engine prototypes.
export { DayPicker as GregorianDayPicker, getDefaultClassNames, useDayPicker } from 'react-day-picker';
export type { DateRange, DayButton, DropdownProps, Labels, Matcher } from 'react-day-picker';
export { DayPicker as PersianDayPicker } from 'react-day-picker/persian';
