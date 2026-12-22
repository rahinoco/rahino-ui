import type { InventoryItem } from '../../../registry/types';

export const chartCardMetadata = {
  id: 'charts-chart-card',
  name: 'ChartCard',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'ChartCard',
  extractedPath: 'src/charts/components/ChartCard/ChartCard.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'long title', 'narrow container'],
} satisfies InventoryItem;
