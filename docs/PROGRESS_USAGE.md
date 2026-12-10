# Progress usage

The progress components are review candidates.

| Component | Use cases |
| --- | --- |
| `LinearProgress` | File uploads, synchronization, and batch operations with a known percentage. Put a short outcome or next step in `supportingText`, which appears below the track. |
| `CircularProgress` | Standalone percentages, steps, and compact indicators for tasks such as synchronization. Use `showLabel` for the default value, `centerLabel` for short custom text, or `centerIcon={Clock}` for in-progress feedback at any size. Use `size="lg"` and `centerDate="۸ اسفند"` to show a milestone date with the day above the month. |
| `CircularProgressStatus` | Show a completed, failed, or needs-attention outcome when the result is the relevant information. Use `success` for a green check, `error` for a red cross, or `warning` for a yellow exclamation mark. Supply a label that names the outcome and task. |
| `ProgressState` | Show a compact status next to a task, upload, or operation in a list or table. Use `info` for work in progress (clock), `success` for completion (check), `warning` for work that needs review (exclamation mark), `error` for a failure (cross), and `unidentified` for an unknown or not-yet-started task (plain gray circle). |
| `ProgressStepper` | Show the stages of a sequential wizard such as checkout, signup, or initial setup. Use short stage titles that fit across the form. |

Pass a task-specific `label` for the accessible name. All three components accept `aria-describedby` for external context. Pair a meaningful status with visible text so it can be understood without distinguishing colors. The progress icons are decorative. A center date is included in the accessible description, and the progress value remains available to assistive technology.

`ProgressState` is decorative by default when adjacent text spells out the status. If the icon stands alone, give it a `label` (and optionally `aria-describedby`) to expose it as a named image. It takes `size="sm" | "md" | "lg"` and uses the same foundation icon sizes as linear progress. The default `variant="stroke"` preserves the existing outline. `variant="fill"` fills the circle with the same semantic status color and cuts the mark out of the disk, revealing the actual surface underneath. Both variants keep the same footprint.

`LinearProgress` uses `ProgressState` when `showStatusIcon` is enabled. Pass `statusIconVariant="fill"` to use the filled version. Neutral progress keeps the icon space empty so the track stays aligned as status changes.

For a task that moves from 50% in progress to 100% complete, keep the same `LinearProgress` or `CircularProgress` mounted and update `value` and `status` together. Use `showStatusIcon` on `CircularProgress` to show the clock, check, warning, or failure glyph while the arc continues to represent the actual value. Use `CircularProgressStatus` when presenting a standalone outcome. The transitions follow the foundation feedback motion and respect reduced motion.

Combine `centerDate` with `status` to show how work is tracking against a milestone. The date text uses the corresponding semantic foreground color. Keep `value` set to the actual progress.

| Date status | Use case |
| --- | --- |
| `neutral` | A milestone date is set and work has yet to start. |
| `info` | Work is progressing toward the date. |
| `warning` | Work is at risk of missing the date. |
| `error` | The date passed before work was completed. |
| `success` | The milestone was completed. |

`ProgressState status="unidentified"` uses `ink.tertiary` for the outline in the default stroke variant. The fill variant is a plain disk that follows the active theme's `surface.sunken` token. This fill has low contrast on the canvas in both themes. Pair it with visible status text when users need to identify the state. Review both variants at all three sizes in `/components/progress`, in light and dark themes. Component visual approval remains pending.

The `error` progress status tints the track and any internal text with foundation error colors. At zero, the tinted track remains visible and the value is still 0% or zero completed steps.

Percentages are constrained to 0–100. Step mode takes `step` and `totalSteps`, displays the completed count, and exposes the step range to assistive technology. Step values are truncated to integers, totals are constrained to at least 1, and non-finite progress values render as 0. Direction inherits from the surrounding layout and can be overridden with `dir`. The `locale` prop defaults to `fa-IR`.

## Wizard progress

`ProgressStepper` shows stages in reading order with a label, status, and linear track for each stage. The wizard owns navigation and validation. Set the zero-based `currentStep` to the active stage and pass `steps.length` when the wizard is complete. Earlier stages are complete and later stages are upcoming. Supply `currentProgress` only when the current stage has a measurable percentage. Set `currentStatus` to `warning` or `error` when that stage needs attention, and explain what the user needs to address in the form.

Both variants support `statusDisplay="icon-and-text"` (default), `"icon"` with an accessible name, `"text"`, and `"none"`. With `"none"`, the status stays available to assistive technology and takes up no space in the layout. Use `statusPlacement="below"` to show visible status under each bar. The default `"above"` places it between the stage title and bar.

Use `variant="solid"` for wizard stages that are tracked by state alone. Each bar uses a single color across its full width: brand for completed stages, `surface.subtle` for the current stage, and `surface.sunken` for upcoming stages. Solid status icons use brand ink for completed stages and neutral ink for current and upcoming stages. Warning and error keep their glyphs and labels. Bar colors transition with foundation feedback motion and respect reduced motion. The default `variant="progress"` supports percentages and uses semantic status colors.

The ordered list exposes the current stage with `aria-current="step"`. Direction inherits from the form and can be overridden with `dir`. The built-in status text is Persian or English based on `locale`. Override `statusLabels` for other languages. Review the stepper under `/components/progress#wizard-stepper`.

## Sizing for review

| Size | Linear thickness | Linear status icon | Ring stroke | Minimum ring diameter |
| --- | --- | --- | --- | --- |
| `sm` | `rds.space.75` (4px) | `rds.icon.size.sm` | `rds.space.75` (4px) | `rds.space.500` + `rds.space.50` (34px) |
| `md` | `rds.space.85` (6px) | `rds.icon.size.md` | `rds.space.75` (4px) | `rds.space.700` (48px) |
| `lg` | `rds.space.100` (8px) | `rds.icon.size.lg` | `rds.space.85` (6px) | `rds.space.800` (64px) |

All three components default to `md`. Circular center glyphs use a 2px stroke at the matching foundation icon size (16, 20, and 24px). Outcome outlines use the corresponding progress ring stroke (4px for `sm` and `md`, 6px for `lg`). The date uses the medium title size for the day and the small caption size for the month. The `sm` ring scales the small caption to five-sixths of its usual size (10px at the default root size) to fit the full `100%` label inside the 34px ring. Longer center labels may grow the ring beyond its minimum diameter. In a tight cell, omit the center label and place the value in adjacent text if needed.

The foundation has no dedicated indicator thickness or diameter roles or a text role below the small caption. Review whether to add reusable indicator sizing roles and a compact numeric text role before product adoption.

Use the [circular progress review fixture](../scripts/progress-review.html) to compare appearances. With the documentation Vite server running, open the fixture using its `/@fs/` absolute path on that server.
