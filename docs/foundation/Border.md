# RDS Border Strategy

<!-- rds:canonical-guide -->
Values in marked tables are generated from the [master collection](master-tokens/Master-Token-List.md). Edit the master and run `node master-tokens/scripts/build.mjs` to update them.

**Status:** Adopted foundation policy; component validation remains pending  
**Scope:** Rahino Design System and Qipper (Inventory, Finance, Project & Task Management)

## Decision

Adopt a **mostly borderless, semantic-boundary approach**, not a strict no-borders policy.

- **Spacing and typography** organize content.
- **Surface contrast** separates groups and static containers.
- **Borders** clarify controls, dense data, and interaction states.
- **Shadows** indicate actual elevation (menus, popovers, dialogs), not decorative cards.

This aligns with the restrained visual direction of products such as Linear, Notion, and Figma, without losing the clarity needed in dense tools such as Airtable and GitHub. These observations are drawn from publicly shown product interfaces, not exhaustive authenticated in-app audits.

## Component Rules

| Context                                   | RDS rule                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------- |
| Page sections, standard cards, dashboards | Borderless by default; use spacing and surface contrast.                          |
| Text inputs, selects, other form controls | Clear boundary: recognizable filled treatment.                                    |
| Primary buttons                           | Filled; no border.                                                                |
| Secondary buttons                         | Subtle fill by default; outline only when necessary to communicate affordance.    |
| Toolbar / tertiary buttons                | Borderless but recognizably interactive.                                          |
| Inventory and finance tables              | **1px separators** as needed for readability; avoid boxing every cell.            |
| Task boards, selectable cards             | Surface-based cards; use an attention ring when selecting, dragging, or dropping. |
| Sidebars, headers, adjacent panels | Surface change first; a single separator only when separation is unclear. |
| Popovers, dropdowns, dialogs              | Raised surface plus existing RDS elevation token;                                 |
| Keyboard focus                            | Focus halo with an additional 2px outline in increased contrast.                        |

**Focus tones** (light and dark, pending visual review). Use the plum halo (`--rds-focus-shadow`) by default. For an invalid value, use red (`--rds-focus-shadow-error`) with an explicit error message. Use green (`--rds-focus-shadow-success`) only after positive confirmation, never just because the field is nonempty or has no error. An error takes precedence over a previous confirmation. On blur, remove the halo and retain any applicable status message. These tones share the same geometry and do not change the increased-contrast outline or forced-colors treatment.

**Constraints:** Avoid nested outlines and decorative card borders. A selected or invalid state must not be communicated through border color alone. Preserve functional controls and focus indicators on mobile even when outer card borders disappear.

### Text input recipe

Text inputs use `surface.sunken` as the default fill, with no default or error border. The independent 2px focus indicator stays entirely inside the field bounds. Keep error feedback distinct through the existing error fill, explicit message and `aria-invalid`; essential helper text remains visible. In forced-colors mode, a system-color inset cue may identify the control. These choices do not imply visual or accessibility approval of every state.

## Final Minimal Token Set

These approved roles use the canonical foundation values. Component-specific identifying cues and interaction states are defined and validated during component work.

<!-- rds:generated:border:start -->
| Token | Light value / reference | Dark value / reference | Meaning |
| --- | --- | --- | --- |
| `rds.border.width.default` | `1px`<br>`ref.stroke.width.1` | `1px`<br>`ref.stroke.width.1` | Functional boundaries and separators |
| `rds.border.width.strong` | `2px`<br>`ref.stroke.width.2` | `2px`<br>`ref.stroke.width.2` | Selection and drop targets |
| `rds.color.edge.subtle` | `rgb(15 23 42 / 0.12)`<br>`ref.color.gray-cool.925-alpha-12` | `rgb(255 255 255 / 0.10)`<br>`ref.color.white-alpha-10` | Optional decorative dividers |
| `rds.color.edge.control` | `#526C7B`<br>`ref.color.gray-cool.550` | `#7A8493`<br>`ref.color.gray-cool.450` | Control boundary when needed |
| `rds.focus.ring.width` | `2px`<br>`ref.stroke.width.2` | `2px`<br>`ref.stroke.width.2` | Independent focus outline |
| `rds.color.focus.ring` | `#99507A`<br>`ref.color.plum.575` | `#A47891`<br>`ref.color.plum.450` | Increased-contrast outline only |
<!-- rds:generated:border:end -->

Boundaries required to identify a control or state must meet **WCAG 2.2 non-text contrast ≥ 3:1**. Focus indicators must remain clearly visible.

**No extra tokens:** Do not keep a large legacy `edge.*` family unless a documented component need justifies a distinct role. Do not copy research-proposed radius, surface, or shadow scales into RDS.

## Current boundary contrast

The 3:1 checks below compare solid colors against opaque surfaces. Standard focus uses a halo. The solid outline supplements it in increased contrast, and forced colors use the system highlight. These ratios do not measure halo visibility. See the [complete contrast review](output/contrast-review/Contrast-Review.md).

<!-- rds:generated:boundaryContrast:start -->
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
<!-- rds:generated:boundaryContrast:end -->

## Component validation

Test one representative **Inventory grid**, **Finance form**, **Task board**, and **Settings page**, each in light/dark mode, keyboard navigation, mobile, and RTL. Check scanning, control discoverability, focus, selected/error states, and excessive nested containers.

## References

- [Material 3 — Card variants](https://m3.material.io/components/cards/overview)
- [Microsoft Fluent 2 — Elevation](https://fluent2.microsoft.design/elevation)
- [NN/g — Recognizable clickable elements](https://www.nngroup.com/articles/clickable-elements/)
- [W3C — Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- [W3C — Focus visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
