import type { InventoryItem } from '../../registry/types';

export const actionMenuMetadata = {
  id: 'action-menu',
  name: 'Action Menu',
  category: 'overlay',
  status: 'needs-review',
  exportName: 'ActionMenu',
  extractedPath: 'src/components/ActionMenu/ActionMenu.tsx',
  variants: ['text', 'icon and text', 'icon only', 'shortcut', 'trailing icon', 'grouped', 'nested', 'context menu'],
  states: ['closed', 'open', 'hover', 'pressed', 'focus-visible', 'disabled', 'destructive'],
  designDecisionsNeeded: ['Review and approve the ActionMenu in both directions and themes'],
} satisfies InventoryItem;
