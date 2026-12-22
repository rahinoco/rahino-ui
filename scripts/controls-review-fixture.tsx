import { createRoot } from 'react-dom/client';
import {
  Accordion, AccordionItem, CircularProgress, LinearProgress, NumberInput,
  Radio, Search, Slider, Toggle, Tooltip,
} from '@rahinoco/ui';

createRoot(document.getElementById('root')!).render(
  <main>
    <Accordion>
      <AccordionItem value="a" label="First" region>Content A</AccordionItem>
      <AccordionItem value="b" label="Locked" disabled>Content B</AccordionItem>
      <AccordionItem value="c" label="Last" region>Content C</AccordionItem>
    </Accordion>
    <Radio name="plan" value="a" label="Basic" defaultChecked />
    <Radio name="plan" value="b" label="Blocked" disabled />
    <Radio name="plan" value="c" label="Pro" />
    <Toggle label="Alerts" />
    <Toggle label="Protected" readOnly defaultChecked />
    <Slider label="Volume" defaultValue={4} min={0} max={10} step={2} />
    <NumberInput id="quantity" label="Quantity" defaultValue={2} min={0} max={4}
      step={2} incrementLabel="Add" decrementLabel="Subtract" />
    <Search label="City" options={[{ value: 'teh', label: 'Tehran' }, { value: 'yzd', label: 'Yazd' }]} />
    <Tooltip content="Help text"><button type="button">Help</button></Tooltip>
    <LinearProgress label="Transfer" value={64} />
    <CircularProgress label="Steps" step={2} totalSteps={5} />
  </main>,
);
