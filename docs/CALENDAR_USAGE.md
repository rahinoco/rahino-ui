# Calendar

Interactive date grid for single, range, and multiple `Date` selection. Defaults to the **Jalali (Persian)** calendar (`calendar="jalali"`) and supports **Gregorian** (`calendar="gregorian"`), while always emitting standard JavaScript `Date` objects.

## Provenance & Licensing

- **Source**: DIG Design System ([docs](https://docs.digdesign.ir/docs/components/calendar), [registry JSON](https://docs.digdesign.ir/r/calendar.json), `v1.0.2`).
- **Engine**: `react-day-picker` (`^9.14.0`, MIT) + `react-day-picker/persian` (`date-fns-jalali`, MIT).
- **Attribution / License Note**: DIG distributes source registry items on `docs.digdesign.ir` without an explicit OSI license header in the registry payload (site footer: «تمامی حقوق مادی و معنوی این سایت متعلق به تیم دیزاین سیستم دیگ می‌باشد»). Confirm licensing terms with the DIG team before external distribution.
- **RDS Adaptation**:
  - Defaults `calendar` to `'jalali'` (DIG defaults to `'gregorian'`).
  - Reuses RDS `Button`, `IconButton`, `cn`, `toPersianDigits`, and Lucide chevron icons.
  - Uses the RDS surface, typography, focus, selection, and motion tokens in `calendar.css`.

## Use Cases

- **Single** for a booking date, deadline, or appointment.
- **Multiple** for independent dates such as availability or recurring exclusions.
- **Range** for travel, reporting windows, or another continuous interval. Show two months if the range commonly crosses a month boundary.

## Usage

```tsx
import { Calendar, type CalendarDateRange } from '@rahinoco/rahino-ui';

// Single selection (Jalali default, RTL, Persian numerals)
<Calendar mode="single" selected={date} onSelect={setDate} />

// Range selection
<Calendar mode="range" selected={range} onSelect={setRange} numberOfMonths={2} />

// Multiple selection
<Calendar mode="multiple" selected={dates} onSelect={setDates} />

// Gregorian (defaults to LTR and Latin numerals unless dir is overridden)
<Calendar calendar="gregorian" mode="single" selected={date} onSelect={setDate} />
```

## Key Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `calendar` | `'jalali' \| 'gregorian'` | `'jalali'` | Calendar engine & numeral/month formatting |
| `mode` | `'single' \| 'range' \| 'multiple'` | `undefined` | Discriminated selection mode (`react-day-picker` v9) |
| `captionLayout` | `'panel' \| 'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years'` | `'panel'` | `'panel'` opens interactive 12-month / 12-year picker grids |
| `dir` | `'rtl' \| 'ltr'` | `'rtl'` for Jalali, `'ltr'` for Gregorian | Explicit `dir` overrides calendar default |
| `buttonAppearance` | `'solid' \| 'soft' \| 'ghost'` | `'ghost'` | RDS `Button` / `IconButton` appearance in header and panel |
| `holidays` | `Matcher \| Matcher[]` | `undefined` | Styled with error ink; remains selectable unless also in `disabled` |
| `weekend` | `number[] \| false` | `[5]` | Weekday indices (`0` Sun..`6` Sat) styled as holidays; `[5]` = Friday |
| `showOutsideDays` | `boolean` | `true` | Displays leading/trailing days of adjacent months |
| `fixedWeeks` | `boolean` | `true` | Keeps 6 rows so frame height does not jump across months |
| `showWeekNumber` | `boolean` | `false` | Displays localized week numbers |
| `timeZone` | `string` | `undefined` | IANA timezone for date math, captions, and screen-reader labels |
| `disabled` | `Matcher \| Matcher[]` | `undefined` | Disables matching dates (`{ before, after }`, weekdays, functions, etc.) |

## Design and Sizing

- The borderless base surface groups each calendar. A subtle weekday strip distinguishes labels from selectable dates. Month and year panels reuse RDS buttons, with a solid brand button marking the visible month or year.
- Independent selections and range endpoints use solid brand fills. Range interiors use the selected surface and join across adjacent cells, with rounded ends where the range wraps or meets a hidden date. Range joins follow reading direction.
- A dot identifies today even when selected. Holiday ink applies to active-month days, outside dates use quieter ink, and disabled dates use disabled ink. Selection ink keeps the date legible on its fill. Explain any business-specific reason for disabling dates near the calendar.
- Day targets are 32 px at the default width and 40 px with a coarse pointer. Set `data-touch-target="on"` on a containing element to preview or request the existing RDS touch treatment. At very narrow widths the columns can contract while retaining their touch height.
- Hover and press use the foundation interaction states. Keyboard focus uses the foundation ring. Date feedback follows the RDS motion tokens and respects system or stage reduced-motion settings.
- Dropdown caption layouts use the shared RDS Select for month and year navigation, including the calendar's navigation bounds.

## Keyboard Accessibility

- `Tab`: moves between header navigation/caption controls and the active day cell.
- `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown`: moves day focus across the grid (direction-aware for RTL and LTR).
- `Home` / `End`: jumps to start/end of the current week.
- `PageUp` / `PageDown` (`+ Shift` for year): navigates months/years.
- `Enter` / `Space`: selects the focused day.
- In the month and year panels, `Tab` moves between controls and options. `Escape` goes back one view. Returning to the day grid restores focus to a caption control.
