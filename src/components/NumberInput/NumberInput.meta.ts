import type { InventoryItem } from '../../registry/types';

export const numberInputMetadata = {
  id: 'number-input',
  name: 'Number Input',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'NumberInput',
  extractedPath: 'src/components/NumberInput/NumberInput.tsx',
  states: ['default', 'hover', 'focus', 'filled', 'error', 'disabled', 'read-only'],
  dependencies: ['Input'],
} satisfies InventoryItem;
