import type { InventoryItem } from '../../registry/types';

export const accordionMetadata = {
  id: 'accordion',
  name: 'Accordion',
  category: 'data-display',
  status: 'needs-review',
  qipperSource: 'src/features/logistics/components/TimelineNode.tsx',
  exportName: 'Accordion',
  extractedPath: 'src/components/Accordion/Accordion.tsx',
  variants: ['solid', 'plain', 'veil'],
  states: ['collapsed', 'expanded', 'disabled', 'hover', 'pressed', 'focus-visible'],
  notes: 'Standalone disclosure based on the Data Table row details. See docs/ACCORDION_USAGE.md.',
  designDecisionsNeeded: ['Owner approval of the Accordion recipe and interaction states'],
} satisfies InventoryItem;
