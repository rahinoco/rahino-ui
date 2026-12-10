# Button Group

Button Group is ready for component review. Use it for related commands on the same form, report or table. Use [Segmented Control](SEGMENTED_CONTROL_USAGE.md) for mutually exclusive views or filters. See [Button usage](BUTTON_USAGE.md) for appearance, intent and destructive actions.

## Patterns and container behavior

| Pattern | Use case and rationale | As available inline space decreases |
| --- | --- | --- |
| `actions` | Two actions with a clear priority, such as Save expense changes and Cancel or a destructive confirmation and Cancel. Pass the primary Button first and use `md` for typical forms and dialogs. | Both buttons take their natural widths while the pair fits. Once either would go on another line, the pair becomes a full-width stack with the primary action first. Long labels can wrap inside their buttons. Both actions stay visible. |
| `wrap` | A few related peer actions that should stay discoverable, such as Download CSV, Download PDF and Print report. Use the same Button size and emphasis across the set. | Whole buttons wrap in source order. Each keeps its intrinsic width up to the available space. A control on its own row stays content-sized unless its label needs more room. All actions stay visible. |
| `overflow` | Repeated report or table commands when the action row must stay on one line. Supply labeled commands from most to least important. | When all commands stop fitting, reserve room for the localized More actions Button. Move the trailing commands into its inline disclosure. If space is very limited, More actions stands alone. The disclosure lists the remaining commands vertically in their original order. |

All three use `rds.space.toolbar-gap` between buttons and add no group padding. The surrounding form, card or toolbar owns its inset. Button provides its existing internal padding, corner radius and interaction states. `actions` and `wrap` preserve the caller's Button sizes. `overflow` uses small neutral Buttons and preserves their coarse-pointer touch targets. Labels remain visible and can wrap if a single control reaches the container edge.

The first two patterns rely on intrinsic flex sizing. Overflow measures the parent-constrained row and the rendered Button widths, including More actions, so localization, font loading and text enlargement can change the fit. There are no viewport breakpoints or preset width thresholds.

## Order and keyboard interaction

- The first item is at inline start, on the right in RTL and on the left in LTR. Stacks and wrapped rows follow DOM order. Use concise, localized labels and give each group an accessible name with `label`.
- The overflow trigger uses `aria-expanded` and opens an inline disclosure beneath the row. Tab and Shift+Tab move through ordinary Buttons. Escape and command activation close the disclosure and return focus to the trigger. When resizing moves the focused command, focus follows it if it is still visible, or moves to More actions. When the trigger disappears, focus moves to an available command.
- Overflow commands take a stable `id`, a localized `label`, `onClick`, and optional `disabled`. Keep required form actions in `actions` so users can always see them.

## Research

| Design system | Finding and application |
| --- | --- |
| Divar Sonnat | Keep a clear primary action, use short labels and keep two buttons side by side when they fit. This informs the form pair and Iranian product context. [Button guidance](https://www.sonnat.design/components/button) |
| Microsoft Fluent 2 | Put the primary action at the right in RTL and above supporting actions when stacked. Keep toolbar commands on one line and expose displaced actions through a labeled control. [Button](https://fluent2.microsoft.design/components/web/react/core/button/usage/) · [Toolbar](https://fluent2.microsoft.design/components/web/react/core/toolbar/usage) |
| IBM Carbon | Group related actions by purpose and importance. A few decisions belong together, while a longer set of commands belongs in a toolbar or menu. [Button groups](https://www.carbondesignsystem.com/building-blocks/core/components/button/guidelines) |
| Adobe Spectrum | Stack related form buttons when they run out of inline space. Action groups can wrap or collapse depending on their context. Rahino keeps its established primary-first order in the stack. [ButtonGroup](https://react-spectrum.adobe.com/ButtonGroup) · [ActionGroup](https://react-spectrum.adobe.com/v3/ActionGroup.html) |
| Atlassian | Group closely related commands and use consistent appearances for peers. Keep captions short and specific. [Button Group](https://atlassian.design/components/button/button-group/usage) |
| Red Hat PatternFly | Responsive toolbar behavior can follow the width of a local container. Rahino fits commands using their rendered widths. [Responsive toolbar](https://www.patternfly.org/components/toolbar/#responsive-toolbar-behavior) |

The inline disclosure uses a regular Button, `aria-expanded` and `aria-controls`. Expansion can stay within a clipped card or table header because the revealed commands participate in page layout. [WAI-ARIA Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)

See `/components/button-group` for three independently resizable previews with Persian RTL and English LTR examples.
