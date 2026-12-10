# Toggle

Use `Toggle` for a binary setting that takes effect immediately, such as auto-save, email notifications, or background sync. The switch is a design review candidate. Approve its states before adopting it in a product.

| Use case | Component setup |
| --- | --- |
| A setting next to other controls with the same emphasis | Use the default `neutral` variant and `md` size. |
| A setting that needs visual emphasis | Use `variant="brand"`. The checked track uses Rahino's brand interaction palette. |
| A setting whose effect needs explanation | Supply a short `label` and a `description`. Both styles follow foundation typography. |
| A compact row that already names the setting | Use a standalone toggle with `aria-labelledby` pointing to the existing label or supply an `aria-label`. |
| A value that can be inspected but cannot currently change | Use `readOnly` to retain normal styling and keyboard focus, or `disabled` when the entire control is unavailable. |

```tsx
import { Toggle } from '@rahinoco/rahino-ui';
import '@rahinoco/rahino-ui/styles.css';

<Toggle label="Auto-save" defaultChecked />

<Toggle
  variant="brand"
  label="Email notifications"
  description="Receive an email when an order status changes."
  checked={emailEnabled}
  onCheckedChange={setEmailEnabled}
/>

<span id="sync-label">Background sync</span>
<Toggle size="sm" aria-labelledby="sync-label" />
```

Sizes are `sm`, `md`, `lg`, and `xl`. Use `defaultChecked` for a self-managed setting or `checked` with `onCheckedChange` when React state or an external store owns the value. Read the value from that state when persisting a preference.

Tab moves focus to the control, and Space or Enter changes the setting. The accessible name stays the same as the switch changes state. The thumb moves from inline start for off to inline end for on, including in RTL. Pressing scales the thumb to 0.98 through Rahino's subtle-motion token. With reduced motion, state changes are immediate and the thumb stays at full scale.

The frontend showcase at `/components/switch` includes interactive settings, all sizes, and off/on specimens for rest, hover, press, keyboard focus, disabled, and read-only. Its preview controls change theme, direction, and motion.

The four sizes and two emphasis levels follow Spectrum's switch options. The stable accessible name, binary state, and description association follow the WAI-ARIA pattern. [Adobe Spectrum Switch](https://spectrum.adobe.com/web/rsp/components/switch) · [WAI-ARIA Switch Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)
