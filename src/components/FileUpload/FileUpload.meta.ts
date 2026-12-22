import type { InventoryItem } from '../../registry/types';

export const fileUploadMetadata = {
  id: 'file-upload',
  name: 'File Upload',
  category: 'specialized',
  status: 'needs-review',
  exportName: 'FileUpload',
  extractedPath: 'src/components/FileUpload/FileUpload.tsx',
  variants: ['button', 'compact', 'dropzone', 'dropzone-list', 'single', 'image', 'modal'],
  states: ['default', 'hover', 'pressed', 'focus', 'drag-over', 'disabled', 'pending', 'uploading', 'completed', 'failed', 'invalid', 'canceled'],
  knownIssues: ['Human approval of component states and screen-reader review pending'],
  notes: 'Borderless upload surfaces and an independent file queue. See docs/FILE_UPLOAD_USAGE.md.',
} satisfies InventoryItem;
