import type { InventoryItem } from '../../registry/types';

export const animatedChevronMetadata = {
  id: 'animated-chevron',
  name: 'Animated Chevron',
  category: 'utility',
  status: 'needs-review',
  states: ['collapsed', 'expanded', 'reduced-motion'],
  exportName: 'VerticalAnimatedChevron',
  extractedPath: 'src/components/AnimatedChevron/AnimatedChevron.tsx',
} satisfies InventoryItem;
