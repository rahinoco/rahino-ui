# Chart

**Status** · Review candidate. Human state and assistive-technology review are pending.

Use Chart for ordered categories such as dates, reporting periods, or workflow stages. Use `line` to compare trends on a shared unit and scale. Use `area` to emphasize magnitude, such as completed orders over time or completed orders against a target. Pair the visualization with a data table when users need bulk lookup or export.

```tsx
import { Chart, type ChartPoint, type ChartSeries } from '@rahinoco/rahino-ui';

const series: ChartSeries[] = [
  { id: 'progress', label: 'Progress' },
  { id: 'capacity', label: 'Staff capacity' },
];
const data: ChartPoint[] = [
  { id: 'week-1', label: 'Week 1', values: { progress: 42, capacity: 55 } },
  { id: 'week-2', label: 'Week 2', values: { progress: 68, capacity: 61 } },
];
const percent = new Intl.NumberFormat('en', { style: 'percent' });
const formatPercent = (value: number) => percent.format(value / 100);

<Chart label="Operational indicators" locale="en" dir="ltr" data={data} series={series}
  domain={[0, 100]} formatValue={formatPercent} formatYAxis={formatPercent} />;
```

## Configuration

| Prop | Behavior |
| --- | --- |
| `label`, `description` | Accessible chart name and optional accessible context. Give the chart a visible heading in the surrounding product layout. |
| `data`, `series` | Supply unique, stable point and series IDs. Categories follow input order and use equal spacing. Missing, null, and nonfinite values create gaps. |
| `variant`, `curve` | Both `line` and `area` support one or more series. Areas overlap from a common baseline, with series lines drawn above the fills. Use `monotone` for a smooth trend or `linear` to connect observations directly. |
| `size`, `embedded` | Default `md` suits a full chart. Use `sm` for a shorter mobile or card chart. It keeps category labels and a static legend by default. Use `embedded` inside a card to use its surface and hide the bottom rule. |
| `legend`, `visibleSeries`, `onVisibleSeriesChange` | Use `toggle` to show and hide series, `static` for read-only labels or `none` when the surrounding UI identifies the series. Supply `visibleSeries` and a change handler to manage visibility externally. |
| `series[].colorSlot` | The default follows series order across the eight RDS categorical slots. Assign a slot explicitly when related charts need the same series colors. Split large comparisons when slots would repeat. |
| `domain`, `showGrid`, `showXAxis`, `showYAxis` | The default scale includes zero and all configured series. It stays fixed when a series is toggled. Pass `[min, max]` for a fixed range that contains the data. The `sm` size defaults to hiding gridlines and Y-axis labels. Standalone charts show the bottom rule in the gridline color. |
| `formatValue`, `formatYAxis` | Format exact values for the readout and accessible point navigation, and axis ticks for units or compact display. |
| `locale`, `dir`, `labels` | Defaults to `fa-IR`. The plot inherits direction when `dir` is omitted. Built-in Persian and English copy can be overridden with `labels`. |
| `loading`, `error`, `onRetry` | Represent fetch states with the shared RDS data-state components. A blank dataset and an all-hidden legend also get clear state messages. |

Time ranges, project filters, and data fetching belong to the product. Compose Chart with RDS Select or SegmentedControl and pass the resulting data to Chart.

For a trend inside a metric card, pass `size="sm" embedded legend="none" showXAxis={false}` to Chart and use it in the card's `media` slot. Use a single series identified by the card heading. The point readout stays available by touch and keyboard.

## Interaction

- Hover anywhere in a category column to see its available values. Click or tap to pin the readout, and select it again or click outside to dismiss it.
- Tab to the plot's point navigator. Use the arrow keys to inspect categories and Home or End to jump to the first or last category. A live status exposes the selected category and series values. Escape dismisses the visual readout.
- Line patterns distinguish series alongside color. The chart thins category labels as its container narrows while keeping every point available through the readout and keyboard navigator.

## Foundations

Series use `rds.color.data.categorical.*` in both appearances. Gridlines, axes, labels and focus use the corresponding shared edge, ink and focus roles. Legends reuse ToggleButton, floating readouts use the animated Tooltip popup, and data states use the shared DataState components. The chart recipe uses local variables for calculated positions and palette selection.

Each area uses its series color and the `rds.opacity.data-area-fade.*` gradient stops. The fill fades vertically from 14% to transparent. Forced colors use the series outlines to show trends.
