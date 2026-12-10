# ActionMenu

Use an ActionMenu for commands associated with a document, table row, or contextual target. Group related commands, and use a submenu for a short set of secondary actions such as export formats. Use the existing Select for choosing a form value.

```tsx
<ActionMenu
  label="Report actions"
  items={[
    { id: 'rename', label: 'Rename', icon: <Pencil />, onSelect: renameReport },
    {
      kind: 'submenu',
      id: 'export',
      label: 'Export',
      items: [{ id: 'csv', label: 'CSV', onSelect: exportCsv }],
    },
  ]}
  renderTrigger={props => <Button {...props}>Actions</Button>}
/>
```

Spread trigger props on the focusable target. Use Button, IconButton with an accessible name, or a custom button. For a right-click region, use `triggerMode="context"` and give the target a tab stop and accessible name. Shift+F10 and the Context Menu key open it at the target. Use `triggerMode="both"` for a button that also supports right-clicking.

Use unique item IDs within each menu level, including across groups. Set `iconOnly` with an icon and a meaningful label. The tooltip defaults to that label. Set `shortcut` for the displayed hint and `keyShortcuts` for the accessible key combination if the host application actually binds it. Use one icon slot for an action. A group can have an accessible section label and a visual separator. A standalone separator also has separator semantics.

Placement and alignment are logical. Use `minWidth` and `maxWidth` with CSS lengths or existing token variables. The menu fits its content by default and caps its dimensions to the viewport. The raised surface is the default. Set `backdrop="controlled"` when contrast over the underlying surface has been validated for the foundation veil.

The menu moves focus to the first item when opened, or to the last item when opened with ArrowUp. Arrows wrap within the current menu. Home and End go to the ends, and typing an initial jumps to a matching label. Enter and Space activate an item. Hover over an enabled submenu row to open it without moving keyboard focus. Clicking or tapping the row moves focus into the submenu. Use the forward arrow to enter a submenu and the backward arrow or Escape to return. In horizontal menus, Down opens a submenu and Up returns from a horizontal submenu. Disabled rows can receive focus so users can discover them. Tab exits the menu and continues from its trigger.

Outside click, Escape, and selection dismiss by default. Override them with `dismissOnOutsideClick`, `dismissOnEscape`, or `dismissOnSelect`. An action can override the selection default. Focus returns to the trigger after root Escape or selection. Disable `restoreFocusOnSelect` when the action supplies its own focus target.

Use destructive intent for removal. Confirm irreversible or high-impact actions and provide a working Undo for routine reversible removal.
