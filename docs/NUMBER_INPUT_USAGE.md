# Number Input

Number Input reuses the filled [Input recipe](INPUT_USAGE.md) and renders a native number field. Its states are pending review for product use.

## Use cases

| Use | Recipe |
| --- | --- |
| Order quantity or number of guests | Use `step={1}` and set `min` and `max` to match the permitted range. |
| Weight or another measurement | Include the unit in the label and set `step` to the required precision, such as `0.1`. |
| A recorded count | Use `readOnly` to show a value that the user can focus but cannot edit. |

Use a text input for phone numbers, identifiers with leading zeros, or formatted amounts. Number Input displays Persian digits in RTL and English digits in LTR. It inherits the page direction unless you set `dir` explicitly. The native editor keeps digits in numeric order and returns the same machine-readable value in either direction.

## Behavior

- Use a visible `label` and put any essential limits or units in the label or `helperText`. Like Input, `error` replaces the supporting text and sets `aria-invalid`.
- Use `value` and `onChange` for a controlled field, or `defaultValue` for an uncontrolled field. `event.currentTarget.value` is a string. `valueAsNumber` returns `NaN` for empty or unparseable input. Check `validity` to distinguish a number from one that satisfies all constraints.
- `min`, `max`, `step`, and `required` use native constraint validation. A typed value can exceed the range until validation runs. Use `error` for an inline message from your form validation.
- `fieldWidth` uses the shared form widths. The default is `narrow` for short values. Use `standard` for longer values or `fill` to span the available width.
- `controlSize` follows Input. `sm`, `md` (the default), and `lg` have minimum field heights of 32, 40, and 48 px. On touch devices, the small field can grow to 40 px to accommodate the step buttons.
- The minus button stays on the left and the plus button stays on the right in either layout direction. Buttons and Arrow Up or Arrow Down use native stepping. Set `decrementLabel` and `incrementLabel` to localize the button names.
- Both buttons are disabled for `disabled`, `readOnly`, and `step="any"`. A disabled field is omitted from form submission. An enabled `readOnly` field is still submitted when it has a `name`.
