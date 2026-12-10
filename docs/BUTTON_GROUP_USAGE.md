# Button Group

Button Group is ready for component review. Use it for related commands on the same form, report or table. Use [Segmented Control](SEGMENTED_CONTROL_USAGE.md) for mutually exclusive views or filters. See [Button usage](BUTTON_USAGE.md) for appearance, intent and destructive actions.

## Patterns and container behavior

| Pattern | Use case and rationale | As available inline space decreases |
| --- | --- | --- |
| `actions` | Two actions with a clear priority, such as Save expense changes and Cancel or a destructive confirmation and Cancel. Pass the primary Button first and use `md` for typical forms and dialogs. | Both buttons take their natural widths while the pair fits. Once either would go on another line, the pair becomes a full-width stack with the primary action first. Long labels can wrap inside their buttons. Both actions stay visible. |
| `wrap` | A few related peer actions that should stay discoverable, such as Download CSV, Download PDF and Print report. Use the same Button size and emphasis across the set. | Whole buttons wrap in source order. Each keeps its intrinsic width up to the available space. A control on its own row stays content-sized unless its label needs more room. All actions stay visible. |
| `overflow` | Repeated report or table commands when the action row must stay on one line. Supply labeled commands from most to least important. | When all commands stop fitting, reserve room for the localized More actions Button. ActionMenu lists the trailing commands in their original order. At the smallest widths, More actions can stand alone. |

All three use `rds.space.toolbar-gap` between buttons and add no group padding. The surrounding form, card or toolbar owns its inset. Button provides its existing internal padding, corner radius and interaction states. `actions` and `wrap` preserve the caller's Button sizes. `overflow` uses small Buttons and preserves their coarse-pointer touch targets. Labels remain visible and can wrap if a single control reaches the container edge.

The first two patterns rely on intrinsic flex sizing. Overflow measures the parent-constrained row and the rendered Button widths, including More actions, so localization, font loading and text enlargement can change the fit.

## Optional container breakpoint

Pass `stackBelow={400}` to stack all buttons at full width when the group's available content width is under 400 CSS pixels. At 400 pixels and above, the selected pattern resumes its usual behavior. The option works with all three patterns and keeps the original button order, sizing and gap. For `overflow`, the stack shows all commands directly.

Omit `stackBelow` to use the base pattern's intrinsic layout at every width. The option accepts a positive finite number. The field under the base patterns on the demo page applies to those three previews.

## Composing responsive rows

Use `pattern="responsive"` with existing `Button`, `IconButton` or `ToggleButton` children. Keep items in reading order and put the primary action first. Each entry in `rows.wide`, `rows.medium` or `rows.narrow` specifies how many consecutive controls share a row. Any remaining controls form another row. Wide defaults to an intrinsic row, medium uses equal-width text buttons, and narrow defaults to one row per text button. Icon-only groups wrap naturally. Use `wide="fill"` for groups that fill their rows at every width. `align` supports logical `start`, `center` and `end` for intrinsic rows.

```tsx
<ButtonGroup
  pattern="responsive"
  label="Expense actions"
  fillBelow={400}
  stackBelow={240}
>
  <Button appearance="solid" intent="brand">Save</Button>
  <Button appearance="ghost">Cancel</Button>
</ButtonGroup>
```

`fillBelow` and `stackBelow` are independent CSS-pixel thresholds measured inside the group's container. The configured transition applies strictly below its value. Blank fields in the showcase use the measured defaults. The default stack threshold is the space required by the medium arrangement, including equal text slots, icon widths and the toolbar gap. The default fill threshold adds room for one more button and gap to the larger requirement of the wide and medium arrangements. The two-button sample starts at 400 and 240 pixels.

When a row would compress a label, the group advances to the next arrangement. Narrow rows split again when necessary, keeping a trailing icon beside its text action while the pair fits. A single text button can wrap its label at very small widths. Text controls split their row's space equally after fixed, square icons and gaps. Buttons keep their own padding, typography, size and states.

For a priority group, supply `overflow={{ label, collapse: 1 }}`. In narrow layouts, `collapse` moves that many trailing inline actions into ActionMenu while keeping at least one inline action. The square trigger counts as a control in rows where it appears. As the group grows, the displaced actions return and the trigger disappears when the menu is empty. Optional `overflow.children` Buttons are persistent menu actions and appear after displaced actions.

## Order and keyboard interaction

- The first item is at inline start, on the right in RTL and on the left in LTR. Stacks and wrapped rows follow DOM order. Use concise, localized labels and give each group an accessible name with `label`.
- [ActionMenu](ACTION_MENU_USAGE.md) opens a floating surface above clipping ancestors and aligns to the trigger in RTL and LTR. Up and Down move through its actions. Escape and command activation return focus to the trigger. When resizing hides the focused button, focus moves to More actions. When a focused menu action returns inline, focus follows it.
- Overflow commands take a stable `id`, a localized `label`, `onClick`, and optional `icon`, `disabled`, and `intent`. Use `intent: 'destructive'` for danger actions. Keep required form actions in `actions` so users can always see them.

## Research

| Design system | Finding and application |
| --- | --- |
| Divar Sonnat | Keep a clear primary action, use short labels and keep two buttons side by side when they fit. This informs the form pair and Iranian product context. [Button guidance](https://www.sonnat.design/components/button) |
| Microsoft Fluent 2 | Put the primary action at the right in RTL and above supporting actions when stacked. Keep toolbar commands on one line and expose displaced actions through a labeled control. [Button](https://fluent2.microsoft.design/components/web/react/core/button/usage/) · [Toolbar](https://fluent2.microsoft.design/components/web/react/core/toolbar/usage) |
| IBM Carbon | Group related actions by purpose and importance. A few decisions belong together, while a longer set of commands belongs in a toolbar or menu. [Button groups](https://www.carbondesignsystem.com/building-blocks/core/components/button/guidelines) |
| Adobe Spectrum | Stack related form buttons when they run out of inline space. Action groups can wrap or collapse depending on their context. Rahino keeps its established primary-first order in the stack. [ButtonGroup](https://react-spectrum.adobe.com/ButtonGroup) · [ActionGroup](https://react-spectrum.adobe.com/v3/ActionGroup.html) |
| Atlassian | Group closely related commands and use consistent appearances for peers. Keep captions short and specific. [Button Group](https://atlassian.design/components/button/button-group/usage) |
| Red Hat PatternFly | Responsive toolbar behavior can follow the width of a local container. Rahino fits commands using their rendered widths. [Responsive toolbar](https://www.patternfly.org/components/toolbar/#responsive-toolbar-behavior) |

See `/components/button-group` for all eleven combinations, their independently resizable previews, editable thresholds, and short and long Persian RTL and English LTR labels.
