import type { InventoryItem } from '../../registry/types';

export const breadcrumbMetadata = {
  id: 'breadcrumb',
  name: 'Breadcrumb',
  category: 'navigation',
  status: 'needs-review',
  exportName: 'Breadcrumb',
  extractedPath: 'src/components/Breadcrumb/Breadcrumb.tsx',
  variants: ['md', 'sm'],
  states: ['default', 'hover', 'pressed', 'focus-visible', 'current-page', 'wrapped'],
  designDecisionsNeeded: ['Review the first recipe and its interaction states before product use'],
} satisfies InventoryItem;
