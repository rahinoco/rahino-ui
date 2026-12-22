# Color contrast review

Generated from the current [master collection](../../master-tokens/Master-Token-List.md). Rebuild with `node master-tokens/scripts/build.mjs`. Token roles and usage mappings are unchanged.

## Current findings

192 opaque color-pair checks cover light/dark and standard/enhanced contrast. Checks below target: 1. Targets are evaluated before rounding.

| Theme | Contrast | Foreground | Background | Ratio | Target |
| --- | --- | --- | --- | --- | --- |
| light | standard | `rds.color.ink.tertiary`<br>`#6D656B` | `rds.color.surface.sunken`<br>`#E3DFE1` | 4.2719:1 | 4.5:1 |

Below-target results remain unresolved. Each listed pair is registered in [known-contrast-exceptions.json](../../../../src/foundations/canonical/master-tokens/known-contrast-exceptions.json) as a diagnostic exception. Any below-target pair that is not registered fails the color check, and approved usage families cannot be registered. This review also includes tinted focus parents and ordinary resting text. These findings do not authorize different color values or usage mappings.

## Neutral resting text

Each cell compares the named ink with the surface column. Values are contrast ratios; “below target” means less than 4.5:1.

| Theme | Contrast | Ink | canvas | base | subtle | raised | sunken |
| --- | --- | --- | --- | --- | --- | --- | --- |
| light | standard | `ink.primary` | 14.8067:1 | 16.6499:1 | 15.8828:1 | 16.6499:1 | 12.6131:1 |
| light | standard | `ink.secondary` | 6.1421:1 | 6.9067:1 | 6.5885:1 | 6.9067:1 | 5.2321:1 |
| light | standard | `ink.tertiary` | 5.0148:1 | 5.6391:1 | 5.3793:1 | 5.6391:1 | 4.2719:1 — below target |
| light | more | `ink.primary` | 16.6499:1 | 16.6499:1 | 15.8828:1 | 16.6499:1 | 12.6131:1 |
| light | more | `ink.secondary` | 16.6499:1 | 16.6499:1 | 15.8828:1 | 16.6499:1 | 12.6131:1 |
| light | more | `ink.tertiary` | 6.5941:1 | 6.5941:1 | 6.2903:1 | 6.5941:1 | 4.9953:1 |
| dark | standard | `ink.primary` | 15.2247:1 | 13.5159:1 | 11.9664:1 | 11.1085:1 | 17.8756:1 |
| dark | standard | `ink.secondary` | 9.5226:1 | 8.4538:1 | 7.4847:1 | 6.9481:1 | 11.1807:1 |
| dark | standard | `ink.tertiary` | 7.3846:1 | 6.5558:1 | 5.8042:1 | 5.3881:1 | 8.6704:1 |
| dark | more | `ink.primary` | 20.7127:1 | 17.6411:1 | 13.8657:1 | 12.8716:1 | 20.7127:1 |
| dark | more | `ink.secondary` | 17.8756:1 | 15.2247:1 | 11.9664:1 | 11.1085:1 | 17.8756:1 |
| dark | more | `ink.tertiary` | 9.9215:1 | 8.4501:1 | 6.6417:1 | 6.1656:1 | 9.9215:1 |

## Focus and functional control edges

Each cell compares the named color with the neutral parent surface. The existing target is 3:1. Validate actual adjacency and component states separately.

| Theme | Contrast | Role | canvas | base | subtle | raised | sunken |
| --- | --- | --- | --- | --- | --- | --- | --- |
| light | standard | `focus.ring` | 4.9367:1 | 5.5512:1 | 5.2955:1 | 5.5512:1 | 4.2053:1 |
| light | standard | `edge.control` | 4.9278:1 | 5.5412:1 | 5.2859:1 | 5.5412:1 | 4.1977:1 |
| light | more | `focus.ring` | 5.5512:1 | 5.5512:1 | 5.2955:1 | 5.5512:1 | 4.2053:1 |
| light | more | `edge.control` | 5.5412:1 | 5.5412:1 | 5.2859:1 | 5.5412:1 | 4.1977:1 |
| dark | standard | `focus.ring` | 4.7664:1 | 4.2315:1 | 3.7463:1 | 3.4778:1 | 5.5963:1 |
| dark | standard | `edge.control` | 4.6617:1 | 4.1385:1 | 3.6641:1 | 3.4014:1 | 5.4734:1 |
| dark | more | `focus.ring` | 5.5963:1 | 4.7664:1 | 3.7463:1 | 3.4778:1 | 5.5963:1 |
| dark | more | `edge.control` | 5.4734:1 | 4.6617:1 | 3.6641:1 | 3.4014:1 | 5.4734:1 |

## Other opaque text pairs

| Theme | Contrast | Family | Minimum ratio | Below target |
| --- | --- | --- | --- | --- |
| light | standard | Enabled primary label | 12.3491:1 | No |
| light | standard | Status text on soft background | 5.3775:1 | No |
| light | standard | Status text on solid fill | 5.0358:1 | No |
| light | standard | Brand text on soft background | 9.0816:1 | No |
| light | standard | Identity text on fill | 7.3566:1 | No |
| light | more | Enabled primary label | 12.3491:1 | No |
| light | more | Status text on soft background | 5.3775:1 | No |
| light | more | Status text on solid fill | 5.0358:1 | No |
| light | more | Brand text on soft background | 9.0816:1 | No |
| light | more | Identity text on fill | 7.3566:1 | No |
| dark | standard | Enabled primary label | 10.4363:1 | No |
| dark | standard | Status text on soft background | 6.0559:1 | No |
| dark | standard | Status text on solid fill | 4.5181:1 | No |
| dark | standard | Brand text on soft background | 9.1225:1 | No |
| dark | standard | Identity text on fill | 5.2777:1 | No |
| dark | more | Enabled primary label | 10.4363:1 | No |
| dark | more | Status text on soft background | 6.0559:1 | No |
| dark | more | Status text on solid fill | 4.5181:1 | No |
| dark | more | Brand text on soft background | 9.1225:1 | No |
| dark | more | Identity text on fill | 5.2777:1 | No |

## Scope and history

The checks cover opaque resting text, enabled primary labels, status text, brand text, focus on neutral/brand/status parents, and control edges on neutral parents. Disabled text, hover/pressed overlay composites, glass, charts, gradients and rendered components require their own checks. Native forced colors use system colors, so no fixed hex contrast is inferred for that mode. These are calculations, not browser or application certification.

The [earlier borderless review](archive/before-color-update-2026-10-28/Contrast-Review.md) and its [calculated results](../../../../src/foundations/canonical/output/contrast-review/archive/before-color-update-2026-10-28/results.json) are archived with the previous palette. Its inverted field pair was rejected as a default, and its dark-button proposal with black labels was not approved. Enabled primary labels continue to use `rds.color.ink.on-brand`.

Complete current values and pair inventory: [results.json](../../../../src/foundations/canonical/output/contrast-review/results.json). Color changes: [before/after report](../color-value-update/Changes.md).
