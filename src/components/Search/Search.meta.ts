import type { InventoryItem } from '../../registry/types';

export const searchMetadata = {
  id: 'search',
  name: 'Search',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'Search',
  extractedPath: 'src/components/Search/Search.tsx',
  variants: ['sm', 'md', 'lg', 'with placeholder', 'without placeholder', 'rtl', 'ltr'],
  states: ['idle', 'focused', 'suggestions', 'active-suggestion', 'accepted', 'no-results', 'disabled-option', 'disabled', 'error'],
  knownIssues: ['Human state and screen-reader approval pending', 'Requires native Popover API'],
  notes: 'Editable search with single suggestion acceptance and TanStack fuzzy ranking. See docs/SEARCH_USAGE.md.',
} satisfies InventoryItem;
