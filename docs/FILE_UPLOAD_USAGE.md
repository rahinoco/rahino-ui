# File Upload

Use the shared File Upload for selecting, validating, and tracking files. Its presentation reads a controller created with `useFileUpload`, and the host supplies the upload transport.

| Variant | Use case |
| --- | --- |
| `button` | Add a file to an existing form or toolbar using the native picker. An icon is optional. |
| `compact` | Offer a browse action and a drop target in a narrow form row. |
| `dropzone` | Provide a full-width target and file restrictions when the host displays accepted files elsewhere. |
| `dropzone-list` | Show a queue with a row for each accepted or rejected file. |
| `single` | Collect one attachment, such as a contract. Use a single-file controller, the default. Selecting a valid file replaces the current file. An invalid replacement leaves the current file in place. |
| `image` | Collect pictures with thumbnails and an enlarged preview. Set the allowed formats on the controller. |
| `FileUploadModal` | Collect attachments in a dialog. Use manual mode to place Start Uploads in the footer. The shared Modal handles overflow, focus, and viewport constraints. |

```tsx
import { FileUpload, useFileUpload, type FileUploadHandler } from '@rahinoco/rahino-ui';

function Attachments({ sendFile }: { sendFile: FileUploadHandler }) {
  const controller = useFileUpload({
    upload: sendFile,
    accept: '.pdf,application/pdf',
    maxSize: 1024 * 1024,
    maxCount: 3,
    multiple: true,
    mode: 'manual',
  });

  return <FileUpload variant="dropzone-list" controller={controller} />;
}
```

The transport receives the native `File`, an `AbortSignal`, and an `onProgress` callback accepting percentages from 0 to 100. Resolve after upload succeeds and reject on failure. Pass the signal to the transport so cancellation stops the request. The controller discards progress and results from canceled or superseded attempts. Unmounting the controller aborts in-flight requests. In immediate mode, valid files start as soon as they are accepted. In manual mode, the queue waits for `startPending()`. Button, compact, and bare dropzone presentations can delegate that action and accepted-file status to the host.

The same validation applies to the picker and drop, including comma-separated extensions, MIME types and wildcards. `maxSize` is bytes per file and `maxCount` is the maximum number of retained valid files. Completed files occupy slots until removed. Invalid files remain visible with a reason and can be removed. Validate file contents and limits on the server as well.

Retry starts one fresh attempt. Cancel leaves the file available for retry. Removing a row affects the local queue. Undo restores the latest removed row when there is room. Closing the upload modal retains the queue and any uploads in progress while its controller stays mounted.

Use `labels` to localize controls, status messages, limits, and formatting. Direction and theme follow the surrounding RDS context. Progress fills the row from the logical start and respects reduced motion.
