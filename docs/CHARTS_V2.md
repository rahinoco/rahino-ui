# RDS Charts v2

Import chart parts from `@rahinoco/ui/charts` and load `@rahinoco/ui/styles.css` through the same Tailwind build as other RDS components. The package root continues to expose the existing `Chart` API.

## Sources and layout

- `src/charts/components/` contains one folder per chart or card with an entry, implementation, review metadata and use cases. The chart modules share `src/charts/charts.css` and palette tokens. Read `CHART_INVENTORY` from `@rahinoco/ui/inventory` for review states.
- `primitives/` holds their editable registry dependencies, including marks, scales, axes, patterns, gradients, interaction, and animation. Place marks and axes directly under the root so Bklit can discover their configuration.
- `src/charts/components/ChartCard/ChartCard.tsx` composes the RDS Card and empty state with a chart and semantic data table. Keep product metrics, labels, and example data in recipes.
- The frontend guide at `/components/chart#charts-v2` renders recipes from `src/site/components/chart-recipes/`. These adapt Bklit's [Hatched backdrop and Gradient glow](https://bklit.com/recipes), [grouped bars](https://bklit.com/docs/components/bar-chart), and [donut with an animated center](https://bklit.com/docs/components/pie-chart).

## Use cases

- Use Line for the shape of an ordered trend, including visible breaks in a series with missing measurements.
- Use Area for change in volume over time when the filled baseline carries meaning.
- Use grouped Bar to compare metrics across the same categories. Check the zero baseline when values are signed.
- Use Pie or Donut for a small number of positive parts of one total. Donut leaves room for the total or active segment value.
- Use ChartCard for dashboard charts that need a named figure, a localized empty state, and a compact data disclosure. The existing Table APIs do not expose scoped row headers for this display, so the disclosure uses native table markup.

## Tokens and data

`charts.css` translates Bklit variables to RDS plot, ink, gridline, control-edge, and floating-surface roles inside each chart, including its tooltip portals. `palettes.ts` exposes categorical, sequential, diverging, brand and semantic roles. Use categorical for nominal groups, sequential for ordered magnitude, diverging around a meaningful midpoint, brand for branded series, and semantic for signed chart values and warning or informational status. Bklit maps its five numbered slots to categorical 01–05 and its signed colors to `rds.color.data.positive` and `rds.color.data.negative`. Categorical 06–08 are retained for existing callers. Keep series colors stable across data refreshes. The tooltip uses RDS floating elevation, type, spacing and radius. Entrance uses RDS presentation duration and standard easing, while Bklit retains the original geometry, stagger and spring interactions.

Time series take ordered dates. Pass localized `XAxis labels`, `ChartTooltip dateLabels`, tooltip content, and numeric formatters as needed. Use `PieCenter locale` for the center readout. RTL localizes text and UI flow. The chart guide keeps chronological x scales increasing left to right. Represent missing values as `null`, use `connectNulls={false}` when gaps are meaningful, and preserve explicit zeros. Cartesian charts support signed data. Pie angles and totals use finite positive weights. Show the empty state when a dataset has no plottable values and expose source data through the card table. Localize the table caption, units, and missing-value text alongside the plot.

Dedicated chart density and layout roles, and prescribed stroke widths and effect strengths for specialized marks, still need design review before broader adoption. Bklit chart geometry and SVG effects remain local to the implementation.

## Registry workflow

1. Install the upstream project skills with `npx skills add bklit/bklit-ui`. See the [official skills guide](https://bklit.com/docs/skills).
2. The official `@bklit` namespace is configured in `components.json`. Read the [installation guide](https://bklit.com/docs/installation) and review the item and its transitive dependencies in a temporary directory. Inspect schema paths, dependency changes, CSS variables, and license notices before applying them.
3. Keep the approved source files in the chart directories. Use RDS's existing `cn` and Framer Motion imports. Retain the checked-in license notices and record raw payload SHA-256 digests in `registry-source.json`. Apply color aliases through RDS instead of importing the registry's global light/dark defaults.
4. Typecheck and build both repos, run the library foundation and color resolver tests, and review the live guide in Chromium. Exercise light and dark, responsive sizes, Persian RTL and English LTR, reduced motion, data updates, keyboard access to the data table, and pointer interactions. Include a multi-instance render to catch SVG ID and tooltip portal collisions.

## Optional point spotlight

Use `color: 'series'` to follow the active mark, including signed bars and donut slices. The guide starts in this mode when enabled. Both intensities use a focused center and a wider falloff. The soft option has a smaller radius and lower brightness.

Wrap a chart or group in `ChartSpotlightProvider` from the charts-v2 entry. Omit the provider or pass `value={null}` to keep the default appearance. For example, use `value={{ intensity: 'soft', color: 'var(--rds-color-data-brand-05)' }}` to help track a point across a dense plot. Use `standard` for the full gradient. Choose an existing RDS data color.

Cartesian charts use ChartTooltip coordinates, skipping missing points and choosing the closest series vertically. Sparklines follow their active datum. Pie, ring, radar, gauge and Gantt follow the pointer within the chart. The decorative overlay ignores pointer events, keeps the final position during exit and respects reduced motion and forced colors.

## Compact KPI charts

The six Cartesian variants use the [Bklit sparkline](https://bklit.com/charts/sparkline) drawing, reveal and hover primitives. Their 900 ms entrance starts on first visibility. Pass `onHoverChange` to show the inspected point in the card headline and restore the latest value on null. Enable the value guide to display the selected day in the MetricCard headerNote slot. The caption below the card keeps the full date range. Donut and progress retain their Pie and Ring interactions.

Use `MetricChartCard` from the charts-v2 entry for linked inspection, or pass `CompactChart` into any MetricCard’s `chart` slot. The original `media` slot remains available for charts and images. Supply a localized label and ordered finite `{ label, value }` points. Use line for daily counts, area for relative volume, bar for discrete periods, and signed for changes around zero. Positive and negative color the whole trend by direction. Use donut for positive parts of a total and progress for one point with a positive max. Keep the primary value and units visible in the card.

The default is static after entry. Supply `onHoverChange` for pointer, touch and keyboard inspection. Left and Right move through points, Home and End select the extremes of the sequence, and Escape dismisses the readout. Use `formatValue` for localized units and `reduceMotion` for a still preview. For gaps, axes or detailed comparisons use the full chart and data table. Review all eight examples at /components/metric-card#compact before product adoption.

## Progress charts

Use `RingChart` with `Ring`, `RingGrid`, `RingLabels`, and `RingCenter` for several metrics with independent goals. Set each datum’s color once and provide a positive `maxValue`. Use `Gauge` for one value on a 0–100 scale. The showcase includes a partial ring with localized labels and a gauge that switches between solid and notched arcs. Their controls exercise refreshed, zero, and empty data alongside the existing theme, language, and motion settings. Both use the shared ChartCard data disclosure. [Bklit Ring](https://bklit.com/docs/components/ring-chart) · [Bklit Gauge](https://bklit.com/docs/components/gauge-chart)

## Radar and Scatter

Use `RadarChart` with `RadarGrid`, `RadarAxis`, `RadarLabels`, and one `RadarArea` per series. Set `showFill={false}` for outlines. Use marker callbacks for point readouts and the controlled hover index to highlight a series from a legend. Use `ScatterChart` with `Scatter` and the shared axes and tooltip. An offset ring uses the mark stroke width, while dense samples can use deterministic jitter and nearest-point hover. The showcase includes controls for size, metric count, series count, and point density. [Bklit Radar](https://bklit.com/docs/components/radar-chart) · [Bklit Scatter](https://bklit.com/docs/components/scatter-chart)

## Bar recipes

The [Bklit Bar examples](https://bklit.com/charts/bar-chart) use the existing BarChart and Bar exports. See BarExamples.tsx in the frontend guide for rounded bars, 90 daily bars with a responsive axis, automatic in-bar labels, grouped device series and floating temperature ranges. Pass showValue with a localized valueLabelFormatter. For ranges, use baseKey for the low and dataKey for the high, resolve the tooltip color from the high series, and expose both endpoints in the table. The updated orders sample includes an explicit zero. Labels that cannot fit remain available in the tooltip and table.

## Line, Area and Pie controls

ChartExamples shares compact, standard and expanded sizes. Compose Line with curveLinear, curveNatural or curveStepAfter, showMarkers and strokeDasharray for comparisons. The orders gap is intentional. Area uses stacked with stackOffset="expand" for percentages while retaining source values in tooltips and tables. Pie uses innerRadius and padAngle, with optional value labels positioned from usePie arcs and legend selection through hoveredIndex. Donut centers show the total or active segment.
