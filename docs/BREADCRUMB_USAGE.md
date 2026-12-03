# Breadcrumb

First review candidate for secondary navigation. Use it above the heading when a detail page has useful destinations above it in the product hierarchy.

- Warehouse details give a direct route back to the warehouse list and its module.
- Order details give a direct route back to the order list and its module, even when opened from a notification.

Breadcrumbs describe the page hierarchy. The sidebar provides primary navigation, and a stepper represents progress through a workflow. Show a breadcrumb where it adds context beyond the sidebar. [GOV.UK Design System](https://design-system.service.gov.uk/components/breadcrumbs/)

## First recipe

- Pass parent links in root-to-leaf order and use a stable, real URL per parent. The current page is text with `aria-current="page"`. With no parents, the component renders nothing.
- The named `nav` contains an ordered list. Tab follows native link order, and decorative chevrons are hidden from assistive technology. Override `label` for localized navigation names. [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)
- The list inherits direction and the chevron mirrors in RTL. Narrow layouts wrap the trail, keeping separators together with the items they introduce. Long labels can wrap without clipping.
- The recipe uses `label.sm`, `ink.primary` for the current page, `link.fg` for parent links, and `ink.tertiary` for separators. Lucide separators use `icon.size.sm` and `icon.stroke.width`.
- Links use `size.touch.min`, `space.75`, `radius.4`, and the shared focus ring. The underline uses `border.width.default` and `space.50`, and thickens to `border.width.strong` on hover and press.

The design-system frontend showcase at `/components/breadcrumb` has live parent links and direction and appearance controls. Review is required before adopting the recipe in a product.
