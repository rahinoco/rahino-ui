import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, DataTable, DatePicker, FilterCard, FloatingPanel, FloatingPanelItem, MetricCard,
  Modal, NumberInput, SegmentedControl, Sidebar } from '../dist/index.js';
import { Bell } from 'lucide-react';

function Review() {
  const target = useRef<HTMLButtonElement>(null);
  const [dialog, show] = useState(false);
  const [child, nest] = useState(false);
  const [hits, hit] = useState(0);
  const [inner, click] = useState(0);
  const [compact, collapse] = useState(false);
  const [value, change] = useState('۳');
  const [payload, save] = useState('');
  return <>
    <button ref={target}>A</button><button onClick={() => show(true)}>B</button>
    <Modal title="Parent" isOpen={dialog} onClose={() => show(false)} returnFocusRef={target}>
      <button onClick={() => nest(true)}>Nested</button>
      <Modal title="Child" isOpen={child} onClose={() => nest(false)} returnFocusRef={target}>Child</Modal>
    </Modal>
    <Button aria-label="ویرایش کاربر">ویرایش</Button>
    <span id="explicit">Explicit</span><Button loading loadingLabel="Wait" aria-labelledby="explicit" aria-label="Other">Save</Button>
    <Button iconStart={<Bell />}>Default</Button>
    <output>{hits}:{inner}</output>
    {[undefined, 0, -1].map((tabIndex, i) => <div key={i} tabIndex={tabIndex}>
      <MetricCard label={'Card'+i} value="101" onClick={() => hit(n => n+1)} showDetails
        details={<button onClick={() => click(n => n+1)}>Inner</button>} />
    </div>)}
    <DatePicker label="Date" value={new Date(2026,11,23,12,30)} withTime />
    <DatePicker label="Latin" textScript="latin" value="2026-12-23" />
    <DatePicker label="Choose" onChange={event => save(event.display)} />
    <output id="payload">{payload}</output>
    <form id="quantity"><NumberInput name="qty" exact label="Exact" textScript="fa" value={value} onValueChange={change}
      onStep={(direction, decimal) => {
        const [whole, fraction] = decimal.split('.');
        change(String(BigInt(whole) + (direction === 'up' ? 1n : -1n)) + (fraction == null ? '' : '.' + fraction));
      }} />
    </form>
    <output id="decimal">{value}</output>
    <div style={{width:192}}>
      {['standard','checkbox'].map(variant => <FilterCard key={variant} variant={variant}
        label="A-12 انبار قطعات یدکی تجهیزات صنعتی و خدمات پس از فروش شعبه ۱"
        metrics={[{icon:Bell,label:'a'},{icon:Bell,label:'b'}]} />)}
      <SegmentedControl mode="tabs" orientation="vertical" label="Tabs"
        options={Array.from({length:7},(_,i)=>({value:String(i),label:'تنظیمات انبار قطعات یدکی '+i,disabled:i===1,panelId:'external'+i,icon:Bell}))} />
      {Array.from({length:7},(_,i)=><div id={'external'+i} key={i} />)}
    </div>
    <div style={{display:'flex',height:320,background:'var(--rds-color-surface-sunken)'}}>
      <Sidebar label="Main" items={Array.from({length:20},(_,i)=>({id:String(i),href:'#'+i,label:'row'+i,icon:<Bell/>}))}
        collapsed={compact} onCollapsedChange={collapse} collapseLabel="Collapse" expandLabel="Expand"
        surface="transparent" footerLinks={[{id:'settings',href:'#s',label:'Settings',icon:<Bell/>}]}
        currentId="settings" action={{label:'Exit',icon:<Bell/>,onClick:()=>{}}} />
    </div>
    <div id="grid" style={{width:1100}}>
      <DataTable data={[{id:1},{id:2}]} rowKey={row=>row.id} pagination={false} responsiveMode="priority"
        layout={{columnSizing:{"0":180}}} rowSelection="multiple" renderExpandedRow={()=>'details'}
        columns={Array.from({length:7},(_,i)=>({id:String(i),header:'Column'+i,minWidth:120,
          priority:i<2?'always':7-i,accessor:row=>row.id}))} />
    </div>
    {['Alerts','Account'].map(name=><FloatingPanel key={name} trigger={<Button>{name}</Button>} label={name} header={name} footer="Footer">
      <FloatingPanelItem href="#item" label="Item" unread secondaryAction={<button>Read</button>} />
    </FloatingPanel>)}
    <button>Outside</button>
  </>;
}
const root = createRoot(document.getElementById('root')!);
if (document.body.hasAttribute('data-font-test')) {
  root.render(<div style={{width:192}}>
    <FilterCard label="عنوان آزمایشی" metrics={[{icon:Bell,label:'a'},{icon:Bell,label:'b'}]} />
  </div>);
  window.addEventListener('unmount-card', () => root.unmount(), { once:true });
} else root.render(<Review />);
