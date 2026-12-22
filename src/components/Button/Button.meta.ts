import type { InventoryItem } from '../../registry/types';

export const buttonMetadata = {
  id: 'button',
  name: 'Button',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Button',
  extractedPath: 'src/components/Button/Button.tsx',
  variants: ['solid', 'soft', 'ghost', 'neutral', 'brand', 'danger', 'sm', 'md', 'lg'],
  states: ['default', 'hover', 'active', 'disabled', 'loading', 'focus-visible'],
} satisfies InventoryItem;
