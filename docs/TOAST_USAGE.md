# Toast

Use a toast for brief feedback about an action or a relevant change. Keep the toast mounted and control visibility with `open` to play both transitions. When `onDismiss` runs, set `open` to false. Return focus to the opening control if focus is inside the toast. Supply `dismissLabel` for locales other than Persian.

The toast calls `onDismiss` after five seconds by default. Set `durationMs` to customize the delay or use `0` for a message that needs manual dismissal. The background countdown and dismissal clock pause while the toast is hovered or focused, then resume with the remaining time. Reduced motion, reduced transparency, and increased contrast hide the countdown layer. Give each new notification a distinct React key when identical messages can replace one another.

| Variant | Use case |
| --- | --- |
| `neutral` (default) | Confirm an ordinary change, such as a view preference. |
| `informative` | Share a current status, such as a backup in progress. |
| `positive` | Confirm a successful operation, such as saving changes. |
| `negative` | Report a failed operation, such as a save error. Keep critical errors visible in the affected workflow. |

The toast fills its layout container. Size that container to set the toast width.

For product notifications, mount one `<ToastViewport placement="screen" toasts={toasts} />` at the app root outside transformed containers. It stacks upward from the bottom right with page gutters and a standard cap of 20rem (320px at the default root size), using the foundation fluid minimum as the compact measure. On smaller screens it shrinks to fit. If a fixed navigation bar or action strip occupies that corner, set `--rds-toast-bottom-clearance` on the app shell to the distance from the screen bottom to the top of that control, including any safe area. The viewport adds the page gutter. The default `container` placement preserves embedded previews and custom layouts.

For concurrent notifications, render one `ToastViewport` at the bottom edge of the existing toast container. Supply the active notifications in insertion order with a unique, stable `id` per notification. Remove an entry in `onDismiss` or when dismissing it programmatically. Keep the viewport mounted so removed entries can finish their exit. The viewport displays the newest three by default. Older notifications keep counting down and can move into view when a visible one closes. Hover and keyboard focus expand the stack and pause every countdown. When both leave the stack, the countdowns resume from their remaining time. Swipe a toast sideways or downward to dismiss it.

```tsx
import { ToastViewport } from '@rahinoco/rahino-ui';

<ToastViewport
  aria-label="Notifications"
  toasts={notifications.map(notification => ({
    ...notification,
    onDismiss: () => setNotifications(current => current.filter(item => item.id !== notification.id)),
  }))}
/>
```

The countdown defaults to plum for neutral, blue for informative, green for positive, and red for negative. Set `countdownTone` to `red`, `green`, `blue`, `amber`, or `plum` when you need a specific tint. The tint follows the theme and uses the same 18% alpha in both appearances. The message and status icon communicate status independently of the tint.

Set `description` when the main message needs a short explanation or next step. It appears beneath the message in the smaller caption size and shares its announcement. Every status variant supports it.

Supply one optional action when the user can do something directly related to the message. Use `action={{ href: '/list', label: 'View list' }}` for navigation. It renders a small ghost Button as a native link beneath the toast text. For an in-place action, provide `icon`, `label`, and `onPress`. The caller can dismiss or update the toast when the in-place action runs.

```tsx
import { Toast } from '@rahinoco/rahino-ui';
import { RotateCw } from 'lucide-react';

<Toast
  open={showSaveNotice}
  variant="negative"
  message="Unable to save changes"
  durationMs={0}
  action={{ icon: <RotateCw />, label: 'Retry', onPress: retrySave }}
  dismissLabel="Dismiss notification"
  onDismiss={() => {
    saveButtonRef.current?.focus();
    setShowSaveNotice(false);
  }}
/>
```

The message has a status role, with an alert role for the negative variant. When rendering a new toast on demand, verify announcements with the screen readers supported by your app. Some screen readers require the polite live region to exist before its content is set.
