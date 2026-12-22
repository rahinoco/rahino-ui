import type { InventoryItem } from '../../registry/types';

export const timeFieldMetadata = {
  id: 'time-field',
  name: 'Time Field',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'TimeField',
  extractedPath: 'src/components/TimeField/TimeField.tsx',
  variants: ['12 / 24 hour', 'seconds', 'granularity', 'sm / md / lg'],
  states: ['empty', 'partial', 'filled', 'invalid', 'disabled', 'read-only', 'focus'],
  dependencies: ['InputFrame', 'dateTime'],
  designDecisionsNeeded: ['Owner approval of all states'],
} satisfies InventoryItem;
