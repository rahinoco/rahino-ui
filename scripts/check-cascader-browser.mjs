import { createRequire } from 'node:module';
import path from 'node:path';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';
await mkdir('tmp-verify', { recursive: true });
const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require(
    path.join(
      process.env.USERPROFILE,
      '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright',
    ),
  );
}
const browser = await playwright.chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const server = process.env.RDS_URL
  ? null
  : await preview({
      configFile: false,
      root: fileURLToPath(new URL('../../rahino-ui-frontend/', import.meta.url)),
      preview: { host: '127.0.0.1', port: 4197 },
    });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 840 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message.slice(0, 320));
  });
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) console.log(m.text().slice(0, 240));
  });
  const baseURL = process.env.RDS_URL || server.resolvedUrls.local[0];
  await page.goto(new URL('/components/cascader', baseURL).href, {
    timeout: 60000,
  });
  const example = (i) => page.locator('[data-example="' + i + '"]');
  const slot = (name) => '[data-slot="cascader-' + name + '"]';
  await example(22).waitFor({ timeout: 20000 });
  assert.equal(await page.locator('[data-example]').count(), 23);
  assert.ok(await page.locator('a[href="/components/cascader"]').count());
  for (const i of [22, ...Array.from({ length: 21 }, (_, i) => i + 1), 23]) {
    const el = example(i),
      trigger = el.locator(slot('trigger')),
      input = el.locator(slot('input')),
      rows = el.locator(slot('item'));
    try {
      if (i !== 7) await el.locator(slot(i === 23 ? 'chips' : 'trigger')).click();
      await input.waitFor();
      await rows.first().waitFor();
      console.log('Checking example', i);
      if (i === 22) {
        await page.screenshot({ path: 'tmp-verify/cascader.png' });
        for (let j = 0; j < 4; j++) await rows.first().click();
        const trail = el.locator('.rds-breadcrumb[data-size=sm]');
        await trail.locator('[aria-current=page]').waitFor();
        assert.equal(await trail.locator(slot('breadcrumb-ellipsis')).count(), 1);
        assert.equal(await trail.locator('button').count(), 2);
        assert.equal(
          await el.locator(slot('list-shell')).evaluate((n) => getComputedStyle(n).animationName),
          'none',
        );
        await page.screenshot({ path: 'tmp-verify/cascader-breadcrumb.png' });
        await rows.first().click();
        await input.waitFor({ state: 'hidden' });
        assert.match(await trigger.innerText(), /جایگاه/);
        continue;
      }
      const clickFirst = () => rows.first().click();
      const key = (k) => page.keyboard.press(k);
      const expectRows = async (n) => {
        await rows.nth(n - 1).waitFor();
        assert.equal(await rows.count(), n);
      };
      const check = async (name) => page.screenshot({ path: 'tmp-verify/cascader-' + name + '.png' });
      if (i !== 7) assert.ok(await input.evaluate((n) => document.activeElement === n), 'input focus ' + i);
      switch (i) {
        case 1:
          await key('ArrowDown');
          await key('ArrowLeft');
          await el.locator(slot('back')).waitFor();
          await clickFirst();
          await el
            .locator('button' + slot('breadcrumb-item'))
            .first()
            .click();
          await el.locator(slot('back')).click();
          await expectRows(2);
          break;
        case 2:
          await clickFirst();
          for (let j = 0; j < 4; j++) await rows.nth(j).click();
          await el.locator(slot('back')).click();
          await rows.nth(1).click();
          await clickFirst();
          await rows.nth(1).click();
          assert.equal(await el.locator(slot('panel') + ' [aria-selected=true]').count(), 1);
          await el.locator(slot('action')).click();
          break;
        case 3:
          await input.fill('فاکتور');
          await expectRows(4);
          assert.equal(await el.locator(slot('item-path')).count(), 4);
          await input.fill('no-such-file');
          await el.locator(slot('empty')).waitFor();
          await input.fill('');
          break;
        case 4:
          await key('Tab');
          await key('Tab');
          await key('ArrowLeft');
          await el.locator('[role=menu]').waitFor();
          await key('End');
          await key('g');
          assert.match(await page.evaluate(() => document.activeElement.textContent), /Google Drive/);
          await key('Escape');
          await el.locator('[role=menu]').waitFor({ state: 'hidden' });
          await input.waitFor();
          break;
        case 5:
          await clickFirst();
          await el.locator('.rds-avatar').first().waitFor();
          await clickFirst();
          await trigger.locator('.rds-avatar').waitFor();
          break;
        case 6:
          assert.ok(await trigger.locator(slot('value-ellipsis')).count());
          await key('Escape');
          await el.locator('.cd-options .rds-select__control').nth(2).click();
          await el.getByRole('option', { name: 'full', exact: true }).click();
          assert.equal(await trigger.locator(slot('value-ellipsis')).count(), 0);
          assert.match(await trigger.innerText(), /مالی/);
          break;
        case 7:
          await clickFirst();
          await clickFirst();
          await input.waitFor();
          break;
        case 8:
          await clickFirst();
          await expectRows(2);
          break;
        case 9:
          await clickFirst();
          await input.fill('زبان');
          assert.match(await el.locator('code').innerText(), /زبان/);
          await input.fill('');
          break;
        case 10:
          await key('ArrowDown');
          await key('ArrowRight');
          await el.locator('[aria-label=Zurück]').waitFor();
          break;
        case 11:
          await clickFirst();
          assert.equal(await rows.last().getAttribute('aria-disabled'), 'true');
          break;
        case 12:
          await clickFirst();
          await clickFirst();
          await el.locator('[type=submit]').click();
          assert.equal(await el.locator('output').innerText(), 'a-0');
          break;
        case 13:
          await clickFirst();
          await el
            .locator('[role=listbox] ' + slot('item'))
            .first()
            .click();
          await el.locator(slot('column')).nth(2).waitFor();
          await check('columns');
          assert.equal(await el.locator(slot('panel') + ' [role=listbox]').count(), 1);
          assert.ok(
            await el
              .locator('[data-slot=scroll-area-viewport]')
              .evaluateAll((nodes) => nodes.every((n) => n.scrollHeight > n.clientHeight)),
          );
          break;
        case 14:
          assert.equal(await el.locator(slot('group')).count(), 2);
          await rows.last().click();
          await clickFirst();
          await input.waitFor({ state: 'hidden' });
          await trigger.click();
          assert.match(await rows.first().innerText(), /شخصی/);
          break;
        case 15:
          await el.locator('[data-more]').click();
          await expectRows(8);
          await clickFirst();
          await el.locator(slot('back')).waitFor();
          await expectRows(5);
          await key('Escape');
          await el.getByText('شبیه‌سازی خطا').click();
          await trigger.click();
          await el.locator(slot('retry')).click();
          await expectRows(5);
          await key('Escape');
          await el.locator('summary').click();
          await el.getByText('جستجوی سرور آزمایشی').click();
          await trigger.click();
          await input.fill('Windows');
          await input.fill('Linux');
          await expectRows(8);
          assert.match(await rows.last().innerText(), /Linux/);
          await rows.last().click();
          await input.waitFor({ state: 'hidden' });
          assert.match(await trigger.innerText(), /Linux/);
          break;
        case 16:
          await clickFirst();
          await rows.nth(9).waitFor();
          assert.ok((await rows.count()) < 60);
          await key('End');
          await el.locator('[aria-posinset="500"]').waitFor();
          break;
        case 17:
          assert.equal(await el.locator('button[aria-label^="حذف"]').count(), 2);
          await key('Escape');
          await el.locator('button[aria-label^="حذف"]').first().click();
          assert.equal(await el.locator('button[aria-label^="حذف"]').count(), 1);
          break;
        case 18:
          await check('tree');
          assert.equal(await rows.first().getAttribute('aria-checked'), 'mixed');
          await clickFirst();
          assert.equal(await rows.first().getAttribute('aria-selected'), 'true');
          await clickFirst();
          assert.equal(await el.locator(slot('panel') + ' [aria-selected=true]').count(), 0);
          break;
        case 19:
          await clickFirst();
          await el.locator('.rds-badge').first().waitFor();
          await clickFirst();
          await trigger.click();
          await el.locator(slot('action')).click();
          await trigger.locator('.rds-cascader-placeholder').waitFor();
          break;
        case 20:
          await clickFirst();
          await input.waitFor({ state: 'hidden' });
          assert.match(await trigger.innerText(), /عملیاتی/);
          break;
        case 21:
          await input.fill('صندلی');
          await expectRows(3);
          await input.fill('');
          break;
        case 23:
          await key('Escape');
          await el.locator(slot('chip-remove')).first().click();
          assert.equal(await el.locator(slot('chip')).count(), 1);
          break;
      }
      if (i !== 7 && (await input.isVisible())) await key('Escape');
    } catch (e) {
      console.error(i, e.message.slice(0, 350));
      errors.push(i);
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
    }
  }

  await page.setViewportSize({ width: 365, height: 720 });
  const demo = example(22);
  await demo.getByText('English / LTR').click();
  await demo.getByText('تیره', { exact: true }).click();
  await demo.locator(slot('trigger')).click();
  await demo.locator(slot('input')).waitFor();
  const box = await demo.locator(slot('content')).boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 365);
  await page.screenshot({ path: 'tmp-verify/cascader-mobile.png' });
  await page.keyboard.press('Escape');
  await demo.locator(slot('trigger')).waitFor();
  assert.equal(await demo.locator(slot('trigger')).evaluate((n) => n === document.activeElement), true);
  await demo.locator(slot('trigger')).click();
  await demo.locator(slot('input')).waitFor();
  const popup = await demo.locator(slot('content')).boundingBox();
  await page.mouse.click(180, popup.y > 320 ? 125 : 550);
  await demo.locator(slot('input')).waitFor({ state: 'hidden' });
  const media = example(13);
  await media.locator(slot('trigger')).click();
  const current = media.locator(slot('column') + '[data-active] ' + slot('item')).first();
  await current.click();
  await current.click();
  await media.locator(slot('column')).nth(2).waitFor();
  const visible = await current.boundingBox();
  assert.ok(visible.x >= 0 && visible.x + visible.width <= 365, 'the active pane is visible');
  await page.keyboard.press('Escape');

  await page.setViewportSize({ width: 1280, height: 840 });
  const state = demo.locator('.cd-options .rds-select').last();
  const changeState = async (label) => {
    await state.locator('.rds-select__control').click();
    await state.getByRole('option', { name: label, exact: true }).click();
  };
  await changeState('disabled');
  assert.ok(await demo.locator(slot('trigger')).isDisabled());
  await changeState('invalid');
  assert.equal(await demo.locator(slot('trigger')).getAttribute('aria-invalid'), 'true');
  await changeState('empty');
  await demo.locator(slot('trigger')).click();
  await demo.locator(slot('empty')).waitFor();
  await page.keyboard.press('Escape');
  await changeState('normal');
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'no-preference' });
  await demo.locator(slot('trigger')).click();
  await demo.locator(slot('input')).waitFor();
  await demo.locator(slot('content')).evaluate(async (n) => {
    await Promise.all(n.getAnimations().map((a) => a.finished));
  });
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(() => {
    const active = document.activeElement?.getAttribute('aria-activedescendant');
    return !!(active && document.getElementById(active));
  });
  await page.keyboard.press('Escape');
  await demo.locator(slot('input')).waitFor({ state: 'hidden' });
  const touch = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  touch.setDefaultTimeout(10000);
  await touch.goto(page.url(), { timeout: 60000 });
  const warehouse = touch.locator('[data-example="22"]');
  await warehouse.locator(slot('trigger')).tap();
  await warehouse.locator(slot('item')).first().tap();
  await warehouse.locator(slot('back')).tap();
  await warehouse.getByText('مرکز تهران', { exact: true }).waitFor();
  await touch.close();
  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });
  const nav = example(1);
  const arrow = nav.locator(slot('trigger') + ' .rds-chevron path');
  const closedPath = await arrow.getAttribute('d');
  await nav.locator(slot('trigger')).click();
  await nav.locator(slot('input')).waitFor();
  await nav
    .locator(slot('item') + ' .rds-chevron--horizontal')
    .first()
    .waitFor();
  const surface = nav.locator(slot('content'));
  const resize = async (control) => {
    const sizes = await surface.evaluateHandle((node) => {
      const values = [node.offsetHeight];
      const record = () => {
        values.push(node.offsetHeight);
        if (!values.done) requestAnimationFrame(record);
      };
      requestAnimationFrame(record);
      return values;
    });
    await control.click();
    await page.waitForFunction((values) => values.some((h) => h !== values[0]), sizes);
    await surface.evaluate(async (node) => {
      await Promise.all(node.getAnimations().map((a) => a.finished.catch(() => {})));
    });
    const values = await sizes.evaluate((values) => {
      values.done = true;
      return [...values];
    });
    const start = values[0],
      end = values.at(-1);
    console.log('Popup height', start, end);
    assert.ok(
      values.some((h) => h > Math.min(start, end) && h < Math.max(start, end)),
      'intermediate height',
    );
    return end - start;
  };
  const watch = await nav.evaluateHandle((n) => {
    const shifts = [];
    const observer = new MutationObserver((records) => {
      for (const { target } of records) {
        if (target.dataset.step)
          shifts.push([
            target.dataset.step,
            getComputedStyle(target).animationName,
            getComputedStyle(target).getPropertyValue('--rds-cascader-shift'),
          ]);
      }
    });
    observer.observe(n, { subtree: true, attributes: true, attributeFilter: ['data-step'] });
    return shifts;
  });
  assert.ok((await resize(nav.locator(slot('item')).first())) > 0);
  assert.notEqual(await arrow.getAttribute('d'), closedPath);
  assert.ok((await resize(nav.locator(slot('item')).first())) > 0);
  const caption = await nav.locator('.rds-breadcrumb').evaluate((n) => getComputedStyle(n).fontSize);
  assert.ok((await resize(nav.locator(slot('back')))) < 0);
  const [forward, , back] = await watch.jsonValue();
  assert.deepEqual(forward.slice(0, 2), ['forward', 'rds-cascader-level']);
  assert.deepEqual(back.slice(0, 2), ['back', 'rds-cascader-level']);
  assert.notEqual(forward[2], back[2]);
  await page.keyboard.press('Escape');
  const tree = example(18);
  await tree.evaluate((n) => n.setAttribute('data-reduce-motion', 'on'));
  await tree.locator(slot('trigger')).click();
  const child = tree.locator(slot('item') + '[data-depth="1"]').first();
  assert.equal(await child.evaluate((n) => getComputedStyle(n).animationName), 'none');
  await page.keyboard.press('Escape');
  await page.goto(new URL('/components/breadcrumb', baseURL).href, { timeout: 60000 });
  const preview = page.locator('#preview');
  await preview.locator('.rds-breadcrumb[data-size=md]').waitFor();
  await preview.getByRole('button', { name: /کوچک/ }).click();
  const small = preview.locator('.rds-breadcrumb[data-size=sm]');
  assert.equal(await small.evaluate((n) => getComputedStyle(n).fontSize), caption);
  await preview.getByRole('button', { name: /مسیر طولانی/ }).click();
  await preview.getByRole('button', { name: /چپ‌به‌راست/ }).click();
  await small
    .locator('ol[role=list] [aria-current=page]')
    .getByText('Interactive breadcrumb preview')
    .waitFor();
  await page.screenshot({ path: 'tmp-verify/breadcrumb-sm.png' });
  assert.deepEqual(errors, []);
  console.log('Cascader browser checks passed');
} finally {
  await browser.close();
  await server?.close();
}
