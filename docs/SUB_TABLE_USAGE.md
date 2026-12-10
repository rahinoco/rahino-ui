# Sub-table

Use `SubTable` to show one labeled value inside an expanded Data Table row. Group the cards in `SubTableList`, which renders a description list. The expanded row owns disclosure and the list owns the layout.

## Use cases

- Show the owner, request ID, and received date when someone expands a part request.
- Show a shipment carrier, tracking number, and dispatch date when someone expands a shipment.
- Use rows for longer values, such as a company name or delivery address.
- Use high emphasis to make a tracking ID easier to spot while scanning the details.

## Example

```tsx
import { DateCell, SubTable, SubTableList } from '@rahinoco/rahino-ui';

const renderExpandedRow = (row: PartRequest) => (
  <SubTableList layout="rows">
    <SubTable label="مالک">{row.owner}</SubTable>
    <SubTable label="شناسه درخواست" emphasis="high"><bdi dir="ltr">{row.requestId}</bdi></SubTable>
    <SubTable label="تاریخ دریافت"><DateCell value={row.receivedAt} /></SubTable>
  </SubTableList>
);
```

Pass `renderExpandedRow` to `DataTable`. `layout="columns"` is the default. It places the label above the value and wraps the cards as space runs out. `layout="rows"` stacks full-width cards and places the label and value at opposite ends of each card. Cards follow the writing direction in both layouts. `emphasis` defaults to `standard` and can be set per card in either layout. `SubTable` also works directly inside a plain `<dl>` with caller-provided layout. Isolate left-to-right identifiers in Persian content with `<bdi dir="ltr">`.

## Foundation and review

Both emphasis levels use `surface.subtle` in light mode and `surface.raised` in dark mode, `ink.secondary` for the label, `ink.primary` for the value, and `radius.8` (8px). Standard uses `type.caption-sm` (12px at the default root font size) with `space.75` (4px) vertical and `space.100` (8px) horizontal padding. High uses `type.caption-md` (14px) with `space.85` (6px) vertical and `space.200` (12px) horizontal padding. An inset system-color outline distinguishes cards in forced-colors mode.

The Data Table playground at `/components/data-table#play-v1` has separate layout and emphasis toggles that update open rows. Review each combination in light, dark, increased contrast, and forced colors. Check reading order and wrapping with long values at narrow widths. Human approval is pending.
