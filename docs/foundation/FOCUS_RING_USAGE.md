# Focus halo and contrast fallback

## Design decision

Standard focus uses the halo. Keep the solid ring out of standard recipes. Increased contrast adds a 2px outline using plum.575 in light mode and plum.450 in dark mode. Forced colors use Highlight. The solid-color contrast report does not measure the blurred halo.

The light control edge uses gray-cool.550. Keep the existing placeholder and pressed text colors. Their below-target pairs remain in the contrast reports.

## Review status

Pending visual approval in the frontend at `/focus-ring`.

- Use the default plum ring for ordinary keyboard navigation and editing.
- Pair an invalid field with a correction message. Input, Textarea, Select and OTP use the red shadow while focused.
- Set `data-focus-tone="success"` on Input or Textarea after successful validation. Include confirmation text and clear the tone when the value changes. An error takes precedence.
- For a standalone focusable element with `rds-focus`, use `data-focus-tone="error"` or `"success"` for explicit feedback.

All variants share the theme blur, spread, timing and contrast fallback. Forced colors use Highlight.

## Foundation proposal

The status foregrounds are opaque. Matching plum's transparency requires approved red and green reference tokens at 85% for light and 75% for dark. No custom alpha values are applied.
