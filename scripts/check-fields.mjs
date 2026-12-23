import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.RAHINO_PLAYWRIGHT_PATH || path.join(process.env.USERPROFILE,
  '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const bundle = await build({ entryPoints:['scripts/field-fixture.tsx'], bundle:true, write:false,
  jsx:'automatic', define:{'process.env.NODE_ENV':'"production"'} });
const browser = await chromium.launch();
try {
  console.log(browser.version());
  for (const visualOnly of [false, true]) {
    const page = await browser.newPage({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true,
      locale:'fa-IR', reducedMotion:visualOnly ? 'no-preference' : 'reduce' });
    page.setDefaultTimeout(3000);
    const errors = [];
    page.on('pageerror', e => { console.error(e); errors.push(e); });
    await page.setContent('<!doctype html><html dir="rtl" lang="fa" data-rds-theme="'+(visualOnly?'dark':'light')+'"><meta name="viewport" content="width=device-width, initial-scale=1"><body><main></main></body></html>');
    await page.addStyleTag({path:'dist/styles.css'});
    await page.addScriptTag({content:bundle.outputFiles[0].text});
    const find = selector => page.locator(selector);
    const key = k => page.keyboard.press(k);
    const settle = () => page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const field = find('#amount');
    await field.focus();
    await field.evaluate(el=>el.setSelectionRange(1,1));
    await key('1');
    await key('2');
    assert.equal(await field.inputValue(),'۲۱۲۳');
    assert.equal(await field.evaluate(el=>el.selectionStart),3);
    assert.equal(await find('#ascii').textContent(),'2123');
    await key('Control+z');
    assert.equal(await field.inputValue(),'۲۱۳');
    await key('Control+y');
    await key('Backspace');
    await key('Delete');
    assert.equal(await field.inputValue(),'۲۱');
    await field.selectText();
    await page.keyboard.insertText('0۰١۲٫3۰');
    assert.equal(await field.inputValue(),'۰۰۱۲٫۳۰');
    assert.equal(await find('#latin').inputValue(),'0012.30');
    const form = () => find('#values').evaluate(el=>Array.from(new FormData(el)));
    assert.deepEqual(await form(),[['amount','0012.30'],['exact','0012.30'],['phone','0912'],['sku','INV-012'],['free','متن 0012']]);
    await field.evaluate(el=>el.setSelectionRange(1,4));
    await page.keyboard.insertText('۶٧');
    assert.equal(await field.inputValue(),'۰۶۷٫۳۰');
    await key('Control+z');
    await field.fill('12,34');
    assert.equal(await field.inputValue(),'۰۰۱۲٫۳۰');
    await field.fill('-12.');
    assert.equal(await find('#ascii').textContent(),'-12.');
    await field.selectText();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.imeSetComposition',{text:'١٢',selectionStart:2,selectionEnd:2});
    await cdp.send('Input.insertText',{text:'١٢'});
    await field.blur();
    assert.equal(await field.inputValue(),'۱۲');
    await find('#phone').fill('٠١2');
    await find('#values').evaluate(el=>el.reset());
    await settle();
    assert.equal(await field.inputValue(),'۲۳');
    assert.equal(await find('#phone').inputValue(),'۰۹۱۲');
    assert.equal(await find('#password').inputValue(),'Secret012');
    assert.equal(await find('#formats').textContent(),'۱۲ ۱۲٪');
    await find('#search').fill('SKU-012');
    assert.equal(await find('#search').inputValue(),'SKU-012');
    const select = find('.rds-select__control');
    await select.fill('INV-012');
    await key('Enter');
    assert.equal(await select.inputValue(),'INV-012');
    await find('[name=otp]').fill('۰١2۳۴۵');
    assert.equal(await find('[name=otp]').inputValue(),'012345');
    const time = find('.rds-picker-trigger').nth(1);
    assert.equal(await find('.rds-picker-trigger').first().innerText(),'12:30');
    await time.click();
    assert.equal(await find('.rds-time-options > bdi').textContent(),'۱۲:۳۰');
    await page.getByRole('button',{name:'۴۵',exact:true}).click();
    assert.equal(await find('#time').textContent(),'12:45');
    await time.click();
    assert.equal(await find('.rds-time-options > bdi').textContent(),'۱۲:۴۵');
    await key('Escape');
    await find('[data-segment=hour]').fill('۰۹');
    assert.equal(await find('#edit').textContent(),'9');
    await find('[data-segment=day]').fill('٠٣');
    assert.equal(await find('#edit').textContent(),'24');
    assert.ok((await find('.rds-wheel__option[aria-selected=true]').allTextContents()).includes('۱۲'));
    console.log('editing, form, machine text, time, date and wheel passed');
    await find('#open').click();
    const bottom = find('#bottom');
    await bottom.tap();
    await settle();
    const scroll = await page.evaluate(()=>window.scrollY);
    if (visualOnly) {
      await page.evaluate(()=>{
        Object.defineProperty(visualViewport,'height',{value:440,configurable:true});
        visualViewport.dispatchEvent(new Event('resize'));
      });
    } else await page.setViewportSize({width:390,height:440});
    await settle();
    const check = () => bottom.evaluate(el=>{
      const r=el.getBoundingClientRect(), body=el.closest('.rds-dialog__body').getBoundingClientRect();
      return el===document.activeElement && r.top>=body.top && r.bottom<=Math.min(body.bottom,visualViewport.height)
        && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;
    });
    assert.ok(await check());
    const y = (await bottom.boundingBox()).y;
    await page.keyboard.insertText('١۲');
    await settle();
    assert.ok(await check());
    assert.equal((await bottom.boundingBox()).y,y);
    assert.equal(await page.evaluate(()=>window.scrollY),scroll);
    await key('Tab');
    const long = find('#long');
    await long.evaluate(el => el.setSelectionRange(0,0));
    await page.evaluate(()=>visualViewport.dispatchEvent(new Event('resize')));
    await settle();
    assert.ok(await long.evaluate(el=>el===document.activeElement && el.getBoundingClientRect().top >= el.closest('.rds-dialog__body').getBoundingClientRect().top - 1));
    await key('Tab');
    await settle();
    assert.ok(await find('#query').evaluate(el=>{
      const r=el.closest('.rds-input').getBoundingClientRect(), body=el.closest('.rds-dialog__body').getBoundingClientRect();
      return el===document.activeElement && r.top>=body.top && r.bottom<=body.bottom;
    }));
    assert.deepEqual(errors,[]);
    console.log(visualOnly?'visual viewport simulation':'layout resize','passed',y);
    await page.close();
  }
} finally { await browser.close(); }
