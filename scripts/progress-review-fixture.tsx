import { Clock } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import { CircularProgress, CircularProgressStatus } from '../src/components/Progress';
import '../src/styles/rds-foundations.css';
import '../src/styles/fonts.css';
import '../src/components/Progress/Progress.css';

const sizes = ['sm', 'md', 'lg'] as const;
const outcomes = [
  { status: 'warning', label: 'نیاز به بررسی' },
  { status: 'error', label: 'ناموفق' },
  { status: 'success', label: 'تکمیل شد' },
] as const;

createRoot(document.querySelector('#root')!).render(
  <main>
    {(['light', 'dark'] as const).map(theme => (
      <section key={theme} className="rds-stage" data-rds-theme={theme} aria-labelledby={`${theme}-heading`}>
        <h1 id={`${theme}-heading`}>{theme === 'light' ? 'نمای روشن' : 'نمای تیره'}</h1>
        <table>
          <thead><tr><th scope="col">حالت</th>{sizes.map(size => <th key={size} scope="col" lang="en">{size}</th>)}</tr></thead>
          <tbody>
            <tr>
              <th scope="row">درصد</th>
              {sizes.map(size => (
                <td key={size}><CircularProgress size={size} label={`پیشرفت (${size})`} status="success" value={100} showLabel /></td>
              ))}
            </tr>
            <tr>
              <th scope="row">آیکون</th>
              {sizes.map(size => (
                <td key={size}><CircularProgress size={size} label={`در حال انجام (${size})`} status="info" value={50} centerIcon={Clock} /></td>
              ))}
            </tr>
            <tr>
              <th scope="row">تاریخ</th><td colSpan={2}></td>
              <td><CircularProgress size="lg" label="پیشرفت تا موعد" status="info" value={75} centerDate="۸ اسفند" /></td>
            </tr>
            {outcomes.map(({ status, label }) => (
              <tr key={status}>
                <th scope="row">{label}</th>
                {sizes.map(size => (
                  <td key={size}><CircularProgressStatus size={size} label={`${label} (${size})`} status={status} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    ))}
  </main>,
);
