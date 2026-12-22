import type { InventoryItem } from '../../registry/types';

export const segmentedControlMetadata = {
  id: 'segmented-control',
  name: 'Segmented Control',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'SegmentedControl',
  extractedPath: 'src/components/SegmentedControl/SegmentedControl.tsx',
  variants: ['neutral / brand', 'text / icon with text', 'sm / md / lg', 'automatic / manual activation'],
  states: ['default', 'selected', 'hover', 'pressed', 'focus-visible', 'disabled', 'selected disabled'],
  notes: 'Foundation-based review candidate for views and exclusive filters.',
  designDecisionsNeeded: ['Owner approval of neutral and brand treatments and all states', 'Manual screen-reader and other-browser review'],
} satisfies InventoryItem;
