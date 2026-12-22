import type { InventoryItem } from '../../registry/types';

export const progressStepperMetadata = {
  id: 'progress-stepper',
  name: 'Progress Stepper',
  category: 'navigation',
  status: 'needs-review',
  states: ['upcoming', 'current', 'partial', 'complete', 'info', 'warning', 'error'],
  exportName: 'ProgressStepper',
  extractedPath: 'src/components/ProgressStepper/ProgressStepper.tsx',
} satisfies InventoryItem;
