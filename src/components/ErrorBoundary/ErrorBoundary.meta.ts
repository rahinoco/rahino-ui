import type { InventoryItem } from '../../registry/types';

export const errorStateMetadata = {
  id: 'error-state',
  name: 'Error State',
  category: 'specialized',
  status: 'deprecated',
  qipperSource: 'ErrorBoundary.tsx',
  exportName: 'ErrorBoundary',
  extractedPath: 'src/components/ErrorBoundary/ErrorBoundary.tsx',
} satisfies InventoryItem;
