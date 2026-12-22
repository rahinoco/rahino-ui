import type { InventoryItem } from '../../../registry/types';

export const radarChartMetadata = {
  id: 'charts-radar-chart',
  name: 'RadarChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'RadarChart',
  extractedPath: 'src/charts/components/RadarChart/RadarChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'single profile', 'overlapping profiles'],
} satisfies InventoryItem;
