import type { InventoryItem } from '../../registry/types';

export const pillMetadata = {
  id: 'pill',
  name: 'Pill',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Pill',
  extractedPath: 'src/components/Pill/Pill.tsx',
  variants: ['sm / md', 'text / leading icon / trailing icon', 'always-visible / selected-only icon', 'single / multiple selection'],
  states: ['default', 'hover', 'pressed', 'selected', 'focus-visible', 'disabled', 'selected disabled'],
  notes: 'Foundation-based review candidate for optional filters and reversible selection.',
  designDecisionsNeeded: ['Owner approval of all states'],
} satisfies InventoryItem;
