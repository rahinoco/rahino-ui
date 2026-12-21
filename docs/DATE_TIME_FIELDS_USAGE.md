# Date Field, Time Field and Wheel Picker

Review candidates; owner state approval is still required.

## Use cases

- Use DatePicker to choose a delivery date from the Jalali RDS Calendar. Use DateField when users also need to type a date.
- Use TimePicker for quarter-hour appointment slots. Choose the hour, then the minute. Use TimeField for other minute intervals or seconds.
- Use DateTimePicker to reschedule an appointment while keeping the other half of the date and time unchanged. The two controls share the Input frame and DateField popup positioning. Escape returns focus to the control.

- DateField: type an invoice date, birth date or due date, or select it from the floating RDS Calendar. Click the field or calendar button to open it. Alt+Down moves keyboard focus to a day. Escape dismisses the calendar without clearing the draft.
- TimeField: enter a start/end time, appointment or shift time, optionally including seconds.
- WheelPicker: choose ordered values (such as quantity or city); DateWheelPicker and TimeWheelPicker provide connected date and time columns for touch-friendly selection.

## Public contracts

- DateField accepts a local JS Date or null, calendar (jalali or gregorian), format (YYYY/MM/DD, DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD or DD.MM.YYYY), minDate and maxDate. Dates emitted use local noon and date-only comparisons; no UTC string conversion is implicit.
- TimeField uses { hour, minute, second } with a 24-hour internal hour, even when hourCycle=12. Seconds default to zero when not displayed. minuteStep and secondStep specify valid intervals from zero. AM/PM is keyboard-editable (A/P, up/down).
- Both accept value/onChange or defaultValue. The editable draft is local and can be incomplete or invalid; onChange emits complete valid values (null when all segments are cleared). onValidationChange reports draft validity as it is edited. Invalid draft feedback is displayed after leaving the field. Change the React key to reset an incomplete draft to an unchanged external value. Numerals affect display only; both Persian and Arabic-Indic digits are accepted. Use dir to control segment ordering, independently of numeral script.
- WheelPicker takes columns [{ id, label, options: [{value, label}], loop? }], value/defaultValue (one string per column), and onChange. Values are option identifiers. Each column snaps to its center; native touch momentum and wheel scrolling are retained. The optional visible scrollbar uses the existing RDS scrollbar recipe. Looping uses repeated finite buffers that recenter after scrolling. Use DateWheelPicker or TimeWheelPicker for constrained date/time values; their values are Date and TimeValue respectively.
- Wheel date columns clamp the day when changing month/year; min/max constrain selectable dates. Without explicit bounds the year range is anchored around the initial date (100 years each side). A wheel always selects an available option; use fields when an empty value is required.
- InputFrame and InputControl share the Input surface, label, supporting text and native control. DateField uses IconButton, Calendar and the shared floating positioning helpers. The calendar opens below the field and flips above when space is limited. Wheel distance emphasis uses approved ink roles.

## Interaction

Tab moves between segments or wheel columns; horizontal arrows move between text segments, up/down changes the value, Home/End goes to segment bounds; full numeric segment entry advances focus. Wheel up/down, Page Up/Down, Home/End, click/tap and scrolling select options. Read-only and disabled controls cannot change values.

## Verification

Run npm run typecheck and npm run test:date-time from rahino-ui. The browser test uses the same local Playwright/Chromium setup as the Calendar test. The frontend showcase routes are /components/date-field, /components/time-field and /components/wheel-picker. Manual screen reader and cross-browser review remain required.
