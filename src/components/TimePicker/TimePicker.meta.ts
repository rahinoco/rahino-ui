import type { InventoryItem } from '../../registry/types';

export const timePickerMetadata = {
  id: 'time-picker',
  name: 'Time Picker',
  category: 'specialized',
  status: 'extracted',
  qipperSource: 'src/shared/ui/TimePicker.tsx',
  states: ['empty', 'selected', 'open', 'closed', 'error', 'disabled'],
  exportName: 'TimePicker',
  extractedPath: 'src/components/TimePicker/TimePicker.tsx',
  variants: ['15-minute steps'],
} satisfies InventoryItem;
