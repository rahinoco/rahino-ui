import type { InventoryItem } from '../../../registry/types';

export const areaChartMetadata = {
  id: 'charts-area-chart',
  name: 'AreaChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'AreaChart',
  extractedPath: 'src/charts/components/AreaChart/AreaChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'zero baseline', 'stacked series'],
} satisfies InventoryItem;
