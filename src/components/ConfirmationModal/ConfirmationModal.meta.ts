import type { InventoryItem } from '../../registry/types';

export const confirmationMetadata = {
  id: 'confirmation',
  name: 'Confirmation',
  category: 'specialized',
  status: 'extracted',
  qipperSource: 'src/shared/ui/ConfirmationModal.tsx',
  exportName: 'ConfirmationModal',
  extractedPath: 'src/components/ConfirmationModal/ConfirmationModal.tsx',
  variants: ['danger', 'warning', 'info'],
  states: ['open', 'loading'],
} satisfies InventoryItem;
