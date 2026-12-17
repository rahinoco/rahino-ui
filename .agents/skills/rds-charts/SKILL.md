---
name: rds-charts
description: Add or review Rahino Charts v2 React compositions, chart palettes, recipes, and dashboard blocks. Use for the Bklit-based RDS chart API and its documentation previews.
---

Read [Rahino development rules](../../../../AI_DEVELOPMENT_RULES.md) and [Charts v2](../../../docs/CHARTS_V2.md). Use the installed [bklit-ui](../bklit-ui/SKILL.md) skill for API and registry work. Load [bklit-ui-design](../bklit-ui-design/SKILL.md) or [bklit-ui-vocabulary](../bklit-ui-vocabulary/SKILL.md) only for the corresponding task. Use [bklit-ui-migrate](../bklit-ui-migrate/SKILL.md) for an explicitly scoped migration.

- Import roots and marks from `@rahinoco/rahino-ui/charts-v2` and load `@rahinoco/rahino-ui/styles.css`. Compose marks, axes, and tooltips as direct children so Bklit can discover the series.
- Keep installed roots in `components/`, editable marks and internals in `primitives/`, and shared card composition in `blocks/`, under `src/components/charts-v2/`. Follow the existing frontend chart recipes for actual compositions and controls.
- Map styling through `charts.css` and `palettes.ts`. Preserve theme inheritance and use stable series colors. Record missing foundation roles before styling new effects.
- Register a semantic or categorical series paint once. Use `colorKey` for datum overrides and `resolveSeriesColor` for data indicators, markers, and legend swatches. Tooltip content can use its `seriesColor(dataKey)` callback. Key custom rows by `dataKey` so ordering and missing values cannot swap indicator colors.
- For a gradient or pattern URL, pass an explicit solid color from the same series for indicators and build the SVG paint from approved tokens. Reuse that token for highlights, glow, and animated marks. Shared grids, baselines, and crosshairs spanning multiple series use neutral chart roles. Validate computed mark, dot, and swatch colors while hovering in both themes.
- Inherit the active RDS script font on SVG text, legends, tooltips, and stat values. Use the caption role for small labels, tabular numerals for values, and an explicit locale for Intl axis/tooltip formatters and animated centers. Keep the localized text fallback for numbering systems NumberFlow cannot render.
- Build size and visual variants through composition and mark props. Check compact, standard, and expanded presentations, and exercise single and multiple series, metric counts and dataset density where applicable.
- Validate entrance, update, and hover separately. Keep keys stable during data refreshes, use the shared morph hook when a registry mark snaps to its target, and suppress motion while retaining interaction feedback under reduced motion.
- Stage the official registry item and dependencies, review its payload and any CSS or dependency changes, then apply only the source and dependencies the chart needs. Preserve notices and update the registry digests.
- Provide localized labels and a keyboard-readable data equivalent. Check hover, touch, data changes, empty/missing/zero/negative inputs, multiple instances, narrow layouts, RTL, themes, and reduced motion. Run both repositories' build and typecheck.
