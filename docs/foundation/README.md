# Foundation

Start with the [master token list](master-tokens/Master-Token-List.md) for values and the [maintenance guide](master-tokens/README.md) for the generation workflow.

## Design guides

- [Color](Color.md), [veil and shadow](Veil%20&%20Shadow.md), [focus rings](FOCUS_RING_USAGE.md)
- [Typography](Typography.md), [numbers](Numbers.md), [icons](Icons.md)
- [Layout](Layout.md), [spacing](Spacing.md), [borders](Border.md), [radius](Radius.md)
- [Motion](Motion.md), [tokenization](Rahino-Tokenization.md), [context resolution](Rahino-Resolver.md)

## Decisions and reviews

- [Foundation migration](FOUNDATION_MIGRATION.md) and [October 2026 update](FOUNDATION_UPDATE_2026-10-28.md)
- [Color changes](output/color-value-update/Changes.md) and [contrast review](output/contrast-review/Contrast-Review.md)
- [Component audit](COMPONENT_FOUNDATION_AUDIT_2026-11-04.md), [icon usage audit](ICON_USAGE.md) and [control fill proposal](CHECKBOX_TOKEN_PROPOSAL.md)

## Maintenance

Keep Markdown here and edit the [token sources](../../src/foundations/canonical/master-tokens/) separately. Run `npm run tokens:build` and `npm run tokens:check` from the repository root. Commands beginning with `node master-tokens/` in the adopted guides run from [the canonical directory](../../src/foundations/canonical/). The generator updates marked tables, the master list, the contrast report and the documentation entry.
