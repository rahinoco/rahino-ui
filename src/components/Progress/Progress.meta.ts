import type { InventoryItem } from '../../registry/types';

export const progressMetadata = {
  id: 'progress',
  name: 'Progress',
  category: 'feedback',
  status: 'needs-review',
  exportName: 'LinearProgress',
  extractedPath: 'src/components/Progress/Progress.tsx',
  variants: ['linear', 'circular'],
  states: ['empty', 'partial', 'complete', 'neutral', 'success', 'error', 'warning', 'info'],
  notes: 'The Progress State showcase compares the compact status icon in stroke and fill across all sizes.',
} satisfies InventoryItem;
