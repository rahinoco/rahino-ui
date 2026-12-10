# Slider usage

| Selection | Use case |
| --- | --- |
| `standard` | Continuously adjust volume, brightness, or zoom. |
| `discrete` | Choose an allowed level or quantity. Set `step` and show marks when they help identify the choices. |
| `range` | Set both ends of a price, time, or measurement filter. Use `minDistance` when the filter needs a minimum span. |
| `centered` | Adjust a balance or offset in either direction from `referenceValue`. The midpoint is the default reference. |

Set `appearance`, `orientation`, `color`, and `size` independently. The filled neutral slider shares the rail, fill, corner radius, and three thicknesses of linear Progress. `unfilled` uses the control-boundary color for the rail and keeps the same geometry, ticks, and thumb.

```tsx
import { useState } from 'react';
import { Slider, type SliderRangeValue } from '@rahinoco/rahino-ui';

const [price, setPrice] = useState<SliderRangeValue>([50, 180]);

<Slider
  label="Price range"
  selection="range"
  locale="en"
  min={0}
  max={250}
  step={5}
  minDistance={10}
  value={price}
  onValueChange={setPrice}
  showNumberInput
  showEndpoints
  valueIndicator="auto"
  formatValue={value => new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' }).format(value)}
/>
```

- Use `defaultValue` for an uncontrolled slider or `value` with `onValueChange` for a controlled slider. Single-thumb values are numbers. Range values are ascending `[lower, upper]` pairs. Thumbs keep their identities when they meet.
- A positive `step` snaps to increments from `min`. Both endpoints are selectable even if the last interval is shorter. Discrete selection defaults to a step of `1`. Continuous modes use 1% of the span for arrow keys when `step` is omitted. Page Up and Page Down move ten increments. Home and End use the focused thumb’s allowed bounds. Horizontal Left and Right follow the reading direction and vertical values increase upward.
- `onValueChange` reports accepted values during interaction. `onValueCommit` reports the final changed value after a pointer release or cancellation, after keyboard release or blur, or when a numeric edit is confirmed with Enter or blur. NumberInput step buttons also commit their edits. Use commits for deferred work and changes for immediate updates.
- Provide a visible `label` or an accessible name with `aria-label` or `aria-labelledby`. Range thumbs announce their bounds individually. Set `thumbLabels` to customize the two bound names, and use `description` for instructions or invalid-state guidance. Endpoint icons are decorative.
- `formatValue` formats readouts, default endpoint and tick labels, and the screen-reader value. Numeric editors accept the underlying number. Their step buttons are available when the field has equally spaced steps across its allowed bounds. `ticks` accepts `true` for automatic marks or an array of `{ value, label? }`. For tightly spaced marks, use labels on a few significant values.
- `valueIndicator="auto"` displays the active thumb’s value on hover, focus, or drag. Use `"always"` to keep that readout visible. A range uses a single floating readout, while `showValue` displays both values beside the label.
