import type { InventoryItem } from '../../../registry/types';

export const compactChartMetadata = {
  id: 'charts-compact-chart',
  name: 'CompactChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'CompactChart',
  extractedPath: 'src/charts/components/CompactChart/CompactChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'small container', 'single value'],
} satisfies InventoryItem;
