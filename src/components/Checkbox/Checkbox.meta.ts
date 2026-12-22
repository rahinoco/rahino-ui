import type { InventoryItem } from '../../registry/types';

export const checkboxMetadata = {
  id: 'checkbox',
  name: 'Checkbox',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Checkbox',
  extractedPath: 'src/components/Checkbox/Checkbox.tsx',
  variants: ['simple', 'item', 'item-desc'],
  states: ['unchecked', 'checked', 'indeterminate', 'disabled', 'hover', 'pressed', 'focus-visible'],
  designDecisionsNeeded: ['Review unselected surface contrast and the disabled selection mark.'],
} satisfies InventoryItem;
