import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { Calendar, type CalendarDateRange } from '../src/components/Calendar';
import '../src/styles/rds-foundations.css';
import '../src/styles/fonts.css';
import '../src/components/Button/Button.css';
import '../src/components/Select/Select.css';
import '../src/components/Calendar/Calendar.css';

const ANCHOR = new Date(2026, 11, 16, 12); // ۲۵ آذر ۱۴۰۵ / 2026-12-16
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const localYmd = (d: Date | undefined) =>
  d
    ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    : null;

function Review() {
  const [single, setSingle] = useState<Date | undefined>(ANCHOR);
  const [range, setRange] = useState<CalendarDateRange | undefined>({
    from: addDays(ANCHOR, 1),
    to: addDays(ANCHOR, 5),
  });
  const [multi, setMulti] = useState<Date[] | undefined>([ANCHOR, addDays(ANCHOR, 3)]);
  const [greg, setGreg] = useState<Date | undefined>(ANCHOR);
  const [constrained, setConstrained] = useState<Date | undefined>();
  const [leap, setLeap] = useState<Date | undefined>(new Date(2025, 2, 20, 12));
  const [monthEvents, setMonthEvents] = useState(0);

  return (
    <main>
      <h1>Calendar · review</h1>
      <div className="review-grid">
        <section id="sec-single">
          <h2>Single Jalali (Default)</h2>
          <Calendar
            id="cal-single"
            mode="single"
            selected={single}
            onSelect={setSingle}
            defaultMonth={ANCHOR}
            today={ANCHOR}
            holidays={[addDays(ANCHOR, 4)]}
            onMonthChange={() => setMonthEvents((c) => c + 1)}
          />
        </section>

        <section id="sec-range">
          <h2>Range Jalali</h2>
          <Calendar
            id="cal-range"
            mode="range"
            selected={range}
            onSelect={setRange}
            defaultMonth={ANCHOR}
            today={ANCHOR}
          />
        </section>

        <section id="sec-multi">
          <h2>Multiple Jalali</h2>
          <Calendar
            id="cal-multi"
            mode="multiple"
            selected={multi}
            onSelect={setMulti}
            defaultMonth={ANCHOR}
            today={ANCHOR}
          />
        </section>

        <section id="sec-gregorian">
          <h2>Gregorian</h2>
          <Calendar
            id="cal-gregorian"
            calendar="gregorian"
            mode="single"
            selected={greg}
            onSelect={setGreg}
            defaultMonth={ANCHOR}
            today={ANCHOR}
          />
        </section>

        <section id="sec-constrained">
          <h2>Constrained + WeekNumber</h2>
          <Calendar
            id="cal-constrained"
            mode="single"
            selected={constrained}
            onSelect={setConstrained}
            defaultMonth={ANCHOR}
            startMonth={new Date(2026, 10, 22, 12)} // Azar 1405
            endMonth={new Date(2027, 0, 20, 12)} // Dey 1405
            disabled={[{ before: ANCHOR }, { dayOfWeek: [5] }]}
            showWeekNumber
            today={ANCHOR}
          />
        </section>

        <section id="sec-leap">
          <h2>Leap Year 1403</h2>
          <Calendar
            id="cal-leap"
            mode="single"
            selected={leap}
            onSelect={setLeap}
            defaultMonth={new Date(2025, 2, 1, 12)}
            timeZone="Asia/Tehran"
          />
        </section>

        <section id="sec-dropdown">
          <h2>Dropdown Caption</h2>
          <Calendar
            id="cal-dropdown"
            mode="single"
            captionLayout="dropdown"
            defaultMonth={ANCHOR}
            today={ANCHOR}
          />
        </section>
      </div>

      <output id="state">
        {JSON.stringify({
          singleIso: localYmd(single),
          singleIsDate: single instanceof Date,
          rangeFrom: localYmd(range?.from),
          rangeTo: localYmd(range?.to),
          multiCount: multi?.length ?? 0,
          gregIso: localYmd(greg),
          constrainedIso: localYmd(constrained),
          leapIso: localYmd(leap),
          monthEvents,
        })}
      </output>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Review />);
