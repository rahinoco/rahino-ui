import type { InventoryItem } from '../../registry/types';

export const otpInputMetadata = {
  id: 'otp-input',
  name: 'OTP Input',
  category: 'primitive',
  status: 'needs-review',
  exportName: 'OtpInput',
  extractedPath: 'src/components/OtpInput/OtpInput.tsx',
  states: ['default', 'hover', 'focus', 'filled', 'error', 'disabled'],
} satisfies InventoryItem;
