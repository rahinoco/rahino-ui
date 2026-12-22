# Calendar

Let someone inspect a month and choose dates. Use a date field when typed entry is needed.

Package entry `@rahinoco/ui/calendar`. Load the shared stylesheet once in the application.

[Review metadata](./Calendar.meta.ts) · [Usage guide](../../../docs/CALENDAR_USAGE.md)

The public selection types live in `Calendar.types.ts`. Keep DayPicker imports in `engine.ts` and calendar calculations in `dates.ts`. The controls and month/year panel use shared Rahino components. Never modify the engine prototype or its global defaults.
