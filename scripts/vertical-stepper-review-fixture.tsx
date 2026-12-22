import { createRoot } from 'react-dom/client';

import { VerticalStepper, type VerticalStepperStep } from '../src/components/VerticalStepper';
import '../src/styles/rds-foundations.css';
import '../src/styles/fonts.css';
import '../src/components/Button/Button.css';
import '../src/components/AnimatedChevron/AnimatedChevron.css';
import '../src/components/Progress/Progress.css';
import '../src/components/VerticalStepper/VerticalStepper.css';

const examples = {
  fa: {
    title: 'پیگیری سفارش',
    steps: [
      { id: 'confirmed', status: 'completed', title: 'سفارش تأیید شد', defaultExpanded: true,
        expandedContent: 'پس از تأیید سفارش، رسید را برایتان ایمیل کردیم.' },
      { id: 'packing', status: 'active', title: 'آماده‌سازی کالاهای سفارش برای ارسال', progress: 65,
        description: 'کالاها را بسته‌بندی می‌کنیم.', defaultExpanded: true,
        substeps: [
          { id: 'collect', title: 'جمع‌آوری کالاها', status: 'completed' },
          { id: 'package', title: 'بسته‌بندی کالاها', status: 'active' },
          { id: 'weigh', title: 'وزن‌کشی بسته', status: 'failed' },
          { id: 'weight-review', title: 'بررسی وزن ثبت‌شده', status: 'needs-review' },
          { id: 'label', title: 'چسباندن برچسب ارسال روی بسته' },
        ] },
      { id: 'shipped', status: 'upcoming', title: 'تحویل به شرکت حمل',
        expandedContent: 'پس از تحویل بسته به شرکت حمل، کد رهگیری را در همین صفحه می‌بینید.' },
      { id: 'delivered', status: 'upcoming', title: 'تحویل به گیرنده' },
    ],
  },
  en: {
    title: 'Order tracking',
    steps: [
      { id: 'confirmed', status: 'completed', title: 'Order confirmed', defaultExpanded: true,
        expandedContent: 'We emailed your receipt when we confirmed your order.' },
      { id: 'packing', status: 'active', title: 'Preparing the items in your order for shipment', progress: 65,
        description: 'We’re packing the items for this shipment.', defaultExpanded: true,
        substeps: [
          { id: 'collect', title: 'Collect the items', status: 'completed' },
          { id: 'package', title: 'Pack the items', status: 'active' },
          { id: 'weigh', title: 'Weigh the package', status: 'failed' },
          { id: 'weight-review', title: 'Review the recorded weight', status: 'needs-review' },
          { id: 'label', title: 'Attach the shipping label to the package' },
        ] },
      { id: 'shipped', status: 'upcoming', title: 'Handed to the carrier',
        expandedContent: 'Tracking becomes available when the carrier receives the package.' },
      { id: 'delivered', status: 'upcoming', title: 'Delivered' },
    ],
  },
} satisfies Record<string, { title: string; steps: VerticalStepperStep[] }>;

createRoot(document.querySelector('#root')!).render(
  <main>
    {(['light', 'dark'] as const).flatMap(theme => (['fa', 'en'] as const).map(language => {
      const { title, steps } = examples[language];
      const id = `${theme}-${language}`;
      return (
        <section key={id} className="rds-stage" data-rds-theme={theme} data-rds-script={language === 'fa' ? 'fa' : 'latin'}
          dir={language === 'fa' ? 'rtl' : 'ltr'} lang={language} aria-labelledby={id}>
          <h2 id={id} className="rds-type-title-md">{title}</h2>
          <VerticalStepper aria-labelledby={id} locale={language === 'fa' ? 'fa-IR' : 'en'} steps={steps} />
        </section>
      );
    }))}
  </main>,
);
