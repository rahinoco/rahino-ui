# Search

Search is an editable search bar with optional autocomplete suggestions from a local collection. Review the candidate states in `/components/search` and plain table search in `/components/data-table` before approval.

## Use cases

- Find a branch by part of its name, code, or transliteration.
- Complete a city name when searching for a destination.
- Fill a search with the title of a suggested article.
- Narrow a table's results as the user types.

## API

```tsx
import { Search, type SearchOption } from '@rahinoco/rahino-ui';

const branches: SearchOption[] = [
  { value: 'kashan-central', label: 'کاشان مرکزی' },
  { value: 'kashan', label: 'کاشان', keywords: ['Kashan', '۱۰۴۲'] },
];

<Search
  label="جستجوی شعبه"
  options={branches}
  value={query}
  onChange={setQuery}
  onOptionSelect={handleBranchSelect}
  controlSize="md"
  placeholder="نام یا کد شعبه"
  dir="rtl"
/>;
```

- Each option has a unique, nonempty `value` and a text `label`. Duplicate IDs keep the first entry. `disabled` prevents choosing a row, and `keywords` adds alternate search terms.
- Omit `options` for a plain search field. The visible label, clear action, and change callback work in both modes.
- `value` is the visible text. Use `onChange` to update it in controlled mode, or `defaultValue` to initialize uncontrolled text. Typing, clearing, and accepting a different label all change the text. `onOptionSelect` fires when a user explicitly accepts an option and receives the original option object, including its ID.
- `sm`, `md`, and `lg` use the Text Field's 32, 40, and 48 px minimum heights and 14px `type.input-touch` for values and placeholders. On touch, the 40 px minimum target for the clear action also applies to `sm`. The default is `md`. `dir` controls layout, `textScript` sets the input and menu script, and `lang` identifies the language. Omit `placeholder` to show the visible label above an empty field.
- `helperText` and `error` appear outside the field. `disabled` disables the field. `emptyText` and `clearLabel` customize the no-results message and clear button label.

## Matching and interaction

- Typing nonblank text opens the dropdown. TanStack `rankItem` and `compareItems` rank labels and keywords. A better label match breaks a tie between equally ranked results. Source order breaks remaining ties. Matching normalizes Persian and Arabic Yeh, Kaf, and digits, optional Arabic marks, and Persian half-spaces.
- Keep typing to refine the suggestions. Use Up and Down to move visual focus through enabled suggestions. Enter accepts the active suggestion, fills the field with its label, closes the dropdown and removes focus from the field. Clicking or tapping a suggestion has the same effect.
- Enter without an active suggestion, Escape, Tab, and outside interactions close the dropdown and preserve the text. The clear button empties the field and returns focus to it. A filled field can be edited in place.
- The existing Text Field supplies the filled surface, radius, inset focus ring, and touch sizing for the clear action. The shared Select popup supplies the raised surface, medium shadow, plain option rows, scrolling, and viewport placement. The popup requires native Popover API support.

Suggestion display and keyboard navigation are based on the [W3C editable combobox with manual selection](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/). [React Spectrum SearchAutocomplete](https://react-spectrum.adobe.com/v3/SearchAutocomplete.html) is a reference for a search field with a dynamic suggestions list and clear action.

Review light, dark, increased contrast, forced colors, keyboard, touch, and screen-reader behavior before approving the states.
