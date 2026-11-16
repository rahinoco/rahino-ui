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
- Use `layout` with `onLayoutChange` to control column visibility, order, or width and persist those preferences when needed. `width`, `minWidth`, `maxWidth`, and `flex` define the product's column geometry. A resize takes precedence over the default width until reset. Widths apply to the desktop grid. Narrow layouts use the existing cards and follow column visibility and order within each mobile role.
- Use `renderToolbar` for product-specific controls, `renderRowActions` for commands, and `renderPagination` for alternate navigation.

### Column settings

- Use the «تنظیم جدول» pencil to edit columns in place while looking at the rows. Each desktop heading becomes a Pill that spans its column. The boundary still supports pointer and keyboard resizing, with the same limit as the regular heading. Toggle the pencil again, or press Escape in the editor, to finish.
- When visibility is enabled, close a heading Pill to hide its column and move the Pill immediately above the table. Select that Pill to restore the column in its configured order. Focus follows the Pill between the header and the tray. Locked columns and the last visible heading stay in the table. Hidden columns that are unavailable at the current breakpoint stay in the tray until the viewport can show them.
- Enable `columnVisibility` when users need to expose a field for a lookup or hide it to focus on a smaller set. A selected pill marks a column for display. Hidden columns keep their place in the order. Use `hideable: false` for a field that users should always keep. The controls also preserve at least one selected column.
- Enable `columnReordering` when users need to bring related fields next to one another. Drag the pill itself, or use «تغییر ترتیب» to choose a column and move it one position at a time with click, tap, or keyboard. The row follows the table direction and scrolls horizontally when needed.
- Changes apply immediately. Undo restores the most recent visibility or order change. The panel identifies configured columns that are unavailable in the current responsive layout.

### Row details

Choose one detail pattern for the whole table.

- **Inline expansion.** Use `renderExpandedRow` when people need a few extra fields while scanning or comparing rows. A neutral ghost chevron opens and closes the details. Use `canExpandRow` to limit disclosure to eligible rows.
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

The table frame uses `surface.subtle`, `edge.subtle`, and radius.16. Column settings use a `surface.base` recipe fill and the standard small Pill. Expanded details join their parent row and use a logical-start brand accent.

- Rows use `surface.base` at rest and `interaction.surface.selected` when selected. Selected hover uses `brand.bg.hover`. Unselected hover uses `interaction.neutral.hover` by default, or `ref.color.plum.25` in light mode and `ref.color.plum.925` in dark mode for the branded hover variant. Active rows use the corresponding neutral or brand pressed token. Each state replaces the row fill, and the supplied neutral alpha composites against the containing canvas. Checkboxes continue to show selection.
- Foreground: ink.primary / secondary / disabled; status text and backgrounds use their corresponding status roles.
- Use neutral `slate` tags for categories and the semantic success, warning, and error tones for statuses. Table tags exclude the brand palette. The legacy `primary` tone uses the same neutral treatment as `slate`. Neutral tags use `surface.sunken` and `ink.secondary`. Each tag keeps its fill and text colors across row states.
- Card and asset: radius.16. Compact: radius.8. Ordinary rows have no default elevation; eligible rows use shadow.sm on hover alongside interaction.neutral.hover by default.
- The DataTable row recipe maps each state to its foundation fill and maps hover elevation to `shadow.sm`. The desktop backdrop covers the full row height and stays aligned with the visible table width during horizontal scrolling or column resizing. Mobile cards paint the same state fills on the row itself.
- Spacing uses semantic space tokens. Card padding is space.200 vertically (12px) and space.300 horizontally (16px), with space.900 minimum height (80px). Asset uses space.300 vertical padding (16px); compact uses space.85 vertical (6px) and space.100 horizontal padding (8px), retaining control.md.minHeight (44px). Legacy DATA_TABLE_VARIANT numeric geometry is retained as exported compatibility metadata; the CSS recipe owns rendered geometry.
- Row focus: independent 2px inset indicator in focus.ring; forced colors uses an inset system Highlight outline. No component colors, color mixing or new alpha values.
- Owner-requested hover/press motion: background-color and box-shadow transition with motion.duration.feedback (150ms) and motion.easing.standard, including return to rest. State endpoints still replace the row background with the exact tokens. Browser interpolation is limited to this explicitly requested transition; no intermediate colors are authored as tokens or component values. Focus stays immediate, layout does not move, and prefers-reduced-motion disables transitions.
- Inline details expand and collapse over `motion.duration.feedback` with `motion.easing.standard`. The ghost disclosure chevron animates in sync. With reduced motion, both changes are immediate.
- Pagination composes the existing ghost IconButton and small Select. The visible Select label and its 80px-wide field share one vertically centered row, separated by space.200 (12px). Selection composes the existing Checkbox, including indeterminate select-all.
- Shared DataState loading, empty and error presentations now use foundation styles; their existing API is retained. The retry action reuses Button and the spinner respects reduced motion. Its loop uses the same feedback-duration × 6 recipe as Button, rather than the presentation-only semantic.
- MoneyCell and MonoIdCell now use foundation ink/surface/type/space/radius roles rather than legacy slate colors, 9/11px type or custom alpha rings. RowActionCell composes Button with one directional icon and a visible label, retaining propagation isolation. These helper styles are included with DataTable styles.

The row-background replacement follows the owner's guidance for this recipe. The neutral alpha references are used as supplied.

## Behavior and accessibility

Sorting is column-specific. With multi-sort enabled, Shift-click or Shift+Enter adds a sort criterion from the desktop header. The header displays priority and direction. In the logistics and review examples, مالک sets sortable: false, rendering a plain column heading with no sort icon, activation button or aria-sort. Supply a custom toolbar for product-specific controls such as per-column filtering or sorting on mobile.

Headings and data values align to the right in both table directions. Desktop cells use an 8px inset from `space.100`. Mobile cards use the row padding and place each fact label above its right-aligned value. Numeric and currency cells isolate the value's LTR direction within the right-aligned cell. The legacy column `align` prop is deprecated.

In a modal table, a native button spans the row and uses `getRowLabel` or accessible accessor values as its name. In an expandable table, the ghost chevron is the detail control and exposes `aria-expanded`. Enter and Space activate either control. Nested controls sit above the row activation surface and handle their own actions. Use an explicit link column for URL destinations that need open-in-new-tab behavior. Semantic table, rowgroup, row, columnheader and cell roles and `aria-sort` remain available. Screen reader review is pending.

The responsive card is preserved for all three variants. Desktop hidden columns are removed from the corresponding grid tracks; facts still appear on mobile. Long text wraps. Use explicit mobileRole for predictable content placement. When desktop resizing is enabled, the last visible data column takes the remaining space down to its minimum width and has no resize handle. Drag another column's separator or use Left and Right when it has focus. Columns on the right in RTL (left in LTR) stay in place; the following columns shift and the last column absorbs the difference. When the last column reaches its minimum, the resized column stops growing so that the row stays within the card. Saved widths can shrink toward their minimums when the table has less space. Enter or a double-click clears the column's custom size. Set `layout.columnOrder` to configure the order.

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
| Row details | Ghost chevron in both expansion states and row activation in the separate modal example |
| Context | Light, dark, increased contrast, forced colors, reduced motion |
| Viewports | Desktop, intermediate hidden columns, mobile 375px and 320px |
| Assistive technology | Screen reader table structure, row names and sort announcements |

## Design review items

The available explorations leave final resize styling open. The expanded row uses the existing surface and spacing recipe. Review the resize control and details alongside the original table states before product adoption.

## Validation

Run library and frontend typecheck/build, foundation token validation, and node scripts/check-data-table-page.cjs from the frontend. Browser checks and screenshots are local evidence only. Human state approval and manual screen reader review remain separate.

V1 validation (2026-11-11) passed library and frontend typechecks and builds, foundation checks, and Chromium checks for the existing review matrix and the new V1 playground. The V1 checks cover mouse and keyboard column sizing, ordering and visibility, client and simulated-server queries, selection across server pages, disclosure, RTL/LTR, and desktop and mobile axe audits. The frontend still reports its existing bundle size warning.

Validation result (2026-11-04): library and frontend typechecks and production builds PASS; canonical foundation token checks PASS under the existing contrast exception policy; browser review checks PASS across the states and viewports listed above. Visual inspection covered light/default/brand hover, dark selected/hover and the revised 320px card. Evidence is in rahino-ui-frontend/tmp-verify/data-table-page. Existing frontend chunk-size warning remains. No approval or publication was performed.
