# KPI cards

Review the [live editor and examples](/components/metric-card). Component states are pending approval.

## Choosing a composition

- Use hero or decorative for a dashboard total. Decorative starts with the card spotlight enabled.
- Use stat or radar for a prominent reading, mini for centered counts, inline for a list, split for opposing label and value, and bare inside a surface that already provides padding.
- Use progress for a target. It starts with a percentage and linear progress. Set `showValue` to include an absolute count. The bar, percentage and hint have separate visibility props.
- Use `MetricCardGrid` for responsive columns or snapping horizontal scroll. Existing `StatCard` aliases still use mini and stat.
- Use `MetricChartCard` for linked point inspection. It composes `MetricCard` and `CompactChart` in the optional charts entry. Use a regular `MetricCard` with a `chart` node for a custom plot. The separate `media` slot still accepts images or embedded charts.

The editor offers one visual at a time (image, chart, linear progress or none). Existing consumers can still compose the slots independently. Toggle a supplied icon with `showIcon` to preserve its space, or omit `icon` entirely for a layout without that slot.

For a live alert, set `showAlert`, `alertColor` (neutral, info, success, warning or error) and a meaningful `alertLabel`. The indicator uses the shared `ProgressState` pulse variant, which keeps a solid dot under reduced motion. See [Progress state](/components/progress#progress-state).

## Example

```tsx
import { Badge, DrillDownList } from '@rahinoco/rahino-ui';
import { MetricChartCard } from '@rahinoco/rahino-ui/charts-v2';
import { ShoppingCart } from 'lucide-react';

<MetricChartCard
  layout="inline" size="sm" label="سفارش‌ها" value={145}
  icon={ShoppingCart} iconPosition="beside" showPeriod
  badge={<Badge color="success">فعال</Badge>}
  trend={12} showTrendValue={false}
  chartPosition="below" showPointLabel
  chart={{
    variant: 'area', label: 'سفارش روزانه',
    data: [{ label: 'شنبه', value: 111 }, { label: 'یکشنبه', value: 145 }],
    formatValue: new Intl.NumberFormat('fa-IR').format,
  }}
  details={<DrillDownList items={[{ label: 'ارسال شده', value: 120 }]} />}
/>
```

Keep a meaningful `label` even with `showLabel={false}`. The action and period control use it for an accessible name. The legacy `header` prop sets defaults for `showPeriod` and `showIcon`. Explicit flags override those defaults. Use `period` and `onPeriodChange` to connect a reporting window to your data.

The six Cartesian charts replace the reading while inspected. Donut and ring progress keep the total by default. Override with `inspectValue`, use `showPointLabel` for the point name, or supply `chart.onHoverChange` for an external caption. Select `above`, `below` or `beside` independently of the layout. Card spotlight and the chart point spotlight provider are independent.

Check light and dark surfaces, motion preferences, chart inspection with touch and keyboard, long values, hidden slots, loading, action focus, and period changes before product adoption.
