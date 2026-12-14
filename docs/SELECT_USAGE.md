# Select: use cases and review contract

Status: implemented review candidate, 2026-11-04. Human state approval is pending. Do not treat the implementation or passing checks as product approval.

## Use cases

| Variant | Use it for | Behavior |
| --- | --- | --- |
| Single | Shipping method, priority, one status | One value; no checkbox or checkmark; committing closes the menu. |
| Multiple | Status filters, allowed delivery methods | Independent choices; existing Checkbox recipe; each change commits immediately and menu stays open. |
| Searchable single/multiple | Long lists and known item names | Filter existing options in the field; arbitrary text never becomes a value. |
| Non-searchable single/multiple | Short, browsable lists | Pointer/touch, arrow navigation, Enter/Space, and prefix typeahead. |
| Filter | Search results and filter toolbars for dates, types, statuses, or owners | Width follows the text. Shows the category when empty, the first selected option when applied, and a `+N` count for additional selections. A separate clear button removes the current category's selections. |
| Filter group | Related filters in one search or toolbar surface | Ghost triggers reserve room for their option summaries. Short vertical dividers sit between neighbors on the same row. One clear button resets the group. |
| `sm` | Dense filters and toolbar controls | 32px minimum field height. |
| `md` (default) | Standard forms | 40px minimum field height. |
| `lg` | Spacious or touch-first forms | 48px minimum field height. |
| Readonly | Review an existing choice without edits | Focusable/copyable value; no menu; participates in form data. |
| Disabled | A prerequisite is missing | Preserves display, skips keyboard focus, does not submit. Explain the prerequisite in helperText. |
| Loading | A caller is fetching replacement options | Keeps the committed value; spinner replaces chevron; stale options cannot be chosen. The caller owns data fetching and error/retry UI. |
| Empty/no results | No options supplied or filtering matches none | A visible status message; no active descendant and no invented option. |
| Error/required | A selection needs correction | Visible error replaces hint; aria-invalid and linked description; focus indicator remains independent. |

Use visible radio buttons or checkboxes when the choices should remain visible. Do not use Select for commands, navigation, free text, creation, or a large data explorer. Nested groups, select-all, virtualization, and remote request management are outside this recipe.

Use the [shared field width presets](../src/foundations/canonical/Layout.md#form-field-widths) for standard selects. Check realistic option labels in supported languages beside the chevron. Use Fill when the labels need more room. The filter variant sizes itself to its content.

## Filter variant

```tsx
<Select variant="filter" label="وضعیت" multiple options={statuses}
  value={activeStatuses} onChange={setActiveStatuses} />
```

Use one filter per category. Each change applies immediately. The first selected label follows option order and the remaining count stays visible when a long label truncates. The full selection is available from the menu and the trigger description when multiple values are selected. Counts default to Persian numerals. Use `textScript="latin"` for Latin labels, punctuation, numerals and the English clear label. `clearLabel` overrides the accessible name of the X button.

The filter uses the existing non-editable listbox interaction. The trigger and the clear IconButton are siblings with independent focus indicators. In RTL, the clear button follows the trigger in RTL reading and keyboard order. Clearing closes the menu and returns focus to the trigger. It emits an empty string for a single filter or an empty array for a multiple filter, and updates local state when uncontrolled. Disabled and read-only filters retain their summaries and omit the X. While loading, the spinner replaces the chevron and an applied filter can still be cleared.

The trigger uses `surface.sunken` and the selected state uses `interaction.surface.selected` and `brand.fg`. The borderless buttons use inset focus and native rounding. When the clear button is present, the corners facing the `space.50` gap use `radius.0` and the outer corners use `radius.8`. Inside the trigger, `space.100` separates the summary and chevron, and `space.85` sets the padding at the chevron edge. A selected button uses `brand.bg.hover` for hover and press to keep the inset ring above 3:1 in the standard dark theme. Controls use the current size recipe with the shared touch minimum on coarse pointers. The menu keeps `surface.raised`, `radius.12`, and `shadow.md`. It can grow wider than a short trigger to fit its options, within the viewport gutter.

Selection colors and hover feedback use `motion.duration.feedback` and `motion.easing.standard`. Menu entry fades using `motion.duration.overlay` and `motion.easing.enter`. With reduced motion, the colors update immediately and the menu opens without a fade.

### Filter group

```tsx
<SelectFilterGroup aria-label="فیلترهای نتایج جستجو">
  <Select variant="filter" label="تاریخ" options={dates} />
  <Select variant="filter" label="وضعیت" options={statuses} multiple />
</SelectFilterGroup>
```

Give the group an accessible name via `aria-label` or `aria-labelledby` and render the filter Selects as direct children in reading order. The shared surface uses `surface.subtle` and `radius.12`. Each trigger uses `radius.8` on all corners and sizes from the category label and option summaries, including the additional-selection count. Filters wrap when space runs out. Text and icons communicate the selected, disabled, and invalid states.

The group has one clear IconButton. It clears editable selections, using each Select's existing `onChange` and updating uncontrolled values directly. Disabled and read-only values remain selected. Focus returns to a cleared filter. The button keeps its space and is disabled when there is nothing to clear. Set `clearLabel` on the group to localize its accessible name and `controlSize` to match the child controls.

Review the standalone filters under `/components/select#filters` and the group under `/components/select#grouped-filters`. Check empty, one and several selections, clearing, long labels, disabled, read-only, loading, empty menus, focus and pressed states, RTL/LTR, all theme and contrast contexts, forced colors, reduced motion and touch. Human state approval is pending.

## Animated chevrons

| Component | Use cases | Collapsed → expanded |
| --- | --- | --- |
| `VerticalAnimatedChevron` | Select fields, filter menus, accordion headers, and disclosures that expand vertically. | Down → up in either reading direction. |
| `HorizontalAnimatedChevron` | Inline disclosures and side panels that expand toward the end of the reading direction. | Right → left in LTR, left → right in RTL. Set `dir` on the containing region. |

Pass the parent control's `expanded` state to the icon and expose that state on the parent through `aria-expanded`. The icon is decorative and inherits the foreground. It uses the Lucide 24 × 24 path, canonical size and stroke tokens, and rounded caps and joins. It bends through a straight line in both directions using `motion.duration.feedback` and `motion.easing.standard`. Rapid changes reverse from the current shape. Reduced motion switches immediately to the final shape.

Select uses the vertical chevron at `icon.size.md` for fields and `icon.size.sm` for filters. Disabled and read-only controls show the collapsed chevron. Loading replaces it with the spinner. Try both standalone review candidates at `/components/select#chevrons`. State approval is pending.

## Foundation mapping

| Part/state | Existing foundation mapping |
| --- | --- |
| Default trigger | [Shared field fill](INPUT_USAGE.md#fields-inside-panels), `radius.12`, no border |
| Hover / press layers | Standard fields use the [shared field surface recipe](INPUT_USAGE.md#fields-inside-panels). Neutral option rows and filters use `interaction.neutral.hover` / `interaction.neutral.pressed` behind full-opacity content. |
| Focus/open trigger | `focus.ring.width` (2px) + `color.focus.ring`, inset and independent of fill |
| Error / disabled / readonly | `status.error.bg` / `surface.subtle` / `surface.base` |
| Menu | Opaque `surface.raised`, `shadow.md`, native `radius.12` |
| Field size | `space.500` / `space.600` / `space.700` for the 32 / 40 / 48px minimum heights, matching text input. All sizes use `radius.12` and 14px `type.input-touch` for values and placeholders. |
| Field label and supporting text | `space.85` (6px) above the field; `space.75` (4px) below the field and `space.75` (4px) inline-start padding; no error icon |
| Row | `radius.8`, a minimum of 40px or the field height if larger, foundation spacing and label typography |
| Previously selected row | No persistent row fill, ring or single-select marker; multi selection is shown only by Checkbox |
| Active row | Neutral hover layer during keyboard navigation; pointer hover follows the actual hovered row. No option focus ring. |
| Text / hint / disabled | `ink.primary` / `ink.secondary` / `ink.disabled` |
| Icons | `icon.size.md` for fields, `icon.size.sm` for filters, `icon.stroke.width` |
| Multi indicator | Actual existing Checkbox component, including its existing fills, disabled states, 4px radius and press motion |
| Forced colors | System Canvas/ButtonText/Highlight/GrayText cues with inset focus |

All colors terminate at existing `ref.color.*` tokens. No palette values, semantic names, opacity values, or manufactured colors are added. Recipe variables use the Select name; no foundation token contains it. A 280px menu cap is a layout constraint, exposed as `--rds-select-menu-max-height`; position and available height adapt to the viewport. Gap and screen gutter resolve through `space.100`.

The requested text-field-style 12px trigger is an explicit recipe choice over the general 8px control default. The matching compact menu uses the existing 12px smaller-surface radius; rows use the smaller 8px radius. No new radius token or smoothing is needed. Larger floating panels still use their existing 16px rule. Shadow lg is never used.

## Foundation review still required

- The existing sunken field fill does not establish 3:1 silhouette contrast on every host surface. This is inherited from the chosen text-field treatment; do not manufacture a replacement.
- The unchecked checkbox retains the already documented unselected-control semantic proposal in `CHECKBOX_TOKEN_PROPOSAL.md` and its contrast findings.
- Options have no focus ring. The field keeps its independent inset ring; keyboard navigation uses the existing neutral interaction layer (system Highlight fill in forced colors).
- A future semantic improvement must describe a reusable control/state role, terminate at an approved reference color and update the master collection. This component does not silently adopt a foundation proposal.

## API and edge policy

`SelectProps` discriminates `multiple`: single `value` is a string or null and `onChange` receives a string; multiple values are readonly string arrays and callbacks receive a string array. Controlled and uncontrolled modes follow React conventions. `defaultValue` initializes uncontrolled state. Native form reset restores it and closes the menu; a controlled owner resets its own value. A canceled reset is respected.

`options` accept nonempty unique string values, text labels and an optional disabled flag. Empty values are reserved for no selection; duplicate values use their first occurrence. The rendered/serialized selection is intersected with available options, so removed values are not shown or submitted. An externally supplied value may become visible again if its option returns. Already selected disabled options remain displayed and submitted; other choices do not erase them. Selection order follows options order, and repeated values cannot produce repeated options or hidden fields.

`name` and `form` use a visually hidden native select for actual FormData participation, multiple values, required validity and external form association. Invalid submission focuses the visible control without opening a hidden native popup. Caller-provided `error` owns the visible correction message. Readonly controls skip required validation and submit their committed value. Disabled controls do not submit. Native autofill, asynchronous request races and server validation remain caller concerns.

`searchable` remains true by default for existing consumers. Use false for the supplied compact browse pattern. `controlSize`, `dir`, `textScript`, `helperText`, `loadingText`, `emptyText`, `aria-label` and `aria-describedby` cover sizing, scripts, naming and support. `className` belongs to the root; legacy trigger-only classes should migrate to `controlClassName`, and neither should override foundation styling. The separate historical RahinoSelect and QippoSelect exports remain reference implementations.

## Interaction and accessibility

- Tab focuses one control. Focus alone does not open it. Click, Enter, ArrowDown, ArrowUp and (non-searchable) Space open it.
- Arrows move the active option, skip disabled options and do not commit changes. Home/End go to list edges in static mode; Ctrl+Home/End do so in searchable mode, preserving text editing keys.
- Opening with a pointer does not highlight the previously selected row. Selection remains available to assistive technology through aria-selected. Keyboard navigation has a temporary fill cue, with no ring or persistent selection fill.
- Enter commits/toggles. Space toggles in non-searchable multiple mode and stays text input in searchable mode. Typeahead handles non-searchable lists; Persian/Arabic kaf and yeh normalize during matching.
- Escape closes without modifying the last committed value. Multi-select changes are immediate and remain committed. Escape is stopped at the open select so a surrounding dialog closes only on a later Escape.
- Tab closes and continues; outside pointer and blur close without stealing focus. Menu descendants are excluded from Tab order. DOM focus stays on the field with aria-activedescendant.
- The multi row is the existing Checkbox itself with role=option and aria-selected, rather than an interactive checkbox nested in an option. Standalone Checkbox defaults remain unchanged. This follows the [W3C listbox restriction on nested interactive content](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/). Combobox behavior follows the [W3C combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/); multi selection uses the modifier-free listbox model.
- IME composition does not commit on Enter. Disabled/readonly changes close an existing menu. Loading and changing option data clear invalid active descendants.
- Native Popover API puts the menu in the top layer while retaining theme inheritance and the modal's DOM subtree. It escapes transformed/overflow-clipped parents, flips above when appropriate, clamps to screen edges and follows scroll, resize and visual viewport changes. Requires ResizeObserver and native Popover API; unsupported older browsers are outside the current compatibility contract.

## Verification and approval

Run `node scripts/check-select-browser.mjs`. Evidence is generated in `tmp-verify/select/`, including results JSON and light/dark single/multi, mobile and forced-color screenshots. The docs route `/components/select` and Storybook `Components/Select` expose the implementation for human review.

Automated evidence covers the state/theme/direction/size matrix and keyboard, pointer, touch, search, forms, reset, dynamic options, loading, composition, clipping, viewport flipping, modal Escape and standalone checkbox regression. It does not prove absence of bugs. Chrome is the tested engine; Firefox/Safari, screen readers and final human state approval remain outstanding. Builds and foundation validation are recorded separately from visual/accessibility approval.

| Review gate | Status |
| --- | --- |
| Core implementation and use cases | Complete |
| Browser regression and visual evidence | Generated by the checked-in review script |
| Foundation contrast findings | Recorded; unresolved |
| Manual screen-reader and other-engine review | Pending |
| Owner approval of every state | Pending |
| Product use / publication | Not approved by this work |

Validation recorded on 2026-11-04: library and frontend type checks/builds passed; canonical token validation passed; Select regression passed 576 cases (2 selection modes × 2 search modes × 2 sizes × 9 states × 2 themes × 2 contrast contexts × 2 directions) and interaction checks. The live documentation bundle passed actual theme/contrast switching, single/multiple behavior, sizing, RTL/LTR, real Modal Escape and 320px layout checks. Existing Checkbox regression passed 576 style cases and interactions and retained its 96 reported unchecked-fill contrast findings. Owner approval and manual assistive-technology/other-engine checks remain pending.

Owner-requested visual revision, 2026-11-04: removed all option focus rings and persistent selected-row fills. Pointer opening no longer highlights the previous selection. The field retains its inset ring; keyboard navigation uses a temporary neutral fill and multi-select keeps its Checkbox checkmarks. The 576-case browser regression now asserts no option outline/shadow/selection fill and no automatic pointer-open highlight; the updated regression and documentation-page checks passed.

Sizing revision, 2026-11-06. The Chrome regression passed 864 cases across all three field sizes and verified the minimum option height. The live docs verified all three field heights in single and multiple Select. Both repositories passed type checks and production builds, and Storybook built successfully. Human state approval remains pending.
