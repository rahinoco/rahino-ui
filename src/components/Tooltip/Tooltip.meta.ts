import type { InventoryItem } from '../../registry/types';

export const tooltipMetadata = {
  id: 'tooltip',
  name: 'Tooltip',
  category: 'overlay',
  status: 'needs-review',
  states: ['closed', 'hover', 'focus-visible', 'open', 'escape'],
  exportName: 'Tooltip',
  extractedPath: 'src/components/Tooltip/Tooltip.tsx',
  qipperSource: 'src/widgets/layout/sidebar/SidebarTooltip.tsx',
  notes: 'Shared candidate with four logical placements. Qipper reference is widget-level.',
} satisfies InventoryItem;
