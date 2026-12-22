import type { InventoryItem } from '../../registry/types';

export const cascaderMetadata = {
  id: 'cascader',
  name: 'Cascader',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Cascader',
  extractedPath: 'src/components/Cascader/index.ts',
  variants: ['drill', 'columns', 'tree', 'inline', 'multiple', 'cascade', 'virtual'],
  states: ['closed', 'open', 'selected', 'mixed', 'loading', 'empty', 'error', 'disabled', 'readonly', 'invalid'],
  productSpecific: false,
  dependencies: ['Select', 'Input', 'Checkbox', 'IconButton', 'Button', 'Scrollbar', 'Breadcrumb'],
  designDecisionsNeeded: ['Review all interaction states and screen-reader behavior before product use'],
} satisfies InventoryItem;
