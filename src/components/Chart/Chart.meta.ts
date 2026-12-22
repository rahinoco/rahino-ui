import type { InventoryItem } from '../../registry/types';

export const chartMetadata = {
  id: 'chart',
  name: 'Chart',
  category: 'data-display',
  status: 'needs-review',
  qipperSource: 'src/widgets/dashboard/components/MultiSeriesAreaChart.tsx',
  exportName: 'Chart',
  extractedPath: 'src/components/Chart/Chart.tsx',
  variants: ['multi-series line', 'single-series area', 'linear', 'monotone'],
  states: ['default', 'hover', 'focus-visible', 'pinned', 'loading', 'empty', 'error', 'all series hidden'],
  productSpecific: false,
  knownIssues: ['Human approval pending. Overlapping translucent area fills require dedicated foundation roles.'],
  notes: 'Responsive, categorical plots with data inspection and a configurable legend. See docs/CHART_USAGE.md.',
} satisfies InventoryItem;
