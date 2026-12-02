# Sidebar usage

`Sidebar` is the desktop navigation rail for an application shell. The router owns the current page, and the application owns the saved compact preference, permission filtering, and account actions.

## Sidebar navigation decision

- When a parent only groups related pages, give it `children`. Its label is a disclosure button that opens and closes the submenu.
- When a parent has meaningful content of its own, give it an `href` to its overview, `children`, and a localized `submenuLabel` such as “Products submenu.” The parent label opens the overview and the separate button controls the submenu. Each child stays a normal link. Reserve the parent destination for its own content and never redirect it to the first child.
- Open the parent automatically when its overview or a child is the current destination. Keep open groups expanded when users move between destinations or switch sidebar layouts. Each group can still be toggled independently.
- Apply `aria-current="page"` and the primary highlight to the actual destination link. When a child is current, the parent gets an accent icon and section line. Both kinds of disclosure button expose `aria-expanded` and `aria-controls`.
- Keep one level of children in the sidebar. Use tabs or local navigation within the page when more depth is needed.

Reference patterns [W3C disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) and [W3C disclosure navigation with top-level links](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation-hybrid/).

## Use cases

- Navigate between top-level modules such as the dashboard, finance, assets, and knowledge.
- Browse related destinations under modules such as inventory and tasks. Groups open and close independently. The current destination opens its parent on arrival from a link or browser history, and other open groups stay open.
- Recover workspace width using the compact rail. Open groups remain visible across layouts. Their child links reveal their labels when the rail expands. In compact mode, labels are available on hover and focus.
- Resize the expanded rail by dragging the edge between it and the workspace. The default width is 280px and the adjustable range is 224–400px. The rail remembers the expanded width when switching layouts during the session.
- Use the optional footer for an account-level action. For Qipper sign-out, show progress until the application completes its existing sign-out flow.
- Build navigation from the routes a user can access. Omit empty groups and entries the user cannot access. Keep authorization enforcement in the application.

## Integration

- Provide stable, unique IDs across the rail, including children. Set `currentId` from the router. Leave it unset for routes with no corresponding item.
- Provide a localized `label`, `collapseLabel`, `expandLabel`, and `resizeLabel`. The resize edge label defaults to Persian. Set `dir` when the sidebar needs a different direction from its shell.
- Use plain `href` values for navigable destinations. With a client router, use `onNavigate` to intercept ordinary internal activations and leave modified clicks, context menus, and new-tab navigation to the browser.
- Import from `@rahinoco/rahino-ui` with the full Rahino stylesheet or use `@rahinoco/rahino-ui/sidebar` with `@rahinoco/rahino-ui/sidebar.css` in a host that already loads the RDS foundation. The component-only stylesheet includes the shared Button recipe for the header, submenu controls, and footer. Qipper keeps its canonical token sheet and theme provider.
- The Qipper review patch uses the sibling `rahino-ui` checkout to resolve the candidate. A deployment needs access to the approved package revision or an equivalent pinned artifact.

## Foundation mapping

Both layouts use `surface.canvas` and native radius 12 for navigation rows. Current top-level links use the solid brand fill. A current child uses the soft brand fill, `brand.fg` for its dot, and a semibold label. Child dots use `space.100` for their size. Their centers align with the start of the parent label in expanded mode and with the center of the parent icon in compact mode. They move as part of the width transition, which respects reduced motion. An overview group’s submenu button sits beside the link when space allows and wraps beneath it in compact mode. Compact label cues use `surface.base` and `shadow.md`. Dragging the resize edge updates the width directly.

## State review

| State | Review behavior |
| --- | --- |
| Expanded and compact | Verify that dots glide between the start of the parent label and the center of the parent icon. Check that open child links stay visible, labels appear on expand, and compact cues work with pointer and keyboard. |
| Group open and closed | Enter or Space toggles each group independently. The shared chevron and submenu animate together. Focus stays on the trigger, closed links leave the tab sequence immediately, and reduced motion removes the transition. |
| Current destination | Verify that only the current link has `aria-current="page"` and the destination highlight. The brand line sits at the rail’s inline-start edge and spans the active section and its open children. Check arrival on a child, navigation between siblings, and layout changes. |
| Hover, press, and focus | Check ordinary and current rows. Focus must remain visible when a row is current and in forced colors. |
| Footer idle and busy | The spinner replaces the existing icon, status is announced, and activation is blocked during the request. |
| Light, dark, and higher contrast | Verify icon and dot contrast, current fills, and compact label cues. Check reduced motion for the footer spinner. |
| Resize | Drag the expanded rail edge or focus it and use Left and Right. Home moves to the minimum and End to the maximum. Verify RTL direction, width limits, and restoration after compact mode. |
| Long lists and limited height | The navigation scrolls independently so the header and footer stay reachable. |

Status is **needs review**. The component and Qipper integration require owner approval of the states before production use.
