# Rahino Data Table V1

Status: implemented for local review. Human approval of the states below is pending.

## Configure a table

```tsx
<DataTable
  data={rows}
  columns={columns}
  rowKey={row => row.id}
  features={{ multiSort: true, globalSearch: true, columnFilters: true,
    columnVisibility: true, columnReordering: true, columnResizing: true }}
  rowSelection="multiple"
  selectedKeys={selectedKeys}
  onSelectedKeysChange={setSelectedKeys}
  renderExpandedRow={row => <RecordDetails record={row} />}
/>
```

- Use a stable, unique string or number from `rowKey`, including across server pages. Give each column a stable ID and use `accessor` for its sortable value, `filterValue` for a searchable display value, and `cell` for its presentation. Use `label` for controls when the heading is a React node.
- Use `TextCell`, `NumberCell`, `DateCell`, `PersonCell`, `TypeBadgeCell`, and `RowActionCell` for the common cell patterns. `PersonCell` accepts a supplied avatar. The playground uses the Qippo initials avatar as a review reference while the shared RDS Avatar is pending.
- The existing props and `QipperTable` export continue to work. Sorting and pagination are enabled by default. Use `features.sorting: false` or `pagination={false}` to disable them. Enable the remaining features per table. Column `sortable`, `filterable`, `searchable`, `hideable`, and `resizable` flags override the enabled behavior.
- Use `layout` with `onLayoutChange` to control column visibility, order, or width and persist those preferences when needed. `width`, `minWidth`, `maxWidth`, and `flex` define column geometry at every width. A resize takes precedence over the default width until reset.
- Use `renderToolbar` to place custom content after the heading, `renderRowActions` for row commands, and `renderPagination` for alternate navigation.

### Table heading

The heading sits above the scrollable rows and column headings. Enable search, table-wide actions, and filters separately. Search keeps its natural field width, capped by the available toolbar width. The action group aligns to the toolbar’s inline end, on the left in RTL, when it fits beside search or appears by itself. When it wraps below search, it aligns to inline start, on the right in RTL. Buttons can wrap within that group if needed. Filters follow the actions. Place the primary button first in the action group so it is on the right in RTL. The heading follows the table direction and keeps the same reading and keyboard order.

```tsx
<DataTable
  data={parts}
  columns={columns}
  rowKey={part => part.id}
  surface="toolbar-card"
  features={{ globalSearch: true }}
  headingActions={<>
    <Button onClick={exportResults}>خروجی CSV</Button>
    <Button appearance="ghost" intent="neutral" onClick={resetColumns}>بازنشانی ستون‌ها</Button>
  </>}
  filters={[
    { columnId: 'status', label: 'وضعیت', options: statusOptions },
    { columnId: 'owner', label: 'مالک', options: ownerOptions, multiple: true },
  ]}
/>
```

- Use search to find a known record by part of its name or ID. `features.globalSearch` enables the shared Search field with a visible label and clear action.
- Use `headingActions` for actions that apply to the table as a whole, such as exporting results or resetting the layout. Supply shared Buttons in reading order.
- Use one filter per filterable column. Select is for a single value, such as a shipment status. MultiSelect uses `multiple: true` for a set of values, such as the owners someone manages.
- Set each option's `value` to the string from the column's `filterValue` or `accessor`. A selected filter matches exact values. Within a MultiSelect, any selected value can match. A row must satisfy every active filter and the search query.
- Filter changes and clearing return to the first page. An active single Select stores a string in `query.columnFilters`. MultiSelect stores a string array. Clearing the selection removes its entry. In server mode, the caller applies the same rules. `features.columnFilters: false` turns off column filtering and hides the filter row.
- Search, Button, and Select keep their own recipes. The heading uses foundation toolbar spacing between controls and space.200 between rows.
- Use `surface="toolbar-card"` to group search, actions, and filters in a padded toolbar on the parent surface. The column headers, row cards, and pagination also sit on that surface. It works with every row variant. The toolbar is rendered only when heading controls are present. The default `surface="frame"` uses a shared table surface.

### Column settings

- Desktop headers always show a tokenized divider between adjacent visible data columns. In edit mode, the divider becomes a resize handle if the preceding column supports resizing. Breakpoint-hidden columns, the selection column, and the actions column do not add dividers.
- A table with column headings puts column settings in the header pencil. When column headings are hidden, the table heading can include a settings button.
- Use the «تنظیم جدول» pencil to edit columns in place while looking at the rows. Each desktop heading becomes a Pill sized to its label and close icon, up to the column width. The resize lines stay visible. Selection controls fade out while their column retains its width, and the hidden-column tray expands or collapses using the foundation feedback motion. Reduced motion applies these changes immediately. Layout changes preview immediately. The pencil becomes a checkmark named «ذخیره تنظیمات جدول» that commits the layout through onLayoutChange. Escape in the editor also commits and finishes editing. Selected rows return when editing finishes.
- When visibility is enabled, use the standard ghost brand IconButton to hide a column and move its Pill above the table. Select the hidden column's Pill with the plus icon on its right to add the column at the end of the data columns, with its cells beneath its heading. Focus follows the controls between the header and the tray. The parts showcase locks «عنوان قطعه» with `hideable: false`. Hidden columns that are unavailable at the current breakpoint stay in the tray until the table is wide enough to show them.
- When reordering is enabled, drag a visible heading by its label and drop it on either side of another heading. The table moves the column and its cells together. From a focused heading, use Alt+Left or Alt+Right to move it one position in that direction.
- Enable `columnVisibility` when users need to expose a field for a lookup or hide it to focus on a smaller set. A selected pill marks a column for display. Hidden columns keep their place in the order. Use `hideable: false` for a field that users should always keep. The controls also preserve at least one selected column.
- Enable `columnReordering` when users need to bring related fields next to one another. Drag the pill itself, or use «تغییر ترتیب» to choose a column and move it one position at a time with click, tap, or keyboard. The row follows the table direction and scrolls horizontally when needed.
- In the toolbar panel, unselected pills show a plus icon on the right. Changes apply immediately. Undo restores the most recent visibility or order change. The panel identifies configured columns that are unavailable in the current responsive layout.

### Row details

Choose one detail pattern for the whole table.

- **Inline expansion.** Use `renderExpandedRow` when people need a few extra fields while scanning or comparing rows, such as the tracking ID and received date for a part request. An optional short explanation can help people act on the details. The row surface and its chevron both open and close the details. Use the chevron with Enter or Space. Checkboxes and other row controls retain their own actions. Use `canExpandRow` to limit disclosure to eligible rows.
  Use one [Sub-table card](SUB_TABLE_USAGE.md) per label and value inside the expanded row, with the cards grouped in a description list.
- **Record dialog.** Use `onRowClick` to open a modal when the record needs its own space. Give the row action an accessible name with `getRowLabel`.

Use checkboxes for selection with either pattern. Omit both detail props for display-only rows.

### Server-side data

Pair `query` with `onQueryChange` and supply `server={{ rowCount }}`. The query contains `sorting`, `columnFilters`, `globalFilter`, and zero-based `pagination.pageIndex` with `pagination.pageSize`. Fetch matching rows in the supplied sort order and pass the count before pagination. Apply the operations enabled for that table. Cancel or discard stale responses. Use `loading`, `error`, and `onRetry` to present request state.

Use `onSelectedKeysChange` for cross-page selection and bulk API calls. `onSelectionChange` exposes selected objects present in `data`. Select-all targets the current page.

### Follow-up: floating action bar

Selecting rows keeps the table in place. Add the selected-row count and bulk actions, including clearing selection, to a future floating action bar outside the table's layout flow. Keep `renderBulkActions` accepted for caller compatibility while its rendering is deferred.

## Scope and use cases

The table builds on the existing Qipper floating-row DataTable. Card is for opening a part, shipment or order record. Compact supports longer operational lists. Asset gives multiline records more space. Multiple selection supports a separate batch-action workflow.

TanStack React Table v8 runs the row models and table state. The logistics example keeps row activation for opening records. Product-specific data fetching, row actions, expanded details, and bulk commands are supplied by the caller.

## Foundation mapping

The table frame is borderless in every variant and state, including forced colors. The default frame uses `surface.subtle` and radius.16. The `toolbar-card` variation uses space.200 padding for its transparent toolbar. Column settings use a `surface.base` recipe fill and the standard small Pill. An expanded row and its details share one full-width backdrop with the row variant radius. The bottom padding of the details matches their inline-end padding (8px in compact, 16px in card and asset). The detail text keeps its space.700 (48px) offset in addition to row padding, or aligns with the first data cell when selection checkboxes are shown. The showcase uses regular-weight body text in `ink.secondary` for the optional explanation.

- Rows use `surface.base` at rest and `interaction.surface.selected` when selected. Selected hover uses `brand.bg.hover`. Unselected hover uses `interaction.neutral.hover` by default, or `ref.color.plum.25` in light mode and `ref.color.plum.925` in dark mode for the branded hover variant. Active rows use the corresponding neutral or brand pressed token. Each state replaces the row fill, and the supplied neutral alpha composites against the containing canvas. Checkboxes continue to show selection.
- The expanded summary and details share the resting row fill, including the selected fill when applicable. Hovering either area applies the hover fill and shadow across both. In forced colors, a system Highlight outline marks the expanded surface.
- Foreground: ink.primary / secondary / disabled; status text and backgrounds use their corresponding status roles.
- Use neutral `slate` tags for categories and the semantic success, warning, and error tones for statuses. Table tags exclude the brand palette. The legacy `primary` tone uses the same neutral treatment as `slate`. Neutral tags use `surface.sunken` and `ink.secondary`. Each tag keeps its fill and text colors across row states.
- Card and asset: radius.16. Compact: radius.8. Ordinary rows have no default elevation; eligible rows use shadow.sm on hover alongside interaction.neutral.hover by default.
- The DataTable row recipe maps each state to its foundation fill and maps hover elevation to `shadow.sm`. The backdrop covers the full row height and stays aligned with the visible table width during horizontal scrolling or column resizing.
- Spacing uses semantic space tokens. Card padding is space.200 vertically (12px) and space.300 horizontally (16px), with space.900 minimum height (80px). Asset uses space.300 vertical padding (16px); compact uses space.85 vertical (6px) and space.100 horizontal padding (8px), retaining control.md.minHeight (44px). Legacy DATA_TABLE_VARIANT numeric geometry is retained as exported compatibility metadata; the CSS recipe owns rendered geometry.
- The compact recipe uses space.0 between the title and subtitle, saving 2px when the text determines the row height. For inventory scans where the names and quantities are enough, use `variant="compact"` and omit `secondary` from `PrimarySecondaryCell` in each title cell. The row still fits its tallest remaining cell or control and grows when text wraps on mobile.
- The table centers its selection checkbox without adding to the row's intrinsic height. The Checkbox retains the foundation touch target. On mobile, text can wrap in the space beside the selection control.
- Row focus: independent 2px inset indicator in focus.ring; forced colors uses an inset system Highlight outline. No component colors, color mixing or new alpha values.
- Owner-requested hover/press motion: background-color and box-shadow transition with motion.duration.feedback (150ms) and motion.easing.standard, including return to rest. State endpoints still replace the row background with the exact tokens. Browser interpolation is limited to this explicitly requested transition; no intermediate colors are authored as tokens or component values. Focus stays immediate, layout does not move, and prefers-reduced-motion disables transitions.
- Inline details expand and collapse over `motion.duration.feedback` with `motion.easing.standard`. The ghost disclosure chevron animates in sync. With reduced motion, both changes are immediate.
- Pagination composes the existing ghost IconButton and small Select. The visible Select label and its 80px-wide field share one vertically centered row, separated by space.200 (12px). Selection composes the existing Checkbox, including indeterminate select-all.
- Shared DataState loading, empty and error presentations now use foundation styles; their existing API is retained. The retry action reuses Button and the spinner respects reduced motion. Its loop uses the same feedback-duration × 6 recipe as Button, rather than the presentation-only semantic.
- MoneyCell and MonoIdCell now use foundation ink/surface/type/space/radius roles rather than legacy slate colors, 9/11px type or custom alpha rings. RowActionCell composes Button with one directional icon and a visible label, retaining propagation isolation. These helper styles are included with DataTable styles.

The row-background replacement follows the owner's guidance for this recipe. The neutral alpha references are used as supplied.

## Behavior and accessibility

Sorting is column-specific. With multi-sort enabled, Shift-click or Shift+Enter adds a sort criterion from the desktop header. The arrow shows the direction, and priority numbers appear when two or more sort criteria are active. On client-side sort changes, rows that stay on the page move into position over `motion.duration.feedback` with `motion.easing.standard`. With reduced motion, they move immediately. In the logistics and review examples, مالک sets sortable: false, rendering a plain column heading with no sort icon, activation button or aria-sort. Supply a custom toolbar for product-specific controls such as per-column filtering or sorting on mobile.

Headings and data values align to the right in both table directions. Cells use an 8px inset from `space.100`. Numeric and currency cells isolate the value's LTR direction within the right-aligned cell. The legacy column `align` prop is deprecated.

In a modal table, a native button spans the row and uses `getRowLabel` or accessible accessor values as its name. In an expandable table, the ghost chevron is the detail control and exposes `aria-expanded`. Enter and Space activate either control. Nested controls sit above the row activation surface and handle their own actions. Use an explicit link column for URL destinations that need open-in-new-tab behavior. Semantic table, rowgroup, row, columnheader and cell roles and `aria-sort` remain available. Screen reader review is pending.

Use horizontal scrolling to keep headers aligned with their rows in narrow panels. When the available table width is below `24rem`, the grid retains its `24rem` minimum and the header and rows scroll together. The horizontal scrollbar sits below the last row, above pagination. Tab to the table and use the left and right arrow keys to scroll. Columns with `hideBelow: 'lg'` appear from `64rem`, and columns with `hideBelow: 'xl'` appear from `80rem` of table width.

Use the «تنظیم جدول» pencil when you need more space for a long column heading or values. In edit mode, drag the column's separator or focus it and use Left and Right. Enter or a double-click on the handle clears the column's custom size. Save with the checkmark or Escape to keep the resulting widths and return the handles to static dividers. When column resizing is enabled, the last visible data column takes the remaining space down to its minimum width and has no resize handle. Columns on the right in RTL (left in LTR) stay in place; the following columns shift and the last column absorbs the difference. When the last column reaches its minimum, the resized column stops growing. Saved widths can shrink toward their minimums when the table has less space. Set `layout.columnOrder` to configure the order.

Selection is independent of activation. Select-all affects eligible rows on the current page and preserves selection on other pages. Disabled rows cannot activate or be selected; disabled state is not an authorization boundary, and callers must govern any custom cell actions. Controlled selectedKeys is supported. Loading takes priority over error; error takes priority over empty. Retry is supplied by the caller. Pagination hides during loading, error and empty states.

## Review surface

/components/data-table in the documentation workbench contains light/dark and increased contrast switches, card/compact/asset layouts, neutral/brand hover, selection, page sizes, loading/empty/error and working retry, long text, and disabled rows. The parts table demonstrates row activation with a record dialog. The separate V1 playground demonstrates inline expansion, controlled client and simulated-server queries, column settings, reusable cells, and RTL/LTR switching.

## Approval matrix

All entries: human approval PENDING.

| Area | States to review |
| --- | --- |
| Card, compact, asset | Default, neutral/brand hover, pressed, keyboard focus |
| Selection | Unselected, selected, selected + hover/pressed/focus, indeterminate/all, across pages |
| Table tags | Legible neutral category tags and semantic status colors, with consistent fill and text across row states |
| Availability | Disabled navigation/selection; display-only rows |
| Data | Loading announcement, empty guidance, error and retry |
| Sorting and filtering | Single, multi-column priority, global search, column filters, server operations |
| Column settings and layout | Selected, unselected and locked pills, desktop drag, click/tap and keyboard reordering, Undo, RTL/LTR, controlled order, responsive notes, pointer and keyboard sizing, resize reset, last visible column, inline editing, focus when hiding and restoring a column |
| Row details | Ghost chevron in both expansion states, resting and hovered fills on expanded rows with and without selection, detail text alignment, and row activation in the separate modal example |
| Context | Light, dark, increased contrast, forced colors, reduced motion |
| Viewports | Desktop, intermediate hidden columns, mobile 375px and 320px |
| Assistive technology | Screen reader table structure, row names and sort announcements |

## Design review items

The available explorations leave final resize styling open. The expanded row uses the existing surface and spacing recipe. Review the resize control and details alongside the original table states before product adoption.

## Validation

Run library and frontend typecheck/build, foundation token validation, and node scripts/check-data-table-page.cjs from the frontend. Browser checks and screenshots are local evidence only. Human state approval and manual screen reader review remain separate.

V1 validation (2026-11-11) passed library and frontend typechecks and builds, foundation checks, and Chromium checks for the existing review matrix and the new V1 playground. The V1 checks cover mouse and keyboard column sizing, ordering and visibility, client and simulated-server queries, selection across server pages, disclosure, RTL/LTR, and desktop and mobile axe audits. The frontend still reports its existing bundle size warning.

Validation result (2026-11-04): library and frontend typechecks and production builds PASS; canonical foundation token checks PASS under the existing contrast exception policy; browser review checks PASS across the states and viewports listed above. Visual inspection covered light/default/brand hover, dark selected/hover and the revised 320px card. Evidence is in rahino-ui-frontend/tmp-verify/data-table-page. Existing frontend chunk-size warning remains. No approval or publication was performed.
