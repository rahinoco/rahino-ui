import type { InventoryItem } from '../../registry/types';

export const iconButtonMetadata = {
  id: 'icon-button',
  name: 'Icon Button',
  category: 'primitive',
  status: 'needs-review',
  states: ['default', 'hover', 'pressed', 'focus-visible', 'disabled', 'loading'],
  exportName: 'IconButton',
  extractedPath: 'src/components/IconButton/IconButton.tsx',
} satisfies InventoryItem;
