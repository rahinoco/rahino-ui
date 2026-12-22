import type { InventoryItem } from '../../registry/types';

export const badgeMetadata = {
  id: 'badge',
  name: 'Badge',
  category: 'feedback',
  status: 'needs-review',
  qipperSource: 'src/shared/ui/Badge.tsx',
  exportName: 'Badge',
  extractedPath: 'src/components/Badge/Badge.tsx',
  variants: ['dot', 'counter', 'text', 'icon', 'icon + text', 'icon + number', 'solid', 'subtle', 'circle', 'pill', 'rounded'],
  states: ['xs', 'sm', 'md', 'lg', 'inline', 'attached', 'counter overflow', 'hidden zero'],
  designDecisionsNeeded: ['Owner approval of the Badge recipe and states'],
  notes: 'Semantic labels, counts, and indicators. See docs/BADGE_USAGE.md.',
} satisfies InventoryItem;
