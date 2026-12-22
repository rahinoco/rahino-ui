import type { InventoryItem } from '../../registry/types';

export const wheelPickerMetadata = {
  id: 'wheel-picker',
  name: 'Wheel Picker',
  category: 'specialized',
  status: 'needs-review',
  exportName: 'WheelPicker',
  extractedPath: 'src/components/WheelPicker/WheelPicker.tsx',
  variants: ['single / multi-column', 'generic / date / time', 'loop', 'visible scrollbar'],
  states: ['selected', 'scrolling', 'disabled', 'read-only', 'focus'],
  dependencies: ['InputFrame', 'Scrollbar', 'dateTime'],
  designDecisionsNeeded: ['Owner approval of all states'],
} satisfies InventoryItem;
