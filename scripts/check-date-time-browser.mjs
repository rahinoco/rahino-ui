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
const output = path.join(root, 'tmp-verify/date-time');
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
      entry: path.join(root, 'scripts/date-time-review-fixture.tsx'),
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
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  page.on('pageerror', e => errors.push(String(e)));
  await page.setContent('<html lang="en" dir="ltr"><head><style>main{max-width:420px;display:grid;gap:12px}section{min-width:0}pre{white-space:pre-wrap;overflow-wrap:anywhere;min-width:0}</style></head><body><div id="root"></div></body></html>');
  await page.addStyleTag({ content: styles });
  await page.addScriptTag({ type:'module', content:script });
  const state = async () => JSON.parse(await page.locator('#state').textContent());
  const year = page.locator('#date [data-segment=year]');
  await year.waitFor();
  assert.equal((await state()).utility.digits, '123');
  assert.equal((await state()).utility.leap, 30);
  assert.equal((await state()).utility.gregLeap, 29);
  assert.equal((await state()).utility.invalid, null);
  await year.fill('2026');
  assert.equal(await page.locator('#date [data-segment=month]').evaluate(el => el === document.activeElement), true);
  await page.locator('#date [data-segment=month]').fill('02');
  await page.locator('#date [data-segment=day]').fill('30');
  await page.locator('#input input').focus();
  assert.equal((await state()).valid, false);
  assert.equal(await year.getAttribute('aria-invalid'), 'true');
  await page.locator('#date [data-segment=day]').fill('28');
  assert.equal((await state()).d, '2026-02-28');
  await year.fill('2025');
  assert.equal((await state()).valid, false);
  await year.fill('2026');
  await page.locator('#date [data-segment=month]').focus();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await year.evaluate(el => el === document.activeElement), true);
  const popup = page.locator('#date [role=dialog]');
  const field = page.locator('#date .rds-date-field');
  await year.click();
  await popup.waitFor({timeout:3000});
  const rect = await field.boundingBox();
  const box = await popup.boundingBox();
  assert(box.y >= rect.y + rect.height && rect.width < 300);
  assert.equal(await year.evaluate(el => getComputedStyle(el).textDecorationLine), 'none');
  await popup.locator('button[data-day]').filter({hasText:/^17$/}).first().click({timeout:3000});
  assert.equal((await state()).d, '2026-02-17');
  assert.equal(await popup.getAttribute('data-phase'), 'selected');
  assert(await popup.locator('[data-selected-single="true"]').first().isVisible());
  await popup.waitFor({state:'detached', timeout:3000});
  await year.press('Alt+ArrowDown');
  assert(await popup.evaluate(el => el.contains(document.activeElement)));
  await page.keyboard.press('Escape');
  await popup.waitFor({state:'detached', timeout:3000});
  await page.locator('#date [data-segment=month]').fill('01');
  await page.locator('#date [aria-haspopup="dialog"]').click();
  assert(await popup.locator('button[data-day]:disabled').count() > 0);
  await page.keyboard.press('Escape');
  await page.locator('#jalali input').first().click();
  await page.locator('#jalali [role=dialog] button[data-day][data-selected-single="true"]').waitFor({timeout:3000});
  await page.locator('#input input').click();
  assert.equal(await page.locator('[role=dialog]:not([inert])').count(), 0);
  await page.locator('[role=dialog]').first().waitFor({state:'detached', timeout:3000});
  await page.locator('#time [data-segment=hour]').fill('02');
  await page.locator('#time [data-segment=minute]').fill('30');
  await page.locator('#time [data-segment=second]').fill('15');
  await page.locator('#time [data-segment=period]').press('p');
  assert.deepEqual((await state()).t, {hour:14,minute:30,second:15});
  await page.locator('#time [data-segment=minute]').fill('33');
  await page.locator('#input input').focus();
  assert.equal(await page.locator('#time [data-segment=minute]').getAttribute('aria-invalid'), 'true');
  const wheel = page.locator('#wheel [role=listbox]');
  await wheel.focus();
  await wheel.press('ArrowDown');
  await page.waitForTimeout(300);
  assert.deepEqual((await state()).w, ['5']);
  await wheel.press('End');
  await page.waitForTimeout(300);
  assert.deepEqual((await state()).w, ['9']);
  await wheel.press('ArrowDown');
  await page.waitForTimeout(300);
  assert.deepEqual((await state()).w, ['0']);
  await wheel.evaluate(el => {el.scrollTop += el.querySelector('[role=option]').offsetHeight * 2;});
  await page.waitForTimeout(500);
  assert.deepEqual((await state()).w, ['2']);
  const center = await wheel.evaluate(el => {
    const active = document.getElementById(el.getAttribute('aria-activedescendant'));
    const a=active.getBoundingClientRect(), b=el.getBoundingClientRect();
    return Math.abs(a.top+a.height/2-b.top-b.height/2);
  });
  assert(center <= 2, 'selected option centered: ' + center);
  await page.locator('#datewheel [role=listbox]').nth(1).press('ArrowDown');
  await page.waitForTimeout(250);
  assert.equal((await state()).j, '2026-12-17'); // bounded month column at December
  assert(await page.locator('#disabled input').first().isDisabled());
  assert.equal(await page.locator('#disabled [role=listbox]').getAttribute('tabindex'), '-1');
  assert(await page.locator('#readonly input').first().getAttribute('readonly') !== null);
  await page.setViewportSize({width:320,height:900});
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('*')].filter(el=>el.getBoundingClientRect().right>innerWidth).map(el=>[el.tagName,el.className]).slice(0,10))));
  await page.locator('html').evaluate(el => el.setAttribute('data-rds-theme','dark'));
  await page.waitForTimeout(400);
  const dark = await page.locator('#date .rds-input__field').evaluate(el => getComputedStyle(el).backgroundColor);
  await page.locator('html').evaluate(el => el.setAttribute('data-rds-theme','light'));
  await page.waitForTimeout(400);
  const light = await page.locator('#date .rds-input__field').evaluate(el => getComputedStyle(el).backgroundColor);
  assert.notEqual(dark, light, 'field surface follows theme');
  await wheel.scrollIntoViewIfNeeded();
  await wheel.hover();
  await page.mouse.wheel(0, 88);
  await page.waitForTimeout(500);
  assert.notDeepEqual((await state()).w, ['2']);
  await page.locator('html').evaluate(el => el.setAttribute('data-rds-theme','dark'));
  await page.waitForTimeout(400);
  await page.screenshot({path:path.join(output,'review.png'),fullPage:true});
  const touch = await browser.newPage({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
  await touch.setContent('<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div></body></html>');
  await touch.addStyleTag({ content: styles });
  await touch.addScriptTag({ type:'module', content:script });
  const touchWheel = touch.locator('#wheel [role=listbox]');
  await touchWheel.waitFor();
  await touchWheel.scrollIntoViewIfNeeded();
  const next = touchWheel.getByRole('option', {name:'5',exact:true});
  await next.tap();
  await touch.waitForTimeout(500);
  assert.deepEqual(JSON.parse(await touch.locator('#state').textContent()).w, ['5']);
  await touch.close();
  assert.deepEqual(errors, []);
  console.log('Date/time utility, keyboard, validation, wheel scroll/snap/loop, state, responsive browser checks passed.');
} finally { await browser.close(); }


