import type { InventoryItem } from '../../../registry/types';

export const barChartMetadata = {
  id: 'charts-bar-chart',
  name: 'BarChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'BarChart',
  extractedPath: 'src/charts/components/BarChart/BarChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'negative values', 'stacked bars'],
} satisfies InventoryItem;
