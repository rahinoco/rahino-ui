import type { InventoryItem } from '../../registry/types';

export const textareaMetadata = {
  id: 'textarea',
  name: 'Textarea',
  category: 'primitive',
  status: 'extracted',
  qipperSource: 'src/shared/ui/Textarea.tsx',
  exportName: 'Textarea',
  extractedPath: 'src/components/Textarea/Textarea.tsx',
  states: ['default', 'focus', 'error', 'disabled'],
} satisfies InventoryItem;
