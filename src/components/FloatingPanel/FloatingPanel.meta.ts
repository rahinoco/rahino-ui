import type { InventoryItem } from '../../registry/types';

export const floatingPanelMetadata = {
  id: 'floating-panel', name: 'Floating Panel', category: 'overlay', status: 'needs-review',
  exportName: 'FloatingPanel', extractedPath: 'src/components/FloatingPanel/FloatingPanel.tsx',
  variants: ['notifications', 'account'],
  states: ['closed', 'open', 'closing', 'focus-visible', 'empty', 'loading', 'unread'],
  designDecisionsNeeded: ['Review account and notification panels in both themes'],
} satisfies InventoryItem;
