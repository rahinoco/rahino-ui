import type { InventoryItem } from '../../registry/types';

export const toggleButtonMetadata = {
  id: 'toggle-button',
  name: 'Toggle Button',
  category: 'primitive',
  status: 'needs-review',
  states: ['off', 'on', 'hover', 'focus-visible', 'disabled', 'loading'],
  exportName: 'ToggleButton',
  extractedPath: 'src/components/ToggleButton/ToggleButton.tsx',
} satisfies InventoryItem;
