import type { InventoryItem } from '../../registry/types';

export const navigationMenuMetadata = {
  id: 'navigation-menu',
  name: 'Sidebar Navigation',
  category: 'navigation',
  status: 'needs-review',
  qipperSource: 'src/widgets/layout/Sidebar.tsx',
  exportName: 'Sidebar',
  extractedPath: 'src/components/Sidebar/Sidebar.tsx',
  variants: ['expanded', 'compact', 'transparent', 'fixed footer links'],
  states: ['default', 'hover', 'pressed', 'focus', 'current-page', 'current-section', 'group-open', 'group-closed', 'resizing', 'action-loading'],
  dependencies: ['Button', 'IconButton', 'VerticalAnimatedChevron', 'Lucide'],
  notes: 'Desktop app navigation. See docs/SIDEBAR_USAGE.md for use cases and review states.',
  designDecisionsNeeded: ['Owner approval of the desktop navigation states before Qipper adoption'],
} satisfies InventoryItem;
