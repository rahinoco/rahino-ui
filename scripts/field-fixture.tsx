import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Input, NumberInput, Textarea, DatePicker, TimePicker, Modal, NumeralsProvider,
  TimeField, DateField, TimeWheelPicker, OtpInput, Select, Search, formatMoneyDisplay, formatPercent } from '../dist/index.js';

function Fields() {
  const [value, setValue] = useState('23');
  const [time, setTime] = useState('12:30');
  const [otp, setOtp] = useState('012345');
  const [open, show] = useState(false);
  const [edit, setEdit] = useState('');
  return <>
    <form id="values" onReset={() => setValue('23')}>
      <Input numericMode="decimal" label="Amount" id="amount" name="amount" value={value}
        onValueChange={setValue} endAdornment="ریال" />
      <NumberInput exact fieldWidth="fill" id="exact" name="exact" value={value} onValueChange={setValue} onStep={()=>{}} />
      <Input id="phone" name="phone" type="tel" numericMode="digits" defaultValue="۰۹۱۲" />
      <Input id="sku" name="sku" defaultValue="INV-012" />
      <Input id="password" type="password" defaultValue="Secret012" />
      <Textarea id="text" name="free" defaultValue="متن 0012" />
      <NumeralsProvider numerals="latn">
        <Input id="latin" readOnly numericMode="decimal" value={value} />
        <TimePicker label="Latin" value={time} disabled />
      </NumeralsProvider>
      <output id="ascii">{value}</output>
    </form>
    <TimePicker value={time} label="Time" onChange={setTime} />
    <output id="time">{time}</output>
    <DatePicker value={new Date(2026,11,23,12,30)} withTime label="Date" />
    <DateField label="Day" defaultValue={new Date(2026,11,23)} onChange={d=>setEdit(String(d?.getDate()))} />
    <TimeField label="Hour" defaultValue={{hour:12,minute:30,second:0}} onChange={v=>setEdit(String(v?.hour))} />
    <output id="edit">{edit}</output>
    <TimeWheelPicker value={{hour:12,minute:30,second:0}} />
    <OtpInput label="OTP" value={otp} onChange={setOtp} name="otp" />
    <Search id="search" label="Search" />
    <Select label="Select" searchable options={[{label:'INV-012',value:'012'}]} />
    <output id="formats">{formatMoneyDisplay(12,'rial').value} {formatPercent(12,'percent')}</output>
    <button id="open" onClick={()=>show(true)}>Open</button>
    <Modal title="آزمون" isOpen={open} onClose={()=>show(false)} footer={<button>ادامه</button>}>
      <div style={{height:460}} />
      <Input id="bottom" label="مقدار پایین" helperText="راهنما" numericMode="decimal" />
      <div style={{height:80}} />
      <Textarea id="long" rows={20} label="یادداشت" defaultValue={'خط اول\n'.repeat(16)} />
      <Input type="search" id="query" label="جست‌وجو" error="متن را بررسی کنید" />
      <div style={{height:80}} />
    </Modal>
  </>;
}
createRoot(document.querySelector('main')!).render(<Fields />);
