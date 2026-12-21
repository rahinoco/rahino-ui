# Floating action bar

The floating action bar is a composable container for text and actions near the bottom edge. It inherits the surrounding writing direction and theme.

## Use cases

- Apply a shared change to selected records in a list or table.
- Move or organize multiple files or cards while keeping the current selection count visible.
- Show an editing status with actions such as Save and Cancel.
- Give a bulk-selection toolbar a dedicated close control when clearing selection should be distinct from acting on the selected items.
- Group actions by purpose. Offer Undo for reversible removal and confirmation for irreversible or high-impact actions.

## Composition and placement

```tsx
import {
  Button, FloatingActionBar, FloatingActionBarGroup, FloatingActionBarText, formatGrouped, IconButton,
} from '@rahinoco/rahino-ui';
import { ArrowDown, Trash2, X } from 'lucide-react';

<FloatingActionBar open={selected.length > 0} aria-label="عملیات اقلام انتخاب‌شده">
  <FloatingActionBarGroup>
    <IconButton appearance="ghost" aria-label="پاک کردن انتخاب‌ها" onClick={clearSelection}>
      <X />
    </IconButton>
    <FloatingActionBarText role="status">
      <strong><bdi>{formatGrouped(lastSelectedCount)}</bdi></strong>{' '}مورد انتخاب‌شده
    </FloatingActionBarText>
  </FloatingActionBarGroup>
  <FloatingActionBarGroup divided>
    <Button appearance="ghost" iconStart={<ArrowDown />} onClick={markIncoming}>ورود</Button>
  </FloatingActionBarGroup>
  <FloatingActionBarGroup divided>
    <IconButton appearance="ghost" intent="danger" aria-label="حذف اقلام انتخاب‌شده" onClick={remove}>
      <Trash2 />
    </IconButton>
  </FloatingActionBarGroup>
</FloatingActionBar>
```

- Compose the bar with `FloatingActionBarText`, `Button`, `IconButton`, and other content appropriate to the task. `FloatingActionBarGroup divided` puts the divider at that group's logical start and keeps it attached when content wraps. `summary` and `trailingActions` are shorthands for the selection-count layout.
- Pass an accessible `IconButton` with `size="sm"` in `dismissAction` to use the split layout. The button sits inside a padded surface at the inline start, comes first in the bar’s Tab order, and animates with the main surface.
- Set a contextual `aria-label` and name each icon-only button. Use `role="status"` on changing text when it should be announced politely. Source order determines visual order and Tab order. A close button placed first appears on the right in RTL.
- Use `collapsibleLabel` on `FloatingActionBarText` for the description after a selection count. The bar hides that description visually when it runs out of room and keeps it available to screen readers. The `summary` shorthand uses the same behavior.
- To keep selection actions on one row, group a labeled Button and a matching IconButton under `data-adaptive-action`. Mark them with `data-action-variant="label"` and `data-action-variant="icon"`. Both versions need the same action and accessible name. The bar switches to the icon-only controls when hiding the selection description still leaves too little room.
- The caller owns selection, action feedback, and focus restoration. In the inventory example, closing clears the selection, hides the bar, and returns focus to the list heading. For viewport placement, reserve bottom space for the bar when it wraps.
- Keep the bar mounted and toggle `open` to animate entry and exit. During exit, the bar is immediately inert. Keep the last nonzero selection count in `lastSelectedCount` so the outgoing bar still shows the count it had before closing.
- `placement="viewport"` fixes the bar to the viewport. Use `placement="container"` inside a positioned section to float above its bottom edge. Both placements stay out of normal flow. Keep any clearance for underlying controls constant across visibility changes.

## Foundation recipe

- The default bar uses the Full pill shape. Both split surfaces use `radius.group`. The surfaces use `surface.raised`, `shadow.md`, and the floating layer. `FloatingActionBarText` uses supporting ink, with brand ink for `<strong>` emphasis. Its inline padding follows the medium Button recipe by default and uses `space.100` in the split layout.
- Group separators share the DataTable header line recipe. The height is `space.300`, the width is `border.width.strong`, and the color is `edge.subtle`.
- `backdrop="controlled"` opts in to Veil 400 once the caller has checked the backdrop and all action states for contrast. The raised surface applies by default and for reduced transparency, increased contrast, forced colors, or browsers without backdrop blur.
- Use the shared Button and IconButton recipes for the actions in each bar. Ghost buttons fit the inventory example, while a solid brand Button can emphasize a primary action such as Save.
- The single surface uses overlay entry and dissolve exit with popover translation. The split bar folds under the dismiss control over 250 ms. Its 150 ms fade starts at 200 ms. Opening plays the same sequence backward. Reduced motion switches visibility immediately.
- The foundation audit records an existing contrast diagnostic for the dark focus ring on the opaque raised surface (2.9694:1 against the 3:1 target). Review the inherited focus treatment alongside the other button states before adoption.

The interactive specimen is at `/components/floating-action-bar`. Human state approval is pending.
