import type { InventoryItem } from '../../registry/types';

export const scrollbarMetadata = {
  id: 'scrollbar',
  name: 'Scrollbar',
  category: 'layout',
  status: 'needs-review',
  exportName: 'useScrollbarHover',
  extractedPath: 'src/components/Scrollbar/scrollbar.css',
  variants: ['vertical', 'horizontal', 'both axes'],
  states: ['content fits', 'overflow', 'hover', 'pressed / dragging', 'keyboard focus', 'native accessibility modes'],
  notes: 'Opt-in styling for native scroll regions. See docs/SCROLLBAR_USAGE.md.',
  designDecisionsNeeded: ['Owner approval of scrollbar states'],
} satisfies InventoryItem;
