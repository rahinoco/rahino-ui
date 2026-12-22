import type { InventoryItem } from '../../registry/types';

export const sliderMetadata = {
  id: 'slider',
  name: 'Slider',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Slider',
  extractedPath: 'src/components/Slider/Slider.tsx',
  variants: ['standard / discrete / range / centered', 'filled / unfilled', 'horizontal / vertical', 'sm / md / lg', 'neutral / accent'],
  states: ['default', 'hover', 'pressed', 'dragging', 'focus-visible', 'disabled', 'invalid'],
  dependencies: ['NumberInput'],
  notes: 'Shares the linear Progress track recipe for bounded settings and range filters. See docs/SLIDER_USAGE.md.',
  designDecisionsNeeded: ['Review and approve Slider states'],
} satisfies InventoryItem;
