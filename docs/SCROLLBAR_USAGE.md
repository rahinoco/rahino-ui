# Scrollbar usage

Import `@rahinoco/rahino-ui/styles.css` and put `rds-scroll` on the element that scrolls. Its size must be constrained by the surrounding layout. The class uses native `overflow: auto` on both axes. Set `data-scroll-axis="y"` for a vertical list or panel and `data-scroll-axis="x"` for a horizontal strip. For example, an activity panel can set its maximum height through its layout and expose a named region for keyboard scrolling.

```tsx
<section
  className="rds-scroll rds-focus activity-list"
  data-scroll-axis="y"
  aria-label="Recent activity"
  tabIndex={0}
>
  {items}
</section>
```

- Use a visible heading with `aria-labelledby` or supply an accessible name. When keyboard users otherwise have no way into the scrollport, make it focusable and use `rds-focus` for the shared focus indicator. Keep the indication clear of any clipping by surrounding elements.
- Add `data-scroll-size="sm"` to `rds-scroll` for compact option lists, nested panels or horizontal strips. Styled gutters are 12px on both axes with the same thumb feedback and minimum length. Standards-only browsers use native thin scrollbars. Omit the attribute for the default size.
- Shared component scrollports use SM. When a component already controls overflow (including responsive layouts, textareas and short dialogs), use `className="rds-scroll rds-scroll-sm"` to apply the SM visuals without changing its layout. Otherwise use `rds-scroll` with `data-scroll-size="sm"`. Keep these on the actual scrolling element, including nested and portalled lists. Avoid local scrollbar-width overrides.
- Put the class on each intended scrollport in a nested layout. Native scroll chaining lets users continue into the enclosing scrollport at an edge.
- `DataTable` applies the recipe to its own scrollport. A height-constrained table supports both directions and keeps its header and cells in the same horizontal scrollport.
- Give scroll content its usual layout padding, including at the edges where an OS overlay scrollbar may temporarily paint. Allow flexible content to shrink and wrap when it is expected to fit.

Browsers manage overflow detection, thumb position and proportional sizing, scrolling inputs, and direction. The thumb uses `edge.subtle` for pointer interactions. Where the browser exposes thumb states, hovering or pressing the thumb reduces its transparent inset to the same width. For the RDS feedback transition, pass the scrollport ref to `useScrollbarHover`. It detects mouse hover over the native thumb and updates only its visual inset. The hit area stays the same, and reduced motion switches the inset immediately. Keyboard focus uses `edge.control` for a clearer cue. With standard scrollbar colors the browser controls thumb shape and pointer feedback. Coarse pointers, forced colors and system contrast preferences use native scrollbars.

Classic vertical scrollbars reserve a stable inline gutter. Horizontal scrollbars use the browser's block-end space only when needed. A classic horizontal scrollbar can reduce the available height when it appears, and content near that height threshold can then need vertical scrolling as well. Overlay scrollbar visibility follows the platform.

Styled tracks have space at both ends so the thumb clears the panel corners at either scroll limit.

Review light and dark themes, both directions, fit and overflow, keyboard focus, pointer dragging, nested content, and growing or shrinking content in the [Scrollbar showcase](https://design.rahino.co/components/scrollbar).
