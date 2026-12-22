import type { InventoryItem } from '../../registry/types';

export const floatingActionBarMetadata = {
  id: 'floating-action-bar',
  name: 'Floating Action Bar',
  category: 'overlay',
  status: 'needs-review',
  exportName: 'FloatingActionBar',
  extractedPath: 'src/components/FloatingActionBar/FloatingActionBar.tsx',
  dependencies: ['button', 'icon-button'],
  states: ['raised', 'controlled-backdrop veil', 'opaque accessibility fallback', 'wrapped'],
  designDecisionsNeeded: ['Review and approve the bar and its composed action states'],
} satisfies InventoryItem;
