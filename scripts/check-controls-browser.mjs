import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(process.env.RAHINO_PLAYWRIGHT_PATH || path.join(process.env.USERPROFILE || process.env.HOME, '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')); }

// Consume the built package so missing public exports or CSS also fail this check.
const result = await build({
  configFile: false, plugins: [react()], logLevel: 'error',
  define: { 'process.env.NODE_ENV': '"production"' },
  resolve: { alias: { '@rahinoco/ui': path.resolve('dist/index.js') } },
  build: { write: false, lib: { entry: 'scripts/controls-review-fixture.tsx', formats: ['es'] } },
});
const script = [result].flat().flatMap(item => item.output).find(asset => asset.type === 'chunk' && asset.isEntry);
const executablePath = process.env.RAHINO_CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(file => fs.existsSync(file));
const browser = await playwright.chromium.launch({ headless: true, executablePath });
try {
  for (const theme of ['light', 'dark']) for (const dir of ['rtl', 'ltr']) {
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 375, height: 900 } });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent('<!doctype html><html dir="' + dir + '" data-rds-theme="' + theme + '"><body><div id="root"></div></body></html>');
    await page.addStyleTag({ path: 'dist/styles.css' });
    await page.addScriptTag({ type: 'module', content: script.code });
    const role = (type, name) => page.getByRole(type, { name, exact: true });
    const button = name => role('button', name);
    const check = async (target, key, value) => assert.equal(await target.getAttribute('aria-' + key), String(value), key);
    const first = button('First');
    await first.press('Enter');
    await check(first, 'expanded', true);
    assert.equal(await role('region', 'First').innerText(), 'Content A');
    await first.press('ArrowDown');
    assert(await button('Last').evaluate(node => node === document.activeElement));
    await page.keyboard.press('Space');
    await check(first, 'expanded', false);
    await check(button('Last'), 'expanded', true);

    await role('radio', 'Basic').press('ArrowDown');
    assert(await role('radio', 'Pro').isChecked());
    assert(!await role('radio', 'Basic').isChecked());
    assert(await role('radio', 'Blocked').isDisabled());
    await role('switch', 'Alerts').press('Space');
    await check(role('switch', 'Alerts'), 'checked', true);
    await role('switch', 'Protected').press('Space');
    await check(role('switch', 'Protected'), 'checked', true);

    const slider = role('slider', 'Volume');
    for (const [key, value] of [['ArrowUp', 6], ['End', 10], ['ArrowUp', 10], ['Home', 0]]) {
      await slider.press(key);
      await check(slider, 'valuenow', value);
    }
    for (const [action, value] of [['Add', '4'], ['Add', '4'], ['Subtract', '2']]) {
      await button(action).click();
      assert.equal(await page.locator('#quantity').inputValue(), value);
    }
    const search = role('combobox', 'City');
    await search.fill('Yaz');
    await role('option', 'Yazd').waitFor();
    assert.equal(await page.getByRole('option').count(), 1);
    await search.press('ArrowDown');
    await search.press('Enter');
    assert.equal(await search.inputValue(), 'Yazd');
    await check(search, 'expanded', false);

    await page.keyboard.press('Tab');
    await button('Help').focus();
    await page.locator('[role=tooltip][data-open=true]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('[role=tooltip][data-open=true]').waitFor({ state: 'detached' });
    await check(role('progressbar', 'Transfer'), 'valuenow', 64);
    await check(role('progressbar', 'Steps'), 'valuenow', 2);
    await check(role('progressbar', 'Steps'), 'valuemax', 5);
    assert.deepEqual(errors, []);
    console.log('PASS controls', theme, dir);
    await page.close();
  }
} finally { await browser.close(); }
