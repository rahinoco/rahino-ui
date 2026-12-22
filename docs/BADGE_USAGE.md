# Badge usage

Badge is a review candidate for short, non-interactive indicators. The showcase is at `/components/badge`. Owner approval of the recipe and states is required for product use.

| Use case | Composition |
| --- | --- |
| Inline metrics | Use `content="icon-number"` with an icon and a numeric child for package or people totals. Pass `locale="fa"` for Persian digits. Formatted strings and an unavailable dash are also supported. Supply an accessible name including the unit. |
| Unread notifications | Place a counter over the notification `IconButton`. Include the actual count in the button's accessible name and set `aria-hidden` on the duplicate badge. |
| Presence | Attach a small dot to an `Avatar`. Give the indicator an accessible label or provide the status in adjacent text and hide the duplicate dot from assistive technology. |
| Account verification | Place an icon badge beside the username and give it an accessible name such as “Verified”. |
| Order status | Render a short text badge in a `DataTable` cell. Use a semantic color and include the status in the badge text. |
| Standalone count or label | Render Badge inline. Use nearby text or `aria-label` when a count needs context. |
| Related counts or indicators | Place two or three inline badges in a `BadgeStack` to save horizontal space. |

## Content and appearance

| Props | Behavior |
| --- | --- |
| `content="dot"` | Compact mark with an accessible label or explicit `aria-hidden`. |
| `count`, `max`, `hideZero`, `locale` | `count` displays a regular-weight counter. The default cap is 99. Overflow shows the cap plus a trailing plus sign and exposes the full value to assistive technology unless a custom label is supplied. `hideZero` removes the badge entirely at zero. Use `locale="fa"` for Persian digits. |
| `children` | Short text label. |
| `content="icon"`, `icon` | Single decorative glyph within a named badge, or an explicitly hidden badge. |
| `icon` and `children` | Icon at the logical start of a visible label. |
| `color` and `appearance` | Neutral, primary, info, success, warning, and danger in solid and subtle treatments. Subtle is the default for labels and icons. Counters and dots default to solid. |
| `shape` and `size` | Circle, pill, or rounded rectangle. Minimum heights for xs, sm, md, and lg are 17, 20, 24, and 32px. Dot diameters are 4, 6, 8, and 12px. Circular single-digit counters and icon badges are square. Longer circular content uses full rounding and expands horizontally. |

Legacy `variant` aliases remain available. The old `outline` alias resolves to subtle neutral. Use `color` and `appearance` in new code.

## Overlapping stack

Pass two or three inline `Badge` children to `BadgeStack`. They are centered along the same vertical axis and rendered from top to bottom. Each later badge sits in front of the one above it. Use short counts or icons that stay legible in the overlap, with an accessible label when a count needs context.

```tsx
import { Badge, BadgeStack } from '@rahinoco/ui';

<BadgeStack>
  <Badge count={1} color="danger" aria-label="1 urgent item" />
  <Badge count={5} color="warning" aria-label="5 items requiring review" />
</BadgeStack>
```

## Attachment

Omit `placement` for inline use. For attachment, render Badge as a child of a positioned element. Keep overflow visible for badges that extend past its edge.

```tsx
<span className="badge-anchor">
  <Avatar name="Ava Rezaei" />
  <Badge
    content="dot"
    color="success"
    size="sm"
    aria-label="Online"
    placement="bottom-end"
    overlap="full"
    offset={{ block: '-50' }}
  />
</span>
```

```css
.badge-anchor {
  position: relative;
  display: inline-grid;
}
```

`placement` supports top and bottom at start, center, and end, plus center-start and center-end. Start and end follow writing direction. `overlap` places half or all of the badge inside the anchored edges. `offset` accepts signed spacing tokens for each axis. Positive values move toward inline-end and block-end. The absolute badge contributes no size to its containing element and pointer events pass through it.

## Foundation decisions

- Both Badge treatments follow Rule 04 for borderless components.
- The solid Neutral Badge uses the approved inverse neutral surface and ink pair.
