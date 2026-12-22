import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { DateField } from '../src/components/DateField';
import { TimeField } from '../src/components/TimeField';
import { WheelPicker, DateWheelPicker, TimeWheelPicker } from '../src/components/WheelPicker';
import Input from '../src/components/Input';
import { dateFromParts, dateParts, daysInMonth, normalizeDigits, type TimeValue } from '../src/utils/dateTime';
import '../src/styles/rds-foundations.css';
import '../src/primitives/field-surface.css';
import '../src/components/Input/Input.css';
import '../src/components/Button/Button.css';
import '../src/components/Calendar/Calendar.css';
import '../src/components/Scrollbar/scrollbar.css';
import '../src/components/DateField/date-time-field.css';

const data = Array.from({length: 10}, (_, i) => ({ value: String(i), label: String(i) }));
const date = new Date(2026, 11, 17, 12);
function Fixture() {
  const [d, setD] = useState<Date | null>(null);
  const [t, setT] = useState<TimeValue | null>(null);
  const [w, setW] = useState(['4']);
  const [j, setJ] = useState(date);
  const [valid, setValid] = useState(true);
  return <main>
    <section id="date"><DateField label="Date" value={d} onChange={setD} onValidationChange={setValid} calendar="gregorian" numerals="latn" minDate={new Date(2026, 0, 10)} maxDate={new Date(2026, 11, 31)} /></section>
    <section id="jalali"><DateField defaultValue={date} label="Jalali" /></section>
    <section id="time"><TimeField label="Time" value={t} onChange={setT} hourCycle={12} showSeconds minuteStep={5} numerals="latn" /></section>
    <section id="wheel"><WheelPicker label="Wheel" columns={[{id:'one',label:'Number',options:data}]} value={w} onChange={setW} loop /></section>
    <section id="datewheel"><DateWheelPicker label="Date wheel" calendar="gregorian" numerals="latn" value={j} onChange={setJ} minDate={new Date(2025,0,1)} maxDate={new Date(2027,11,31)} /></section>
    <section id="timewheel"><TimeWheelPicker label="Time wheel" hourCycle={12} showSeconds minuteStep={5} numerals="latn" /></section>
    <section id="disabled"><DateField label="Disabled" disabled /><WheelPicker label="Disabled wheel" disabled columns={[{id:'one',label:'Disabled number',options:data}]} /></section>
    <section id="readonly"><TimeField label="Read-only" readOnly defaultValue={{hour:12,minute:30,second:0}} numerals="latn" /></section>
    <section id="input"><Input label="Existing input" /></section>
    <pre id="state">{JSON.stringify({d:d?.toLocaleDateString('sv-SE'),t,w,j:j.toLocaleDateString('sv-SE'),valid,
      utility: { jalali: dateParts(date, 'jalali'), leap: daysInMonth(1399,12,'jalali'), invalid: dateFromParts({year:1400,month:12,day:30},'jalali'), digits:normalizeDigits('۱۲٣'), gregLeap:daysInMonth(2024,2,'gregorian') }})}</pre>
  </main>;
}
createRoot(document.getElementById('root')!).render(<Fixture />);
