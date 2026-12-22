import type { InventoryItem } from '../../registry/types';

export const dialogMetadata = {
  id: 'dialog',
  name: 'Dialog / Modal',
  category: 'overlay',
  status: 'needs-review',
  qipperSource: 'src/shared/ui/Modal.tsx',
  exportName: 'Modal',
  extractedPath: 'src/components/Modal/Modal.tsx',
  variants: ['sm', 'md', 'lg', 'xl', 'ModalFormCard'],
  states: ['open', 'closed', 'esc', 'backdrop'],
  knownIssues: ['Human state review pending', 'Body-level third-party portals require a container inside the active dialog'],
} satisfies InventoryItem;
