import type { InventoryItem } from '../../registry/types';

export const progressStateMetadata = {
  id: 'progress-state',
  name: 'Progress State',
  category: 'feedback',
  status: 'needs-review',
  states: ['unidentified', 'info', 'success', 'warning', 'error'],
  exportName: 'ProgressState',
  extractedPath: 'src/components/ProgressState/ProgressState.tsx',
} satisfies InventoryItem;
