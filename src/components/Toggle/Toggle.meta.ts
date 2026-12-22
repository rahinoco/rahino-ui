import type { InventoryItem } from '../../registry/types';

export const switchMetadata = {
  id: 'switch',
  name: 'Switch',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Toggle',
  extractedPath: 'src/components/Toggle/Toggle.tsx',
  variants: ['neutral', 'brand', 'standalone', 'label', 'label and description'],
  states: ['off', 'on', 'hover', 'pressed', 'focus-visible', 'disabled', 'read-only'],
  notes: 'Foundation-based review candidate for immediately applied settings. See docs/TOGGLE_USAGE.md.',
  designDecisionsNeeded: ['Review and approve Toggle states'],
} satisfies InventoryItem;
