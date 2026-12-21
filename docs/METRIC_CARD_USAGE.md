# Dashboard metric cards

MetricCardGrid responds to the width of its container. The default preset can show four cards across a wide dashboard, two in a sidebar and one when two no longer fit. Use the scroll preset for a horizontally browsable row on narrow screens.

Use the `hero` layout in a `MetricCardGrid` for KPIs that users need to compare at a glance. Give each metric a short label and show its unit beside its value. Use `formatAsMoney` for monetary values and the foundation `formatPercent` helper for percentage values such as attendance.

- Show supplier debt with `details` and `DrillDownList` when users need its monetary breakdown alongside the total.
- Use `trend` for an already-scaled percentage change. For example, `-5` means a decrease of five percent. The sign and arrow show direction. Use `tone` for the status described by the metric.
- Choose `size="sm"` for compact dashboard columns, `size="md"` for the standard dashboard card, or `size="lg"` for roomier layouts. Medium is the default.
- Choose `header="icon"` for the supplied topic icon, `header="dropdown"` for the period selector, or `header="none"` for a label alone. Without an explicit `header`, the existing `showIcon` prop still controls icon visibility.
- The period selector defaults to weekly and offers weekly, monthly, daily, and yearly periods. Supply `period` and `onPeriodChange` to control it and update your data. In dropdown mode, only the selector is interactive in the header and the whole-card `onClick` is inactive.
- Toggle `showTrend`, `showDetails`, and `showMedia` independently. These flags default to `true`, and each part needs its corresponding `trend`, `details`, or `media` content. Set a flag to `false` to hide its content.
- Pass a labeled `Chart` or an image with appropriate alternative text as `media`. The visual appears below the value and above the breakdown. Use a static card for an interactive chart so its keyboard controls remain accessible.
- Use `loading` while fetching the value. The card keeps its label visible and marks itself busy until the reading and details are ready.
- Keep dashboard cards static by default. Supply `onClick` only when the entire card performs an action, such as opening a report. Keep nested interactive elements out of an actionable card.
- Use `surface="veil"` for the translucent surface. Supply `veilBackdrop="controlled"` after checking contrast over the intended background. The card otherwise uses a raised surface. High contrast, reduced transparency, forced colors, and missing backdrop-filter support also use the opaque fallback.

The dashboard recipe uses the shared Card surface, foundation type and spacing, and paired status colors for the topic icon. Static details replace the former `expanded`, `onToggle`, and `drillContent` props. The progress layout remains available for tracking completion in other contexts.
