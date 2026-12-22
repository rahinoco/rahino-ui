# Rahino Design System — Motion & Interaction

<!-- rds:canonical-guide -->
Values in marked tables are generated from the [master collection](master-tokens/Master-Token-List.md). Edit the master and run `node master-tokens/scripts/build.mjs` to update them.

**Status:** Phase one — visual motion testing in Figma completed (confirmed by the foundation owner). Qipper implementation testing remains pending.

## 1. Design Principle

Motion in Rahino must feel **natural, responsive, precise, and unobtrusive**.

Animation should provide feedback, clarify state changes, or preserve continuity not attract attention.

**Interaction always takes priority over animation.**

## 2. Motion Tokens

<!-- rds:generated:duration:start -->
| Token | Reference | Duration | Usage |
| --- | --- | --- | --- |
| `rds.motion.duration.conceal` | `ref.motion.duration.250` | 250ms | Duration for concealing a decorative emphasis layer. |
| `rds.motion.duration.dissolve` | `ref.motion.duration.150` | 150ms | Immediate state updates and navigation transitions when motion improves orientation |
| `rds.motion.duration.feedback` | `ref.motion.duration.150` | 150ms | Hover, pressed, color changes, toggles, and subtle elevation transitions |
| `rds.motion.duration.none` | `ref.motion.duration.0` | 0ms | No animated transition; the lower endpoint of the documented reduced-motion range (0–80ms) |
| `rds.motion.duration.overlay` | `ref.motion.duration.240` | 240ms | Entry timing for popovers, menus, and dialogs. |
| `rds.motion.duration.presentation` | `ref.motion.duration.480` | 480ms | Optional nonessential expressive motion, primarily in landing pages and presentation experiences. |
| `rds.motion.duration.reduced` | `ref.motion.duration.80` | 0–80ms | Upper bound for useful opacity feedback under reduced motion |
| `rds.motion.duration.reveal` | `ref.motion.duration.200` | 200ms | Duration for revealing a decorative emphasis layer. |
<!-- rds:generated:duration:end -->

Exits should generally take **75–85% of entry duration**. Adjust durations only when interaction scale or spatial distance justifies it.

## 3. Easing

<!-- rds:generated:easing:start -->
| Token | Reference | Value |
| --- | --- | --- |
| `rds.motion.easing.enter` | `ref.motion.easing.curve-02` | `cubic-bezier(0.2, 0.8, 0.2, 1)` |
| `rds.motion.easing.exit` | `ref.motion.easing.curve-03` | `cubic-bezier(0.3, 0, 0.56, 1)` |
| `rds.motion.easing.linear` | `ref.motion.easing.linear` | `linear` |
| `rds.motion.easing.standard` | `ref.motion.easing.curve-01` | `cubic-bezier(0, 0, 0.58, 1)` |
<!-- rds:generated:easing:end -->

Avoid bounce, elastic, overshoot, and exaggerated spring effects in functional interfaces.

### Movement and scale tokens

<!-- rds:generated:motionGeometry:start -->
| Token | Reference | Value |
| --- | --- | --- |
| `rds.motion.scale.pressed` | `ref.motion.scale.0-923` | 0.923 |
| `rds.motion.scale.rest` | `ref.motion.scale.1` | 1 |
| `rds.motion.scale.subtle` | `ref.motion.scale.0-98` | 0.98 |
| `rds.motion.translation.dialog-max` | `ref.motion.distance.8` | 8px |
| `rds.motion.translation.popover-max` | `ref.motion.distance.4` | 4px |
| `rds.motion.translation.popover-subtle` | `ref.motion.distance.2` | 2px |
<!-- rds:generated:motionGeometry:end -->

### Press scale

`rds.motion.scale.pressed` is the component-independent semantic for pronounced press compression, aliased to `ref.motion.scale.0-923` (0.923). Semantic names describe reusable roles and states; only recipe token names include component names. Each component must opt in through its own reviewed recipe. Defining this semantic does not apply it automatically to other controls.

### Checkbox press recipe

The checkbox recipe token `--rds-checkbox-scale-pressed` maps to `--rds-motion-scale-pressed`. The reference value and resulting motion are unchanged by this naming correction. Component visual approval remains pending.

This approximates [Spectrum's press transform](https://github.com/adobe/react-spectrum/blob/main/packages/@react-spectrum/s2/src/pressScale.ts) at Rahino's 20px checkbox size: a 24px perspective with a -2px depth displacement gives an apparent scale of 24 / 26, approximately 0.923. The checkbox uses a simple 2D scale to reproduce that visible compression. It keeps the existing 150ms feedback duration and standard easing, and returns to `motion.scale.rest` on release or cancellation. Only the box and its single mark scale; text, row surface, focus indication and hit target remain fixed.

This is an explicit exception to the general 0.98 subtle-scale guidance for the checkbox recipe only. Do not apply this value to buttons, dialogs, rows or form layouts. Disable scaling entirely under reduced motion, and never wait for animation before changing selection. Use cases are pointer/touch press feedback and Space/Enter press feedback for enabled simple, item and item-with-description checkboxes; disabled and externally changed selections do not replay the effect.

## 4. Interaction Rules

- **Immediate feedback:** Never delay interaction for animation.
- **Buttons:** Enabled Button, IconButton and ToggleButton faces use `motion.scale.subtle` (0.98) while held and return to `motion.scale.rest` on release or cancellation. Use `motion.duration.feedback` with `motion.easing.standard` for the transition. IconButton faces inside text inputs reach 0.98 immediately with `motion.duration.none` so short taps can show the feedback. Their release uses the standard feedback transition. Keep the hit target and focus ring fixed and retain the underlying rest, hover or selection colors. Reduced motion disables scaling and transitions without adding an inset border; forced colors use a static inset outline in the existing foreground color, sized with the default border-width token.
- **Checkboxes:** The specifically requested Spectrum-like press recipe maps `--rds-checkbox-scale-pressed` to `motion.scale.pressed` (0.923) for the box only. This recipe exception does not lower the generic minimum for other controls.
- **Popovers and menus:** Use opacity with a maximum 2–4px translation.
- **Dialogs:** Use opacity with up to 8px translation or scale from 0.98. Avoid combining effects unnecessarily.
- **Navigation:** Animate only when it improves orientation. Keep persistent UI stable.
- **Tables and forms:** Prioritize stability. Avoid animated numbers, staggered rows, and unnecessary layout movement.
- **Loading:** Never introduce artificial delays. Use meaningful progress indicators or stable placeholders when necessary.

## 5. Motion Behavior

- Motion must reinforce spatial relationships and interaction direction, including RTL.
- Animations must be interruptible and reversible from their current state.
- Repeated interactions must not queue animations or cause visual jumps.
- Avoid unnecessary entrance animations, cascading reveals, parallax, and decorative movement.
- Do not animate elements simply because they appear on screen.

## 6. Accessibility & Performance

- Respect `prefers-reduced-motion`: remove nonessential movement and scaling; allow up to 80ms opacity feedback when useful.
- Never communicate essential information through motion alone.
- Prefer `transform` and `opacity` for movement.
- Avoid `transition: all`, expensive layout animations, and frequent blur effects.
- Target smooth 60fps interactions on representative devices without compromising input responsiveness.
- Use shared motion tokens consistently across components.

## 7. Brand Consistency

Rahino's motion language should feel **calm, confident, fluid, and purposeful**.

Expressive animations belong primarily in landing pages and presentation experiences, not everyday product workflows.

### Data visualization motion

Use feedback for hover and selection, dissolve for short label changes, and presentation for optional expressive entrances. Keep pointer tracking responsive. On data refresh, preserve continuity from the current state. Under reduced motion, show final geometry immediately and limit useful opacity feedback to 80ms.

Charts V2 keeps its existing spring settings, polar grid sequencing and custom fades in the chart recipe. These are compatibility settings pending visual review. Keep SVG geometry, interpolation and sequencing calculations in code. Propose a new shared role only when multiple uses need the same behavior. Add a raw reference to the master collection only when the existing scale cannot express that approved role.

Review entrance, rapid updates, hover, interruption and reduced motion in RTL and LTR before approving changes.

## 8. Validation

**Phase one — completed:** Visual motion testing in Figma. This status is based on the foundation owner's confirmation; it does not establish browser behavior, device performance or production accessibility.

**Implementation testing — pending:** Verify the motion in Qipper components, particularly buttons, menus, dialogs, navigation and data tables. Include rapid repeated interactions, interrupted transitions, RTL, keyboard navigation, reduced motion and lower-powered devices before release.

**Core rule: If motion doesn't improve usability, don't animate.**
