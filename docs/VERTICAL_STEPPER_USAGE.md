# Vertical Stepper · Phase 2

Status: candidate for review. Open `/components/vertical-stepper` in the Rahino frontend for an interactive review in Persian RTL and English LTR, with light and dark themes. The order tracking example starts with two steps open. A [standalone review](../scripts/vertical-stepper-review.html) is also available when serving `rahino-ui` with `npx vite --host 127.0.0.1`.

Use the vertical Stepper to show the order and current state of a process:

- **Order tracking:** show the stages from confirmation to delivery. Make secondary information such as where to find the receipt available on demand.
- **Document verification:** show that review is underway even when there is no meaningful percentage to report.
- **Data transfer:** show a percentage when the product can measure the work within the current step.

Pass an ordered list of steps with stable IDs and one `active` step at most. A completed process can omit the active step. Use a visible heading with `aria-labelledby`, or supply an `aria-label` for the list.

```tsx
<VerticalStepper
  aria-label="Order tracking"
  dir="ltr"
  lang="en"
  locale="en"
  steps={[
    {
      id: 'received',
      status: 'completed',
      title: 'Order confirmed',
      expandedContent: 'We emailed your receipt when we confirmed your order.',
      defaultExpanded: true,
    },
    {
      id: 'packing',
      status: 'active',
      title: 'Preparing your order',
      description: 'We’re packing the items for this shipment.',
      progress: 65,
      expandedContent: 'Items from this order will ship in one package.',
      defaultExpanded: true,
    },
    {
      id: 'shipped',
      status: 'upcoming',
      title: 'Shipped',
      expandedContent: 'Tracking becomes available when the carrier receives the package.',
    },
    { id: 'delivered', status: 'upcoming', title: 'Delivered' },
  ]}
/>
```

| State | Indicator | When to use |
| --- | --- | --- |
| `completed` | Circular Progress success check | The stage has finished. |
| `active` | Circular Progress percentage, or a clock when progress is unknown | The stage is underway. Pass `progress` as a percentage from 0 to 100 if measured. Omit it for unknown progress; an explicit 0 shows 0%. |
| `upcoming` | Empty Circular Progress track | The stage has not started. |

The description is optional plain text. Set `dir` or inherit the surrounding direction; the indicators follow the inline start. Set `locale` for numeric formatting and the default Persian or English labels, or pass `statusLabels` for another translation. Each state has a visible text label. The list exposes the current step with `aria-current="step"` and exposes a progressbar only when a numeric value is supplied.

Keep essential information in the visible title or description. Pass optional details through `expandedContent`, which accepts text or React elements. Omit it for steps with no details. Expandable steps start closed by default. Set `defaultExpanded` on any step that should start open. Each step keeps its own expansion state across progress updates while its ID is stable.

The Ghost IconButton opens or closes the details with a click, Enter, or Space. Focus stays on the trigger and `aria-expanded` reports the current state. Use separate product controls for actions that advance the process.
