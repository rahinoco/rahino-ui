import type { InventoryItem } from '../../registry/types';

export const subTableMetadata = {
  id: 'sub-table',
  name: 'Sub-table',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'SubTable',
  extractedPath: 'src/components/SubTable/SubTable.tsx',
  variants: ['columns / rows', 'standard / high emphasis'],
  states: ['read-only'],
  notes: 'Compact label-value card for an expanded Data Table row.',
  designDecisionsNeeded: ['Owner approval of both layouts and emphasis levels in all review contexts'],
} satisfies InventoryItem;
