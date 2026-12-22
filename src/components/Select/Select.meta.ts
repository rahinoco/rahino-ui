import type { InventoryItem } from '../../registry/types';

export const selectMetadata = {
  id: 'select',
  name: 'Select',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Select',
  extractedPath: 'src/components/Select/Select.tsx',
  variants: ['single', 'multiple', 'searchable', 'static', 'filter', 'sm', 'md', 'lg'],
  states: ['closed', 'open', 'selected', 'empty', 'error', 'disabled', 'readonly', 'loading', 'no-results', 'disabled-option'],
  productSpecific: false,
  knownIssues: ['Human state and screen-reader approval pending', 'Inherited foundation field and unchecked-checkbox contrast findings', 'Requires native Popover API; Chrome tested'],
  notes: '2026-11-04 foundation-based review candidate. Single rows without checkmarks; multiple rows reuse Checkbox. See docs/SELECT_USAGE.md.',
} satisfies InventoryItem;
