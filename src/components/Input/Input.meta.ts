import type { InventoryItem } from '../../registry/types';

export const inputMetadata = {
  id: 'input',
  name: 'Input',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Input',
  extractedPath: 'src/components/Input/Input.tsx',
  variants: ['sm', 'md', 'lg', 'mono', 'dense', 'rtl', 'ltr'],
  states: ['default', 'hover', 'focus', 'error', 'disabled', 'readonly', 'focus-visible'],
  dependencies: ['Foundation tokens'],
} satisfies InventoryItem;
