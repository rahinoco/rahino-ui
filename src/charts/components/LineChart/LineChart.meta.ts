import type { InventoryItem } from '../../../registry/types';

export const lineChartMetadata = {
  id: 'charts-line-chart',
  name: 'LineChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'LineChart',
  extractedPath: 'src/charts/components/LineChart/LineChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'single point', 'multiple series'],
} satisfies InventoryItem;
