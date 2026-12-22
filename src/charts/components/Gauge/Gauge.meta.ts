import type { InventoryItem } from '../../../registry/types';

export const gaugeMetadata = {
  id: 'charts-gauge',
  name: 'Gauge',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'Gauge',
  extractedPath: 'src/charts/components/Gauge/Gauge.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'minimum', 'maximum', 'linear'],
} satisfies InventoryItem;
