import type { InventoryItem } from '../../registry/types';

export const specialDeleteButtonMetadata = {
  id: 'special-delete-button',
  name: 'Special Delete Button',
  category: 'primitive',
  status: 'needs-review',
  states: ['idle', 'open', 'pending', 'deleted', 'kept', 'failed', 'disabled'],
  exportName: 'SpecialDeleteButton',
  extractedPath: 'src/components/SpecialDeleteButton/SpecialDeleteButton.tsx',
} satisfies InventoryItem;
