/**
 * Inline notice / toast banner. Extracted from Qipper DutyNotice (name was domain-specific).
 */
import { useEffect, useState } from 'react';
import { Toast, type ToastVariant } from './Toast';

export interface InlineNoticeProps {
  message: string | null;
  onDismiss: () => void;
  durationMs?: number;
  variant?: ToastVariant;
}

export function InlineNotice({ message, onDismiss, durationMs = 3200, variant = 'positive' }: InlineNoticeProps) {
  const [lastMessage, setLastMessage] = useState(message);
  if (message && message !== lastMessage) setLastMessage(message);

  useEffect(() => {
    if (!message || (Number.isFinite(durationMs) && durationMs > 0)) return;
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs, onDismiss]);

  return lastMessage && (
    <div className="fixed bottom-24 start-4 end-4 z-[80] sm:bottom-8 sm:start-auto sm:end-6 sm:max-w-sm">
      <Toast message={message || lastMessage} open={Boolean(message)} variant={variant} durationMs={durationMs}
        onDismiss={onDismiss} dismissLabel="بستن" />
    </div>
  );
}
