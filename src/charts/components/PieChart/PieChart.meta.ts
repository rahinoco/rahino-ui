import type { InventoryItem } from '../../../registry/types';

export const pieChartMetadata = {
  id: 'charts-pie-chart',
  name: 'PieChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'PieChart',
  extractedPath: 'src/charts/components/PieChart/PieChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'donut', 'zero total'],
} satisfies InventoryItem;
