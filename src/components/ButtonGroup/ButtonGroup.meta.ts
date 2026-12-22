import type { InventoryItem } from '../../registry/types';

export const buttonGroupMetadata = {
  id: 'button-group',
  name: 'Button Group',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'ButtonGroup',
  extractedPath: 'src/components/ButtonGroup/ButtonGroup.tsx',
  variants: ['actions', 'wrap', 'overflow', 'responsive'],
  states: ['inline', 'stacked', 'wrapped', 'overflow collapsed', 'overflow expanded'],
  dependencies: ['Button', 'Lucide'],
} satisfies InventoryItem;
