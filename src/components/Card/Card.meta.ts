import type { InventoryItem } from '../../registry/types';

export const cardMetadata = {
  id: 'card',
  name: 'Card',
  category: 'data-display',
  status: 'extracted',
  qipperSource: 'src/shared/ui/Card.tsx',
  states: ['default', 'spotlight-hover', 'reduced-motion'],
  exportName: 'Card',
  extractedPath: 'src/components/Card/Card.tsx',
  variants: ['padding on/off'],
} satisfies InventoryItem;
