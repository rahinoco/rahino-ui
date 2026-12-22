import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = path.join(root, 'tmp-verify/calendar');
fs.mkdirSync(outDir, { recursive: true });

await build({
  root,
  configFile: false,
  logLevel: 'error',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.join(root, 'src'),
    },
  },
  build: {
    outDir,
    emptyOutDir: false,
    lib: {
      entry: path.join(root, 'src/components/Calendar/Calendar.tsx'),
      formats: ['es'],
      fileName: () => 'calendar-ssr.mjs',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    },
  },
});

const { Calendar } = await import(pathToFileURL(path.join(outDir, 'calendar-ssr.mjs')).href);

const anchor = new Date(2026, 11, 16, 12); // ۲۵ آذر ۱۴۰۵ / December 16, 2026

// 1. Default Jalali, RTL, Persian numerals, Persian caption & aria labels
const jalaliHtml = renderToStaticMarkup(
  createElement(Calendar, {
    mode: 'single',
    selected: anchor,
    defaultMonth: anchor,
    today: anchor,
  }),
);
assert(jalaliHtml.includes('data-calendar="jalali"'), 'Defaults to Jalali calendar');
assert(jalaliHtml.includes('dir="rtl"'), 'Jalali defaults to RTL');
assert(jalaliHtml.includes('آذر'), 'Renders Persian month name');
assert(jalaliHtml.includes('۱۴۰۵'), 'Renders Persian year numerals');
assert(jalaliHtml.includes('aria-label="ناوبری ماه"'), 'Persian nav aria-label');
assert(jalaliHtml.includes('aria-label="ماه قبل"'), 'Persian prev aria-label');
assert(jalaliHtml.includes('aria-label="ماه بعد"'), 'Persian next aria-label');
assert(jalaliHtml.includes('data-selected-single="true"'), 'Marks selected single day');
assert(jalaliHtml.includes('rds-calendar__day--today'), 'Marks today');
assert(!jalaliHtml.includes('\u0654'), 'Omits U+0654 combining ezafe mark in labels');

// 2. Gregorian mode: defaults to LTR, Latin numerals, English month name
const gregHtml = renderToStaticMarkup(
  createElement(Calendar, {
    calendar: 'gregorian',
    mode: 'single',
    selected: anchor,
    defaultMonth: anchor,
    today: anchor,
  }),
);
assert(gregHtml.includes('data-calendar="gregorian"'), 'Supports Gregorian calendar');
assert(gregHtml.includes('dir="ltr"'), 'Gregorian defaults to LTR');
assert(gregHtml.includes('December'), 'Renders English month name');
assert(gregHtml.includes('2026'), 'Renders Latin year digits');

// 3. Explicit dir override
const gregRtl = renderToStaticMarkup(
  createElement(Calendar, {
    calendar: 'gregorian',
    dir: 'rtl',
    defaultMonth: anchor,
  }),
);
assert(gregRtl.includes('dir="rtl"'), 'Explicit dir overrides Gregorian default LTR');

const jalaliLtr = renderToStaticMarkup(
  createElement(Calendar, {
    calendar: 'jalali',
    dir: 'ltr',
    defaultMonth: anchor,
  }),
);
assert(jalaliLtr.includes('dir="ltr"'), 'Explicit dir overrides Jalali default RTL');

const labelOf = (date, calendar = 'jalali', timeZone) =>
  new Intl.DateTimeFormat(calendar === 'jalali' ? 'fa-IR-u-ca-persian' : 'fa-IR-u-ca-gregory', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(timeZone ? { timeZone } : {}),
  }).format(date);

// 4. Jalali leap years & month boundaries (1403 leap = 30 Esfand, 1404 non-leap = 29 Esfand)
const esfand1403 = new Date(2025, 2, 1, 12); // Esfand 1403
const esfand1403Html = renderToStaticMarkup(
  createElement(Calendar, {
    defaultMonth: esfand1403,
    showOutsideDays: false,
  }),
);
assert(esfand1403Html.includes('اسفند') && esfand1403Html.includes('۱۴۰۳'), 'Renders Esfand 1403');
assert(esfand1403Html.includes(labelOf(new Date(2025, 2, 20, 12))), 'Leap year 1403 includes 30 Esfand');

const esfand1404 = new Date(2026, 2, 1, 12); // Esfand 1404
const esfand1404Html = renderToStaticMarkup(
  createElement(Calendar, {
    defaultMonth: esfand1404,
    showOutsideDays: false,
  }),
);
assert(esfand1404Html.includes('اسفند') && esfand1404Html.includes('۱۴۰۴'), 'Renders Esfand 1404');
assert(esfand1404Html.includes(labelOf(new Date(2026, 2, 20, 12))), 'Non-leap year 1404 ends on 29 Esfand (2026-03-20)');
assert(!esfand1404Html.includes(labelOf(new Date(2026, 2, 21, 12))), 'Non-leap year 1404 excludes 1 Farvardin 1405 (2026-03-21)');
assert(!/aria-label="[^"]*۳۰[^"]*اسفند/.test(esfand1404Html), 'Non-leap year 1404 has no 30 Esfand');

// 31-day Farvardin boundary vs 30-day Mehr boundary
const farvardin1405 = new Date(2026, 3, 1, 12); // Farvardin 1405 (31 days)
const farvardinHtml = renderToStaticMarkup(
  createElement(Calendar, { defaultMonth: farvardin1405, showOutsideDays: false }),
);
assert(farvardinHtml.includes(labelOf(new Date(2026, 3, 20, 12))), 'Farvardin has 31 days');

const mehr1405 = new Date(2026, 9, 1, 12); // Mehr 1405 (30 days)
const mehrHtml = renderToStaticMarkup(
  createElement(Calendar, { defaultMonth: mehr1405, showOutsideDays: false }),
);
assert(mehrHtml.includes(labelOf(new Date(2026, 9, 22, 12))), 'Mehr includes day 30');
assert(!mehrHtml.includes(labelOf(new Date(2026, 9, 23, 12))), 'Mehr does not have day 31');

// 5. Timezone consistency across boundaries
// 2025-03-20T00:00:00+03:30 is 2025-03-19T20:30:00Z (Esfand 30 in Tehran, Esfand 29 in NY)
const tehranBoundary = new Date('2025-03-20T00:00:00+03:30');
const tehranHtml = renderToStaticMarkup(
  createElement(Calendar, {
    mode: 'single',
    selected: tehranBoundary,
    defaultMonth: tehranBoundary,
    timeZone: 'Asia/Tehran',
  }),
);
const tehranSelectedLabel = labelOf(tehranBoundary, 'jalali', 'Asia/Tehran');
assert(
  tehranSelectedLabel.includes('۳۰') &&
    tehranHtml.includes(`aria-label="${tehranSelectedLabel}"`) &&
    tehranHtml.includes('data-selected-single="true"'),
  'Timezone Asia/Tehran keeps 30 Esfand selected at midnight boundary',
);

const nyHtml = renderToStaticMarkup(
  createElement(Calendar, {
    mode: 'single',
    selected: tehranBoundary,
    defaultMonth: tehranBoundary,
    timeZone: 'America/New_York',
  }),
);
const nySelectedLabel = labelOf(tehranBoundary, 'jalali', 'America/New_York');
assert(
  nySelectedLabel.includes('۲۹') &&
    nyHtml.includes(`aria-label="${nySelectedLabel}"`) &&
    nyHtml.includes('data-selected-single="true"'),
  'Timezone America/New_York resolves 29 Esfand for the same UTC instant',
);

// 6. Range, multiple, weekNumber, dropdown, multi-month, holidays, disabled
const rangeHtml = renderToStaticMarkup(
  createElement(Calendar, {
    mode: 'range',
    selected: { from: new Date(2026, 11, 16, 12), to: new Date(2026, 11, 20, 12) },
    defaultMonth: anchor,
    numberOfMonths: 2,
    showWeekNumber: true,
    holidays: [new Date(2026, 11, 18, 12)],
    disabled: [{ before: new Date(2026, 11, 15, 12) }],
  }),
);
assert(rangeHtml.includes('data-range-start="true"'), 'Renders range start');
assert(rangeHtml.includes('data-range-middle="true"'), 'Renders range middle');
assert(rangeHtml.includes('data-range-end="true"'), 'Renders range end');
assert(!rangeHtml.includes('[object Object]'), 'WeekNumber does not leak [object Object] attribute');
assert(rangeHtml.includes('rds-calendar__week-number'), 'Renders week number cells');
assert(rangeHtml.includes('rds-calendar__day--holiday'), 'Renders holiday modifier');
assert(rangeHtml.includes('rds-calendar__day--disabled'), 'Renders disabled modifier');
assert((rangeHtml.match(/class="rds-calendar__month /g) || []).length === 2, 'Renders 2 months when numberOfMonths=2');

const dropdownHtml = renderToStaticMarkup(
  createElement(Calendar, {
    captionLayout: 'dropdown',
    defaultMonth: anchor,
  }),
);
assert(dropdownHtml.includes('rds-calendar__dropdown'), 'Renders dropdown caption layout');

console.log('PASS: calendar-behavior (Jalali default, Gregorian, leap years, month boundaries, timezones, modes, weekNumber, ARIA).');
