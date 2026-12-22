import type { InventoryItem } from '../../registry/types';

export const toastMetadata = {
  id: 'toast',
  name: 'Toast',
  category: 'feedback',
  status: 'extracted',
  qipperSource: 'src/features/tasks/components/duties/DutyNotice.tsx',
  states: ['open', 'dismissed', 'neutral', 'informative', 'positive', 'negative'],
  exportName: 'Toast',
  extractedPath: 'src/components/Toast/Toast.tsx',
  notes: 'Standalone toast candidate with four variants.',
} satisfies InventoryItem;
