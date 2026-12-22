# Radio

Use Radio when exactly one option can be selected from a set. Group options in a `fieldset` with a `legend`, and give each option the same `name` and a distinct `value`. Supply `defaultChecked` for an initial native selection or manage `checked` and `onChange` in the form. Use `required` when the user must choose before submitting.

| Variant | Use case |
| --- | --- |
| `simple` | A short choice in a form, such as a payment method. |
| `item` | A full-width option, such as a shipping method. |
| `item-desc` | A full-width option that needs a short description, such as a delivery window. |

Tab enters an enabled group. Arrow keys move and select within the group, and Space selects the focused option. The entire option is a hit target. `description` in `item-desc` is exposed as the input's accessible description. Keep interactive elements outside the option. Disabled radios preserve their checked state and are skipped during keyboard navigation.

## Foundation recipe

- The borderless indicator follows [the Checkbox color recipe](CHECKBOX_USAGE.md). Unchecked uses `surface.sunken` with `interaction.neutral.hover` and `interaction.neutral.pressed` feedback. Checked uses `action.brand.bg` state tokens with a white `ink.on-brand` dot. Disabled unchecked shares the Checkbox candidate fill. Disabled checked uses `action.brand.bg.disabled` with the same white dot. The light disabled pairing has approximately 1.60:1 contrast and requires design review.
- In forced colors, solid system-color fills and a contrasting checked dot distinguish the states. The keyboard focus ring is independent of the indicator.
- The `item-desc` label and description use `space.help-gap`, which maps to `space.75` (4 px) in the [spacing foundation](../src/foundations/guides.ts). The foundation identifies this value for tight label relationships. Row padding and the indicator-to-label spacing follow the selectable row recipe.

The [control fill semantic](foundation/CHECKBOX_TOKEN_PROPOSAL.md) remains proposed. The shared unchecked fill has a contrast limitation on neutral surfaces, and all Radio states require design approval before product use.
