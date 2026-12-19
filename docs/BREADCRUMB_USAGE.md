# Breadcrumb

First review candidate for secondary navigation. Use it above the heading when a detail page has useful destinations above it in the product hierarchy.

- Warehouse details give a direct route back to the warehouse list and its module.
- Order details give a direct route back to the order list and its module, even when opened from a notification.

Breadcrumbs describe the page hierarchy. The sidebar provides primary navigation, and a stepper represents progress through a workflow. Show a breadcrumb where it adds context beyond the sidebar. [GOV.UK Design System](https://design-system.service.gov.uk/components/breadcrumbs/)

## First recipe

- Pass ancestors in root-to-leaf order. Provide an href for each destination. Omit the href for a parent without a page to prefix the next destination or current page with its name and a colon. The current page is text with `aria-current="page"`. With no parents, the component renders nothing.
- The named `nav` contains an ordered list. Tab follows native link order, and decorative chevrons are hidden from assistive technology. Override `label` for localized navigation names. [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)
- The list inherits direction and the chevron mirrors in RTL. When the trail exceeds the available width, an ellipsis hides ancestor links while keeping the current page visible. The root stays visible when it fits alongside the ellipsis and current page. Activate the ellipsis to reveal the hidden links. The expanded trail and long labels can wrap.
- The recipe uses `label.sm`, `ink.primary` for the current page, `link.fg` for parent links, and `ink.tertiary` for separators. Lucide separators use `icon.size.sm` and `icon.stroke.width`.
- Links use `size.touch.min`, `space.75`, `radius.4`, and the shared focus ring. Breadcrumb links omit underlines in every state.

## Compact paths

Use `size="sm"` inside a picker or narrow navigation area. It uses `caption.sm`, the small separator and the foundation touch target on coarse pointers. Existing page breadcrumbs default to `md`.

Use `parents` and `current` for responsive page links. For in-place navigation, pass `segments` in display order with a stable key, label and optional onSelect callback. The last segment always represents the current location. The owner chooses which levels to collapse and can provide a title for the ellipsis. Give the navigation an accessible name with `aria-label`.

The design-system frontend showcase at `/components/breadcrumb` has live parent links and controls for size, direction, appearance, and trail length. Review is required before adopting the recipe in a product.
