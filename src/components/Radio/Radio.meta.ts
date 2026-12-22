import type { InventoryItem } from '../../registry/types';

export const radioMetadata = {
  id: 'radio',
  name: 'Radio',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Radio',
  extractedPath: 'src/components/Radio/Radio.tsx',
  variants: ['simple', 'item', 'item-desc'],
  states: ['unchecked', 'checked', 'disabled', 'hover', 'pressed', 'focus-visible'],
  notes: 'Native circular radio review candidate.',
  designDecisionsNeeded: ['Review and approve radio states'],
} satisfies InventoryItem;
