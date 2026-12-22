import type { InventoryItem } from '../../registry/types';

export const verticalStepperMetadata = {
  id: 'vertical-stepper',
  name: 'Vertical Stepper',
  category: 'navigation',
  status: 'needs-review',
  exportName: 'VerticalStepper',
  extractedPath: 'src/components/VerticalStepper/VerticalStepper.tsx',
  variants: ['display', 'checklist'],
  states: ['completed', 'active', 'upcoming', 'expanded', 'collapsed', 'checked', 'unchecked'],
  dependencies: ['CircularProgress', 'CircularProgressStatus', 'ProgressState', 'Checkbox', 'IconButton', 'VerticalAnimatedChevron', 'Lucide'],
  notes: 'Vertical progress with optional disclosures and configurable circular indicators. Checklist stages track substep completion independently. See docs/VERTICAL_STEPPER_USAGE.md for the Phase 2 review.',
  designDecisionsNeeded: ['Owner approval of progress, disclosure, and checklist states'],
} satisfies InventoryItem;
