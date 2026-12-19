# Cascader

Review candidate. Human state and assistive technology approval is pending. The [showcase](/components/cascader) is for review only.

## Use cases

Choose a storage bin by warehouse, zone, aisle and rack. Assign an expense to an account at any level. Select delivery regions in bulk, then exclude a city. Search files by name and disambiguate matches by folder. Use Select for flat choices.

## A field with a visible name

```tsx
import {
  Cascader, CascaderTrigger, CascaderValue, CascaderContent, CascaderPanel,
  CascaderNav, CascaderInput, CascaderBreadcrumb, CascaderEmpty, CascaderList,
  CascaderItems, CascaderStatus, CASCADER_LABELS_FA,
} from '@rahinoco/rahino-ui'
import '@rahinoco/rahino-ui/styles.css'

export function Location() {
  const items = [{ value: 'tehran', label: 'تهران', children: [
    { value: 'tehran-a', label: 'راهرو الف' },
  ] }]
  return <div dir="rtl">
    <label htmlFor="location">موقعیت کالا</label>
    <Cascader dir="rtl" labels={CASCADER_LABELS_FA} name="location" items={items} searchScope="global">
      <CascaderTrigger id="location"><CascaderValue placeholder="انتخاب کنید" /></CascaderTrigger>
      <CascaderContent dir="rtl">
        <CascaderPanel>
          <CascaderNav><CascaderInput /></CascaderNav>
          <CascaderBreadcrumb />
          <CascaderEmpty />
          <CascaderList><CascaderItems /></CascaderList>
          <CascaderStatus />
        </CascaderPanel>
      </CascaderContent>
    </Cascader>
  </div>
}
```

Use a globally unique nonempty string per node. A repeated label is fine. For adjacency data pass a stable `getParent` with the flat items. Supply `container` on Content for a locally themed portal. English labels are the default. Override individual messages via `labels`. The built-in matcher accepts Persian and Arabic variants of kaf and yeh, and Persian or Latin digits.

## Composition

- `mode="drill"` replaces the current list. Keep the input mounted for keyboard navigation. Navigation arrows reverse in RTL. Ancestors are buttons and the current breadcrumb is static.
- `mode="columns"` uses `CascaderColumns` in place of Empty and List. The deepest pane owns keyboard focus through the input. The older panes remain clickable. Set `expandTrigger="hover"` to open a branch on pointer dwell.
- `mode="tree"` uses List and Items with `expanded` or `defaultExpanded`. Filtering retains ancestor context. Use `inline` with a bare Panel to embed any mode.
- `multiple` switches from one string to a string array. `selectable="any"` allows parent commits. Use `cascade` to reconcile known eligible descendants and ancestors. `max` caps accepted selections. Chip reporting strategies are all, parent and child. An unloaded descendant cannot be selected until its data is known.
- Control value, path, inputValue, open, and expanded independently through their change callbacks or set initial state with their default props. Use `onValueChange` details for the committed path. Leave essential hints outside the trigger. Link errors with `aria-describedby` and set `invalid`.
- Use `renderLabel` to retain the built-in affordances and `renderItem` for custom row contents. Keep controls outside options. Place Footer after List. Use Action and Submenu for commands. Include one Status for announcements.
- `getChildren` receives the parent or null and a context with an abort signal and cursor. Return an array or a page with items and nextCursor. Set hasChildren on unloaded branches. Change loadKey to invalidate the cache. Use onSearch for remote matches, resolveValue for unloaded selections and onLoadError for diagnostics.
- `CascaderVirtualItems` replaces Items in a bounded List. For columns supply a function that returns `CascaderVirtualColumn` for each column. The automatic threshold is 100 rows. Explicit `virtualize` overrides the threshold.

## Review

The trigger and expandable tree rows use the shared vertical animated chevron. Branches, back navigation and submenus use its horizontal counterpart. The popup follows the measured panel height, with the overlay duration and standard easing, up to the available viewport height. Inline panels keep their natural height.

The drill path uses RDS Breadcrumb at `size="sm"`. Moving down and returning use opposite horizontal offsets that follow the reading direction. The list shell stays mounted during navigation to preserve focus and virtualization. New columns, expanded rows and selection feedback use foundation reveal and feedback motion. OS reduced motion and the RDS reduced-motion setting disable movement.

Build rahino-ui-frontend and run `npm run test:cascader` in rahino-ui. The tests start a local preview of the build. Set RDS_URL to target an existing server or CHROME_PATH to choose a browser executable. The browser test checks the 21 scenarios in registry order plus warehouse and chip examples. Sample requests and integrations are simulated locally. Check keyboard, touch, forced colors and screen-reader output before approval.

## Example review map

The fragment `#example-15` opens the async section. Each section owns its options and selection. The tasks below guide manual review alongside the automated checks. They do not constitute state approval.

| Registry example | Review task |
| --- | --- |
| 1 | Drill into a customer attribute, follow an ancestor and return to the root. |
| 2 | Select permissions across groups, attempt a sixth choice and clear the set. |
| 3 | Find identically named files and compare their parent paths. |
| 4 | Tab to Import, open the flyout with an arrow, move to the last command and dismiss it. |
| 5 | Open a team and inspect the avatar and role beside each name. |
| 6 | Change the same resource path between full, middle, tail and leaf display. |
| 7 | Commit a documentation topic while the embedded panel stays visible. |
| 8 | Navigate the flat department list by parent ID. |
| 9 | Jump to Settings and inspect the controlled query, path, value and open state. |
| 10 | Use the German country picker with left-to-right navigation. |
| 11 | Compare service descriptions and an unavailable location. |
| 12 | Submit the form and compare the submitted ID with the visible label. |
| 13 | Open three scrolling media levels and verify the active list on a narrow screen. |
| 14 | Select a folder and reopen the picker to see its space under Recent. |
| 15 | Page through releases, simulate a failed request, retry and search remotely. |
| 16 | Navigate to the last market without mounting all 500 rows. |
| 17 | Remove one of two same-name report columns using its full path. |
| 18 | Toggle a partially selected delivery region twice and inspect its descendants. |
| 19 | Pick a workflow state and reset the selection in the footer. |
| 20 | Choose a parent account or use its chevron to reach a subaccount. |
| 21 | Reopen at a product's category and find matches in other departments. |
| 22 | Follow the warehouse route to a specific bin. |
| 23 | Use chips as the popup anchor and remove a single selection. |

## Provenance

The behavior is adapted from [ReUI Radix Cascader](https://reui.io/docs/components/radix/cascader) and the [Radix Nova registry](https://reui.io/r/radix-nova/cascader.json). ReUI identifies free components as MIT in its [FAQ](https://reui.io/). The [license notice](../src/components/Cascader/LICENSE.txt) accompanies the source. Base UI manages combobox and popover semantics, Radix Slot handles composition and TanStack Virtual windows rows. RDS supplies field surfaces, controls, scroll behavior, icons and visual tokens.
