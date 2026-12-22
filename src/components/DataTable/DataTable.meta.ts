import type { InventoryItem } from '../../registry/types';

export const paginationMetadata = {
  id: 'pagination',
  name: 'Pagination',
  states: ['first-page', 'middle-page', 'last-page', 'single-page'],
  category: 'navigation',
  status: 'extracted',
  qipperSource: 'src/shared/ui/QipperTable/QipperTablePagination.tsx',
  extractedPath: 'src/components/DataTable/DataTablePagination.tsx',
  notes: 'Currently coupled to DataTable. Could be promoted later.',
} satisfies InventoryItem;

export const dataTableMetadata = {
  id: 'data-table',
  name: 'Data Table',
  category: 'data-display',
  status: 'needs-review',
  qipperSource: 'src/shared/ui/QipperTable/',
  exportName: 'DataTable',
  extractedPath: 'src/components/DataTable/',
  variants: ['card', 'compact', 'asset'],
  states: ['default', 'hover', 'pressed', 'focus-visible', 'selected', 'disabled', 'loading', 'empty', 'error', 'sort', 'pagination', 'selection', 'horizontal scroll'],
  knownIssues: [
    'Mobile role heuristics hardcode Qipper column ids (name, part, statusIcon)',
    'Human approval pending for all states and themes. The heading supports search, table-wide actions, and Select filters.',
  ],
  designDecisionsNeeded: ['One table primitive vs Table + DataTable', 'Rename away from QipperTable'],
} satisfies InventoryItem;
