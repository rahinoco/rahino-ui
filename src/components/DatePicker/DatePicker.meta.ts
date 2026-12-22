import type { InventoryItem } from '../../registry/types';

export const datePickerMetadata = {
  id: 'date-picker',
  name: 'Date Picker',
  category: 'specialized',
  status: 'needs-review',
  qipperSource: 'src/shared/ui/DatePicker.tsx',
  states: ['empty', 'selected', 'open', 'closed', 'error', 'disabled'],
  exportName: 'DatePicker',
  extractedPath: 'src/components/DatePicker/DatePicker.tsx',
  dependencies: ['persian-date-kit', 'ThemeProvider'],
  designDecisionsNeeded: ['Jalali as default for all Rahino products?'],
} satisfies InventoryItem;
