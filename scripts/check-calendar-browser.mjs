import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const root = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
let playwright;
const playwrightCandidates = [
  'playwright',
  path.resolve(root, 'tmp-verify/browser-deps/node_modules/playwright'),
  path.resolve(root, '../../../rahino-ui/tmp-verify/browser-deps/node_modules/playwright'),
  path.join(
    process.env.USERPROFILE ?? '',
    '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright',
  ),
];
for (const candidate of playwrightCandidates) {
  try {
    playwright = require(candidate);
    break;
  } catch {
    // Try next candidate
  }
}
if (!playwright) {
  throw new Error('Playwright not found in node_modules or tmp-verify/browser-deps');
}
const output = path.join(root, 'tmp-verify/calendar');
fs.mkdirSync(output, { recursive: true });

const bundle = await build({
  root,
  configFile: false,
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.join(root, 'src'),
    },
  },
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    write: false,
    lib: {
      entry: path.join(root, 'scripts/calendar-review-fixture.tsx'),
      formats: ['es'],
      fileName: 'review',
    },
  },
});

const assets = (Array.isArray(bundle) ? bundle : [bundle]).flatMap((r) => r.output);
const styles = assets
  .filter((a) => a.type === 'asset' && a.fileName.endsWith('.css'))
  .map((a) => a.source)
  .join('\n');
const script = assets.find((a) => a.type === 'chunk').code;

const browser = await playwright.chromium.launch({
  headless: true,
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});

const errors = [];
const html =
  '<!doctype html><html lang="fa" dir="rtl" data-rds-theme="light"><head><style>body{margin:24px;background:var(--rds-color-surface-canvas);color:var(--rds-color-ink-primary);font-family:var(--rds-font-family-fa)}main{max-width:1180px;margin:auto}.review-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px}@media(max-width:600px){body{margin:12px}}</style></head><body><div id="root"></div></body></html>';

const state = (page) => page.locator('#state').textContent().then(JSON.parse);

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1100 } });
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.setContent(html);
  await page.addStyleTag({ content: styles });
  await page.addScriptTag({ type: 'module', content: script });
  await page.locator('#sec-single [data-slot="calendar"]').waitFor();

  // 1. Single Jalali selection & standard JS Date output
  const singleCal = page.locator('#sec-single [data-slot="calendar"]');
  assert.equal(await singleCal.getAttribute('data-calendar'), 'jalali');
  assert.equal(await singleCal.getAttribute('dir'), 'rtl');
  await singleCal.getByRole('button', { name: /۲۷ آذر ۱۴۰۵|۱۴۰۵ آذر ۲۷/ }).click();
  let s = await state(page);
  assert.equal(s.singleIso, '2026-12-18');
  assert.equal(s.singleIsDate, true);

  // 2. Month navigation (prev/next arrows) & month boundary
  await singleCal.getByRole('button', { name: 'ماه بعد' }).click();
  assert(await singleCal.getByRole('button', { name: /دی[\s\S]*انتخاب ماه/ }).isVisible());
  await singleCal.getByRole('button', { name: 'ماه قبل' }).click();
  assert(await singleCal.getByRole('button', { name: /آذر[\s\S]*انتخاب ماه/ }).isVisible());
  assert((await state(page)).monthEvents >= 2);

  // 3. Picker panel navigation: month -> years -> page -> year -> month -> days
  const monthCaption = singleCal.getByRole('button', { name: /آذر[\s\S]*انتخاب ماه/ });
  await monthCaption.press('Enter');
  assert.equal(await singleCal.locator('.rds-calendar__panel-title:focus').count(), 1);
  await page.keyboard.press('Escape');
  assert(await monthCaption.evaluate((button) => button === document.activeElement));

  await singleCal.getByRole('button', { name: /آذر[\s\S]*انتخاب ماه/ }).click();
  assert(await singleCal.getByRole('button', { name: 'فروردین' }).isVisible());
  await singleCal.getByRole('button', { name: /انتخاب سال/ }).click();
  assert(await singleCal.getByRole('button', { name: 'صفحه قبل' }).isVisible());
  await singleCal.getByRole('button', { name: '۱۴۰۳' }).click();
  // Returns to months view for 1403; pick Esfand (leap year) and select 30 Esfand 1403
  await singleCal.getByRole('button', { name: 'اسفند' }).click();
  const leapDayBtn = singleCal.getByRole('button', { name: /۳۰ اسفند ۱۴۰۳|۱۴۰۳ اسفند ۳۰/ });
  await leapDayBtn.waitFor({ state: 'visible', timeout: 3000 });
  await leapDayBtn.click();
  assert.equal((await state(page)).singleIso, '2025-03-20');

  // 4. Range selection
  const rangeCal = page.locator('#sec-range [data-slot="calendar"]');
  await rangeCal.getByRole('button', { name: /۳۰ آذر ۱۴۰۵|۱۴۰۵ آذر ۳۰/ }).click();
  await rangeCal.getByRole('button', { name: /۲ دی ۱۴۰۵|۱۴۰۵ دی ۲/ }).click();
  s = await state(page);
  assert.equal(s.rangeFrom, '2026-12-21');
  assert.equal(s.rangeTo, '2026-12-23');
  assert.equal(await rangeCal.locator('[data-range-start="true"]').count(), 1);
  assert.equal(await rangeCal.locator('[data-range-middle="true"]').count(), 1);
  assert.equal(await rangeCal.locator('[data-range-end="true"]').count(), 1);

  // 5. Multiple selection toggle
  const multiCal = page.locator('#sec-multi [data-slot="calendar"]');
  const initialCount = (await state(page)).multiCount;
  await multiCal.getByRole('button', { name: /۲۹ آذر ۱۴۰۵|۱۴۰۵ آذر ۲۹/ }).click();
  assert.equal((await state(page)).multiCount, initialCount + 1);
  await multiCal.getByRole('button', { name: /۲۹ آذر ۱۴۰۵|۱۴۰۵ آذر ۲۹/ }).click();
  assert.equal((await state(page)).multiCount, initialCount);

  // 6. Gregorian LTR & Latin digits
  const gregCal = page.locator('#sec-gregorian [data-slot="calendar"]');
  assert.equal(await gregCal.getAttribute('data-calendar'), 'gregorian');
  assert.equal(await gregCal.getAttribute('dir'), 'ltr');
  assert(await gregCal.getByRole('button', { name: /December/ }).isVisible());
  await gregCal.getByRole('button', { name: /20 دسامبر 2026|۲۰ دسامبر ۲۰۲۶|۲۰۲۶ دسامبر ۲۰/ }).click();
  assert.equal((await state(page)).gregIso, '2026-12-20');

  // 7. Constraints: disabled past/Friday cannot be selected, out-of-range nav disabled
  const constCal = page.locator('#sec-constrained [data-slot="calendar"]');
  const prevBtn = constCal.getByRole('button', { name: 'ماه قبل' });
  assert.equal(await prevBtn.getAttribute('aria-disabled'), 'true');
  const disabledPast = constCal.getByRole('button', { name: /۲۴ آذر ۱۴۰۵|۱۴۰۵ آذر ۲۴/ });
  assert(await disabledPast.isDisabled());
  const disabledFriday = constCal.getByRole('button', { name: /۲۷ آذر ۱۴۰۵|۱۴۰۵ آذر ۲۷/ });
  assert(await disabledFriday.isDisabled());
  await constCal.getByRole('button', { name: /۲۹ آذر ۱۴۰۵|۱۴۰۵ آذر ۲۹/ }).click();
  assert.equal((await state(page)).constrainedIso, '2026-12-20');

  // 8. Leap year 1403 boundary -> Esfand 30 -> Farvardin 1404
  const leapCal = page.locator('#sec-leap [data-slot="calendar"]');
  assert(await leapCal.getByRole('button', { name: /۳۰ اسفند ۱۴۰۳|۱۴۰۳ اسفند ۳۰/ }).isVisible());
  await leapCal.getByRole('button', { name: 'ماه بعد' }).click();
  assert(await leapCal.getByRole('button', { name: /فروردین[\s\S]*انتخاب ماه/ }).isVisible());

  // 9. Keyboard accessibility on Gregorian/Jalali grid
  const dayTarget = gregCal.getByRole('button', { name: /20 دسامبر 2026|۲۰ دسامبر ۲۰۲۶|۲۰۲۶ دسامبر ۲۰/ });
  await dayTarget.focus();
  await dayTarget.press('ArrowRight');
  await page.keyboard.press('Enter');
  assert.equal((await state(page)).gregIso, '2026-12-21');

  const dropdownCal = page.locator('#sec-dropdown [data-slot="calendar"]');
  const monthSelect = dropdownCal.getByRole('combobox', { name: 'ماه', exact: true });
  await monthSelect.press('Enter');
  await dropdownCal.getByRole('option', { name: 'دی', exact: true }).click();
  assert(await dropdownCal.getByRole('grid', { name: /دی ۱۴۰۵/ }).isVisible());
  const yearSelect = dropdownCal.getByRole('combobox', { name: 'سال', exact: true });
  await yearSelect.press('Enter');
  await dropdownCal.getByRole('option', { name: '۱۴۰۳', exact: true }).click();
  assert(await dropdownCal.getByRole('grid', { name: /دی ۱۴۰۳/ }).isVisible());

  // 10. Light & Dark theme computed token check + screenshots
  for (const theme of ['light', 'dark']) {
    for (const contrast of ['standard', 'more']) {
      await page.evaluate(
        (ctx) => {
          document.documentElement.dataset.rdsTheme = ctx.theme;
          document.documentElement.dataset.rdsContrast = ctx.contrast;
        },
        { theme, contrast },
      );
      const colors = await page.evaluate(() => {
        const rootEl = document.querySelector('#sec-single [data-slot="calendar"]');
        const selectedBtn = rootEl.querySelector('[data-selected-single="true"]');
        const holidayBtn = rootEl.querySelector('.rds-calendar__day--holiday:not([data-selected="true"]) .rds-calendar__day-button');
        return {
          bg: getComputedStyle(rootEl).backgroundColor,
          fg: getComputedStyle(rootEl).color,
          selectedBg: getComputedStyle(selectedBtn).backgroundColor,
          selectedFg: getComputedStyle(selectedBtn).color,
          holidayFg: holidayBtn ? getComputedStyle(holidayBtn).color : null,
        };
      });
      assert.notEqual(colors.bg, 'rgba(0, 0, 0, 0)', `${theme}/${contrast}: non-transparent surface`);
      assert.notEqual(colors.selectedBg, colors.bg, `${theme}/${contrast}: selected differs from surface`);
      assert.notEqual(colors.selectedFg, colors.selectedBg, `${theme}/${contrast}: selected fg differs from bg`);
      if (colors.holidayFg) {
        assert.notEqual(colors.holidayFg, colors.fg, `${theme}/${contrast}: holiday ink differs from default ink`);
      }
    }
    await page.evaluate(
      (t) => {
        document.documentElement.dataset.rdsTheme = t;
        document.documentElement.dataset.rdsContrast = 'standard';
      },
      theme,
    );
    await page.screenshot({ path: path.join(output, `calendar-${theme}.png`), fullPage: true });
  }

  // 11. Reduced motion & forced colors & mobile 320px overflow check
  const dayButton = singleCal.locator('.rds-calendar__day-button').first();
  assert.deepEqual(await dayButton.evaluate((day) => [day.offsetWidth, day.offsetHeight]), [32, 32]);
  await singleCal.evaluate((calendar) => { calendar.dataset.touchTarget = 'on'; });
  // The fixture's example column is narrower than seven full touch targets.
  const [touchWidth, touchHeight] = await dayButton.evaluate((day) => [day.offsetWidth, day.offsetHeight]);
  assert(touchWidth > 32 && touchWidth <= 40);
  assert.equal(touchHeight, 40);
  await singleCal.evaluate((calendar) => { delete calendar.dataset.touchTarget; });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const duration = await singleCal
    .locator('.rds-calendar__day-button')
    .first()
    .evaluate((el) => getComputedStyle(el).transitionDuration);
  assert.equal(duration, '0s', 'Reduced motion disables transitions');

  await page.emulateMedia({ forcedColors: 'active' });
  await page.screenshot({ path: path.join(output, 'calendar-forced-colors.png') });
  await page.emulateMedia({ forcedColors: 'none' });

  await page.setViewportSize({ width: 320, height: 844 });
  assert(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'No horizontal overflow at 320px viewport',
  );

  assert.deepEqual(errors, [], `Unexpected console/page errors: ${errors.join('; ')}`);
  console.log('PASS: check-calendar-browser (single/range/multiple, Jalali/Gregorian, panel nav, constraints, leap year, keyboard, light/dark, contrast, reduced-motion, forced-colors, 320px).');
} finally {
  await browser.close();
}
