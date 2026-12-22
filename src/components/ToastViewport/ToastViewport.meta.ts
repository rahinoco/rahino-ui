import type { InventoryItem } from '../../registry/types';

export const toastViewportMetadata = {
  id: 'toast-viewport',
  name: 'Toast Viewport',
  category: 'feedback',
  status: 'needs-review',
  states: ['empty', 'single', 'stacked', 'overflow', 'dismissed'],
  exportName: 'ToastViewport',
  extractedPath: 'src/components/ToastViewport/ToastViewport.tsx',
} satisfies InventoryItem;
