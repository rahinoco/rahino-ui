# Sidebar usage

`Sidebar` is the desktop navigation rail for an application shell. The router owns the current page, and the application owns the saved compact preference, permission filtering, and account actions.

## Use cases

- Navigate between top-level modules such as the dashboard, finance, assets, and knowledge.
- Browse related destinations under a module such as inventory. The current destination opens its parent on arrival from a link or browser history. Users can then close the group manually.
- Recover workspace width using the compact rail. The open group remains visible across layouts. Its child links keep their position and reveal their labels when the rail expands. In compact mode, labels are available on hover and focus.
- Resize the expanded rail by dragging the edge between it and the workspace. The default width is 280px and the adjustable range is 224–400px. The rail remembers the expanded width when switching layouts during the session.
- Use the optional footer for an account-level action. For Qipper sign-out, show progress until the application completes its existing sign-out flow.
- Build navigation from the routes a user can access. Omit empty groups and entries the user cannot access. Keep authorization enforcement in the application.

## Integration

- Provide stable, unique IDs across the rail, including children. Set `currentId` from the router. Leave it unset for routes with no corresponding item.
- Provide a localized `label`, `collapseLabel`, `expandLabel`, and `resizeLabel`. The resize edge label defaults to Persian. Set `dir` when the sidebar needs a different direction from its shell.
- Use plain `href` values for navigable destinations. With a client router, use `onNavigate` to intercept ordinary internal activations and leave modified clicks, context menus, and new-tab navigation to the browser.
- Import from `@rahinoco/rahino-ui` with the full Rahino stylesheet or use `@rahinoco/rahino-ui/sidebar` with `@rahinoco/rahino-ui/sidebar.css` in a host that already loads the RDS foundation. The component-only stylesheet includes the shared Button recipe for its header and footer. Qipper keeps its canonical token sheet and theme provider.
- The Qipper review patch uses the sibling `rahino-ui` checkout to resolve the candidate. A deployment needs access to the approved package revision or an equivalent pinned artifact.

## Foundation mapping

Both layouts use `surface.canvas`, native radius 12, matching row heights and padding, and the same solid brand fill for the current section. Child links keep the same dots in both layouts. The current child uses a larger dot in `brand.fg`. Expanded groups reveal their labels and inline-end disclosure chevrons. Compact label cues use `surface.base` and `shadow.md`. Width and label transitions use foundation motion roles and respect reduced motion. Dragging the resize edge updates the width directly.

## State review

| State | Review behavior |
| --- | --- |
| Expanded and compact | Compare icon, dot, and footer placement during the width transition in RTL. Verify that open child links stay visible, labels appear on expand, and compact cues work with pointer and keyboard. |
| Group open and closed | Enter or Space toggles the group. The shared chevron and submenu animate together. Focus stays on the trigger, closed links leave the tab sequence immediately, and reduced motion removes the transition. |
| Current destination | Verify the same filled section and selected dot in both layouts. Check that the current parent opens on arrival and when expanding with no group open. |
| Hover, press, and focus | Check ordinary and current rows. Focus must remain visible when a row is current and in forced colors. |
| Footer idle and busy | The spinner replaces the existing icon, status is announced, and activation is blocked during the request. |
| Light, dark, and higher contrast | Verify icon and dot contrast, current fills, and compact label cues. Check reduced motion for the footer spinner. |
| Resize | Drag the expanded rail edge or focus it and use Left and Right. Home moves to the minimum and End to the maximum. Verify RTL direction, width limits, and restoration after compact mode. |
| Long lists and limited height | The navigation scrolls independently so the header and footer stay reachable. |

Status is **needs review**. The component and Qipper integration require owner approval of the states before production use.
