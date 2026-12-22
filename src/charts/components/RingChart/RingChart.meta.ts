import type { InventoryItem } from '../../../registry/types';

export const ringChartMetadata = {
  id: 'charts-ring-chart',
  name: 'RingChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'RingChart',
  extractedPath: 'src/charts/components/RingChart/RingChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'single ring', 'multiple rings'],
} satisfies InventoryItem;
