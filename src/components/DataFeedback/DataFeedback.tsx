import Button from '../Button';
import { Loader2 } from 'lucide-react';

type FeedbackProps =
  | { loading: true; label?: string; compact?: boolean }
  | { error: true; message?: string; onRetry?: () => void; retryLabel?: string; compact?: boolean }
  | { title?: string; description?: string; compact?: boolean };

/** Internal status content for charts and data tables. */
export function DataFeedback(props: FeedbackProps) {
  const error = 'error' in props;
  return <div className="rds-data-state" data-compact={props.compact || undefined} role={error ? 'alert' : 'status'}>
    {'loading' in props ? <>
      <Loader2 className="rds-data-state__spinner" aria-hidden="true" />
      <span>{props.label ?? 'در حال بارگذاری...'}</span>
    </> : error ? <>
      <p className="rds-data-state__title">{props.message ?? 'بارگذاری داده‌ها ناموفق بود.'}</p>
      {props.onRetry && <Button onClick={props.onRetry}>{props.retryLabel ?? 'تلاش مجدد'}</Button>}
    </> : <div>
      <p className="rds-data-state__title">{props.title ?? 'نتیجه‌ای یافت نشد'}</p>
      {props.description && <p>{props.description}</p>}
    </div>}
  </div>;
}
