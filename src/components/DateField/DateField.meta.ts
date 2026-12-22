import type { InventoryItem } from '../../registry/types';

export const dateFieldMetadata = {
  id: 'date-field',
  name: 'Date Field',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'DateField',
  extractedPath: 'src/components/DateField/DateField.tsx',
  variants: ['jalali / gregorian', 'segment order and separator', 'sm / md / lg'],
  states: ['empty', 'partial', 'filled', 'invalid', 'disabled', 'read-only', 'focus'],
  dependencies: ['InputFrame', 'dateTime'],
  designDecisionsNeeded: ['Owner approval of all states'],
} satisfies InventoryItem;
