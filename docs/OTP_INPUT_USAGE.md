# OTP Input

Use `OtpInput` for fixed-length numeric codes in phone verification, two-factor authentication, and account recovery. The default is six digits. Set `length` to match the code issued by the service.

```tsx
import { OtpInput } from '@rahinoco/rahino-ui';

<OtpInput
  label="Verification code"
  helperText="Enter or paste the six-digit code."
  name="verificationCode"
  value={code}
  onChange={setCode}
  onComplete={handleComplete}
  error={verificationError}
  required
/>
```

- Update `value` synchronously from `onChange`. The value is a string of ASCII digits, including leading zeroes. Persian, Arabic-Indic, and ASCII digits are accepted on entry.
- `onComplete` follows `onChange` when a user edit produces a different code of the configured length. Controlled updates and repeated pastes of the same full code do not fire it. Verification and any decision to submit belong to the caller.
- The visible label follows the page direction, while code boxes run left to right. One native textbox handles Tab, arrow navigation, selection, and numeric keyboards. Clicking a filled box selects its digit. On the keyboard, Backspace removes the focused digit or selected range. From the next empty box, it removes the previous digit. Pasting a full code replaces the previous code, and shorter pastes edit the current selection.
- The textbox uses `autocomplete="one-time-code"` for platform autofill. Availability depends on the browser and device.
- Typing a digit in a filled box replaces its digit and advances to the next box if one is available.
- Use `helperText` for delivery or entry instructions and `error` for an actionable failure, such as an incorrect or expired code. Use `disabled` when entry is unavailable. With `name`, the field contributes one value to native form submission.
- Empty, hover, focus, filled, error, and disabled states are available for review in the Rahino UI frontend at `/components/otp-input`. State approval is pending.
