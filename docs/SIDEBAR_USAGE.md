# Sidebar usage

`Sidebar` is the desktop navigation rail for an application shell. The router owns the current page, and the application owns the saved compact preference, permission filtering, and account actions.

## Sidebar types

### Sidebar with hub pages

Use this pattern when a parent has a landing page with content of its own, such as an inventory hub that summarizes stock and open requests. Define the parent as a `SidebarHubParent` with the hub `href`, its `children`, and a localized `submenuLabel` such as “Inventory submenu.” The parent label is a link to the hub. Activating the current hub opens or closes its submenu in either layout. The expanded layout also has a separate submenu button. Each child links to its own destination.

### Sidebar with group labels

Use this pattern when the parent is the name of a group of related destinations, such as tasks with links to projects and daily duties. Define the parent as a `SidebarGroupParent` with `children`. Its label is a disclosure button that opens and closes the submenu. The child links are the destinations within that group.

### Behavior shared by both types

Both types use `Sidebar`, support direct links such as the dashboard, and offer expanded and compact layouts.

- Open the parent automatically when its overview or a child is the current destination. Keep open groups expanded when users move between destinations or switch sidebar layouts. Each group can still be toggled independently.
- Apply `aria-current="page"` and the primary highlight to the actual destination link. When a child is current, the parent gets an accent icon and section line. Both kinds of disclosure button expose `aria-expanded` and `aria-controls`.
- Keep one level of children in the sidebar. Use tabs or local navigation within the page when more depth is needed.

Reference patterns [W3C disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) and [W3C disclosure navigation with top-level links](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation-hybrid/).

## Use cases

- Navigate between top-level modules such as the dashboard, finance, assets, and knowledge.
- Browse related destinations under modules such as inventory and tasks. Groups open and close independently. The current destination opens its parent on arrival from a link or browser history, and other open groups stay open.
- Recover workspace width using the compact rail. Use the animated chevron centered above the logo to switch layouts. Open groups remain visible across layouts. Their child links reveal their labels when the rail expands. In compact mode, labels are available on hover and focus.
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

Both layouts use `surface.canvas` and native radius 12 for navigation rows. Current top-level links use a `space.600` radius-12 solid brand icon tile (`shadow.sm`) with `ink.on-brand` for the icon and `brand.fg` with a semibold label. A current child uses the soft brand fill, `brand.fg` for its dot, and a semibold label. Child dots use `space.100` for their size. Their centers align with the start of the parent label in expanded mode and with the center of the parent icon in compact mode. They move as part of the width transition, which respects reduced motion. A hub submenu button is shown beside the hub link in the expanded layout. Compact labels use the shared RDS tooltip surface in the top layer so they can extend past the scrolling navigation. Dragging the resize edge updates the width directly.

## State review

| State | Review behavior |
| --- | --- |
| Parent activation | Open a hub, then activate its link again to close and reopen its submenu without changing pages. Check pointer and Enter activation in both layouts. The separate disclosure is available in the expanded layout. The group label toggles its children while the current destination stays the same. |
| Layout toggle | Confirm the small button stays centered above the brand in both layouts and that focus stays on it when switching with Enter or Space. Check that the chevron changes direction with reduced motion and animates the change otherwise. Check the hover cue in compact mode and the larger touch target. |
| Expanded and compact | Verify that dots glide between the start of the parent label and the center of the parent icon. Check that open child links stay visible and labels appear on expand. Check that compact cues use the Tooltip entry and exit transitions with pointer and keyboard and appear immediately with reduced motion. |
| Group open and closed | Enter or Space toggles each group independently. The shared chevron and submenu animate together. Focus stays on the trigger, closed links leave the tab sequence immediately, and reduced motion removes the transition. |
| Current destination | Verify that only the current link has `aria-current="page"` and the destination highlight. The brand line sits at the rail’s inline-start edge and spans the active section and its open children. Check arrival on a child, navigation between siblings, and layout changes. |
| Hover, press, and focus | Compare ordinary and current top-level links and group labels in both layouts. The hover, pressed, and current fills use the same icon-tile bounds. Compact child dots use that same tile size, and expanded child links use the full rounded row. The color transitions use `motion.duration.feedback` and `motion.easing.standard` and are immediate with reduced motion. Check the independent keyboard focus ring, including in forced colors. |
| Footer idle and busy | The spinner replaces the existing icon, status is announced, and activation is blocked during the request. |
| Light, dark, and higher contrast | Verify icon and dot contrast, current fills, and compact label cues. Check reduced motion for the footer spinner. |
| Resize | Drag the expanded rail edge or focus it and use Left and Right. Home moves to the minimum and End to the maximum. Verify RTL direction, width limits, and restoration after compact mode. |
| Long lists and limited height | The navigation scrolls independently so the header and footer stay reachable. |

Status is **needs review**. The component and Qipper integration require owner approval of the states before production use.
