import type { InventoryItem } from '../../registry/types';

export const metricCardMetadata = {
  id: 'metric-card',
  name: 'Metric Card',
  category: 'data-display',
  status: 'extracted',
  qipperSource: 'src/shared/ui/MetricCard/',
  exportName: 'MetricCard',
  extractedPath: 'src/components/MetricCard/',
  variants: ['hero', 'decorative', 'radar', 'stat', 'inline', 'mini', 'bare', 'split', 'progress'],
  states: ['loading', 'alert', 'trend', 'spotlight hover'],
} satisfies InventoryItem;

export const gridMetadata = {
  id: 'grid',
  name: 'Metric Card Grid',
  states: ['narrow', 'wide', 'scroll'],
  category: 'layout',
  status: 'extracted',
  qipperSource: 'src/shared/ui/MetricCard/MetricCardGrid.tsx',
  exportName: 'MetricCardGrid',
  extractedPath: 'src/components/MetricCard/MetricCardGrid.tsx',
  notes: 'Metric-specific grid presets, not a general Grid primitive.',
} satisfies InventoryItem;
