# Pill

Pill is a review candidate for short, reversible selections. Review and approve the full state matrix before using it in product UI.

## Use cases

- Use a standalone `Pill` to toggle a filter such as “In stock”.
- Use a single-selection `PillGroup` to apply one optional filter such as a time range. Selecting the active pill again clears the filter.
- Use a multiple-selection `PillGroup` to combine independent filters such as statuses or tags.
- Use [Segmented Control](SEGMENTED_CONTROL_USAGE.md) for switching among local views with a persistent active option.

## Selection and icons

Pill accepts a visible text label as its child. Pass `selected` and `onSelectedChange` for controlled selection, or `defaultSelected` for an uncontrolled initial selection. A disabled pill keeps its current selection and does not activate.

Pass one Lucide icon with `icon`. Its logical position is `start` by default. Use `iconPosition="end"` for the opposite side and `iconVisibility="selected"` to show it only while selected. Decorative icons are hidden from assistive technology.

Use `size="sm"` for a 32 px Pill in compact filter rows. `size="md"` is the 40 px default. Set the size on a `PillGroup` to apply it to every option. On touch devices, the small Pill has a 32 px face and a target of at least 40 px.

```tsx
import { Check } from 'lucide-react';
import { Pill, PillGroup } from '@rahinoco/rahino-ui';

<Pill icon={Check} iconVisibility="selected">In stock</Pill>

<PillGroup
  label="Status"
  selectionMode="multiple"
  defaultValue={['open']}
  options={[
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Closed' },
  ]}
/>
```

Give each group a visible `label` or an accessible `aria-label`. Use unique option values. In single mode, use a string or `null` for no selection. In multiple mode, use an array of option values, or an empty array for no selection. Supply `value` and `onChange` when application state owns the selection. Use `defaultValue` when the group owns it.

Every enabled pill is a native button and announces its selection through `aria-pressed`. Tab follows the visual reading order in both directions. Space and Enter activate the focused pill. Hover feedback transitions background and foreground color with `motion.duration.feedback` and `motion.easing.standard`, matching Button. The press effect scales the face while keeping the hit area and focus ring fixed. Reduced-motion and forced-colors settings disable hover transitions and use the Button family's static press cue.

## Recipe

Pill faces use fill without a border. The selected fill and semibold label identify selection even when a pill has no icon. The focus outline is independent of the face.

| Reference | RDS semantic role | Pill recipe use |
| --- | --- | --- |
| `gray-warm.140` / `gray.975` | `surface.sunken` | Unselected resting fill, distinguishable on the subtle canvas |
| `gray-warm.875-alpha.4` / `gray.50-alpha.8` | `interaction.neutral.hover` | Unselected hover fill |
| `plum.50` / `plum.875` | `interaction.surface.selected` via `--rds-color-interaction-selected-bg` | Selected fill |
| `ref.font.weight.600` | `rds.font.weight.semibold` | Selected label weight |
| `ref.space.32` | `rds.space.500` | Small face |
| `ref.space.40` | `rds.space.600` | Default 40 px face |
| `ref.size.40` | `rds.size.touch.min` | Minimum 40 px touch target on coarse pointers |
| `ref.stroke.width.2` | `rds.focus.ring.width` | Keyboard focus outline width |
| `ref.motion.scale.0-98` | `rds.motion.scale.subtle` | Shared Button press scale |

The [radius foundation](../src/foundations/canonical/Radius.md) defines Full as a geometry rule for pills.

PillLabel uses the same selected and hover fills as Pill and defaults to `size="sm"` (32 px). The pill face provides hover feedback across the label and action. Buttons inside PillLabel keep their resting colors and still respond to presses and keyboard focus. Use it at `size="sm"` for a draggable column label with an independent `size="sm"` ghost brand IconButton that hides the column (moving it to an unselected `size="sm"` Pill with a plus icon).

## Frontend preview

Run `npm run dev` in `rahino-ui-frontend` and open [Pill in the component catalog](http://127.0.0.1:5173/components/pill).

The preview includes RTL and LTR examples, light/dark and size switches, both icon positions, selected-only icons, disabled and selected-disabled states, and both selection modes. Use the pointer and keyboard to inspect hover, press and focus.
