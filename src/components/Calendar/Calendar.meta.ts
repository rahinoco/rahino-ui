import type { InventoryItem } from '../../registry/types';

export const calendarMetadata = {
  id: 'calendar',
  name: 'Calendar',
  category: 'specialized',
  status: 'needs-review',
  exportName: 'Calendar',
  extractedPath: 'src/components/Calendar/Calendar.tsx',
  variants: ['jalali (default)', 'gregorian', 'single', 'range', 'multiple', 'captionLayout: panel / label / dropdown'],
  states: ['default', 'today', 'selected', 'range-start', 'range-middle', 'range-end', 'outside', 'holiday', 'disabled', 'focus-visible', 'months-panel', 'years-panel'],
  dependencies: ['react-day-picker', 'Button', 'IconButton', 'Select', 'lucide-react'],
  notes: 'Integrated from DIG Design System (https://docs.digdesign.ir/r/calendar.json, v1.0.2). Jalali default with Gregorian support. DayPicker is isolated in engine.ts. See docs/CALENDAR_USAGE.md.',
  designDecisionsNeeded: ['Owner approval of Phase 2 visual styling and RDS DatePicker unification'],
} satisfies InventoryItem;
