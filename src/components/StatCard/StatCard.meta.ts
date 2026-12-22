import type { InventoryItem } from '../../registry/types';

export const statCardMetadata = {
  id: 'stat-card',
  name: 'Stat Card',
  category: 'data-display',
  status: 'deprecated',
  qipperSource: 'src/shared/ui/StatCard.tsx',
  exportName: 'StatCard',
  extractedPath: 'src/components/StatCard/StatCard.tsx',
  notes: 'Alias of MetricCard. Keep for compatibility; prefer MetricCard.',
} satisfies InventoryItem;
