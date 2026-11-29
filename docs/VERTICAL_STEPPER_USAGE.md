# Vertical Stepper · Phase 2

Status: candidate for review. Open `/components/vertical-stepper` in the Rahino frontend to review the display variant, checklist, and main task indicators in Persian RTL and English LTR, with light and dark themes. The order tracking example starts with two steps open. A [standalone display review](../scripts/vertical-stepper-review.html) is also available when serving `rahino-ui` with `npx vite --host 127.0.0.1`.

Use the vertical Stepper to show the order and current state of a process:

- **Order tracking:** show the tasks from confirmation to delivery. Expand packing to track item collection, packing, and labeling.
- **Document verification:** show uploads and checks. Mark a failed automatic check and a manual check that needs review.
- **Data transfer:** show a task-level percentage when the product can measure progress. List preparation, upload, and verification inside the task.

Use a visible heading with `aria-labelledby`, or supply an `aria-label` for either variant. In the default `display` variant, pass an ordered list of steps with stable IDs and one `active` step at most. A completed process can omit the active step.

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
      substeps: [
        { id: 'payment', title: 'Verify payment', status: 'completed' },
        { id: 'receipt', title: 'Email the receipt', status: 'completed' },
      ],
      defaultExpanded: true,
    },
    {
      id: 'packing',
      status: 'active',
      title: 'Preparing your order',
      description: 'We’re packing the items for this shipment.',
      progress: 65,
      substeps: [
        { id: 'collect', title: 'Collect the items', status: 'completed' },
        { id: 'pack', title: 'Pack the items', status: 'active' },
        { id: 'label', title: 'Attach the shipping label' },
      ],
      defaultExpanded: true,
    },
    {
      id: 'shipped',
      status: 'upcoming',
      title: 'Shipped',
      substeps: [
        { id: 'handoff', title: 'Hand the package to the carrier' },
        { id: 'tracking', title: 'Record the tracking number' },
      ],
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

The description is optional plain text. Set `dir` or inherit the surrounding direction; the indicators follow the inline start. Set `locale` for numeric formatting and the default Persian or English labels, or pass `statusLabels` for another translation. Each state has a visible text label. The list exposes the current step with `aria-current="step"`. With the default indicators, a numeric value exposes a progressbar to assistive technology.

## Main task indicators

Both variants accept `indicatorSize` on each step to size its default indicator (`sm`, `md`, or `lg`). To override the indicator, pass `indicator` with one of these configurations:

| Configuration | Available appearances |
| --- | --- |
| `kind: 'progress'` with `CircularProgressProps` | Percentage (`value` and `showLabel`), count (`step`, `totalSteps`, and `showLabel`), an icon (`centerIcon`), short text (`centerLabel`), or a date (`centerDate` with `size: 'lg'`). Supports the Circular Progress sizes and status colors. |
| `kind: 'status'` with `CircularProgressStatusProps` | `success`, `warning`, and `error` outcomes in all three sizes. |

Supply an accessible `label` for an explicit indicator. Include any essential outcome in visible text. The explicit configuration controls the ring appearance and value. The `status` of a display step, or its checklist completion, still controls the workflow state. The default checklist indicator shows live progress based on checked substeps.

```tsx
{
  id: 'transfer', title: 'Transfer files', status: 'active',
  indicator: { kind: 'progress', label: 'Files transferred', size: 'md',
    status: 'info', step: 2, totalSteps: 4, showLabel: true },
}
```

Keep the task summary in its visible title or description. Pass its ordered list of substeps through `substeps`, with stable IDs and short titles. Display substeps use Body Small under the task’s Label Medium. Their indicators sit at the inline start, with accessible state names in Persian or English.

| Substep status | Indicator | When to use |
| --- | --- | --- |
| `active` | Blue clock | The step is in progress. |
| `completed` | Green check | The step is complete. |
| `needs-review` | Amber exclamation mark | The step needs review. |
| `failed` | Red cross | The step failed. |
| `upcoming` or omitted | Plain circle with the `surface.sunken` fill (`ProgressState`, `unidentified`) | The step has yet to start. Include visible status text when this state is essential. |

All five substep indicators use the shared `ProgressState` component with `variant="fill"` and `size="sm"`. Main stage indicators keep their Circular Progress treatment.

## Interactive checklist

Use `variant="checklist"` when the user completes the subtasks directly, such as preparing a workspace, following an onboarding checklist, or running pre-release checks. Each `VerticalStepperChecklistStep` takes substeps with `id`, `title`, and `checked`. Update `checked` in the caller when `onSubstepCheckedChange(stepId, substepId, checked)` fires. Each substep uses the shared Checkbox, with its title as the clickable label.

Substeps in any stage can be checked or cleared at any time. Each stage calculates its own percentage from its checked substeps and completes when all of them are checked. A stage with an empty checklist is complete. The first incomplete stage is the suggested next stage (`aria-current="step"`). It shows progress even at 0%. Other incomplete stages show live progress once they have a checked item.

```tsx
const [steps, setSteps] = useState<VerticalStepperChecklistStep[]>([
  { id: 'access', title: 'Set up access', substeps: [
    { id: 'team', title: 'Add team members', checked: false },
    { id: 'permissions', title: 'Set member permissions', checked: false },
  ] },
  { id: 'launch', title: 'Launch the workspace', substeps: [
    { id: 'settings', title: 'Review workspace settings', checked: false },
  ] },
]);

<VerticalStepper variant="checklist" aria-label="Workspace setup" locale="en" steps={steps}
  onSubstepCheckedChange={(stepId, substepId, checked) => setSteps(previous => previous.map(step =>
    step.id === stepId ? { ...step, substeps: step.substeps.map(substep =>
      substep.id === substepId ? { ...substep, checked } : substep,
    ) } : step,
  ))} />
```

## Disclosure

Use `expandedContent` for an optional note after the list. It accepts text or React elements and can be used on its own. A task with neither substeps nor a note has no disclosure. Display tasks start closed by default. Checklist tasks start open so all substeps are available. Use `defaultExpanded` to set a task's initial disclosure explicitly. Manual disclosure choices persist across progress updates while the task ID is stable.

The Ghost IconButton opens or closes the details with a click, Enter, or Space. Focus stays on the trigger and `aria-expanded` reports the current state. Checklist checkboxes can be toggled with Space and retain focus when their stage completes.

Details animate between zero and their natural height using a reversible CSS grid transition. The Stepper recipe maps its duration to `motion.duration.feedback` (150ms) and its easing to `motion.easing.standard`, keeping this compact in-place disclosure aligned with immediate state feedback. No fixed maximum height or artificial timeout is used. Collapsed details are immediately `inert` and `aria-hidden`; visibility is removed after the closing transition. Content stays mounted, preserving local state. Initial open steps do not animate on mount. Both `prefers-reduced-motion` and the showcase's `data-reduce-motion="on"` remove the transition. Review keyboard interaction, rapid reversals, custom notes, RTL/LTR, and both themes before approval; implementation checks alone do not establish approval.
