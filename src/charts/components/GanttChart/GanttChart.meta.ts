import type { InventoryItem } from '../../../registry/types';

export const ganttChartMetadata = {
  id: 'charts-gantt-chart',
  name: 'GanttChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'GanttChart',
  extractedPath: 'src/charts/components/GanttChart/GanttChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'zoom', 'today', 'overlapping tasks'],
} satisfies InventoryItem;
