import type { InventoryItem } from '../../registry/types';

export const filterCardMetadata = {
  id: 'filter-card',
  name: 'Filter Card',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'FilterCard',
  extractedPath: 'src/components/FilterCard/FilterCard.tsx',
  variants: ['standard', 'checkbox'],
  states: ['default', 'hover', 'selected', 'selected hover', 'focus-visible'],
  knownIssues: ['Human approval pending for all states and themes.'],
  designDecisionsNeeded: [],
} satisfies InventoryItem;
