import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.RAHINO_PLAYWRIGHT_PATH || path.join(process.env.USERPROFILE,
  '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const bundle = await build({ entryPoints:['scripts/product-fixture.tsx'], bundle:true, write:false,
  jsx:'automatic', define:{'process.env.NODE_ENV':'"production"'} });
const browser = await chromium.launch();
try {
  console.log(browser.version());
  for (const available of [false, true]) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent('<!doctype html><body data-font-test><div id="root"></div></body>');
    await page.addStyleTag({path:'dist/styles.css'});
    await page.evaluate(enabled => {
      Object.defineProperty(document, 'fonts', { configurable:true, value:enabled ? new EventTarget() : undefined });
    }, available);
    await page.addScriptTag({content:bundle.outputFiles[0].text});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
    assert.deepEqual(errors, []);
    const title = page.locator('.rds-filter-card__heading bdi');
    await title.waitFor({timeout:2000});
    if (available) {
      // Simulate new glyph widths without changing the element's observed box.
      await title.hover();
      assert.equal(await page.locator(':popover-open').count(),0);
      await title.evaluate(node => {
        window.measures = 0;
        Object.defineProperty(node,'scrollWidth',{get(){ window.measures++; return node.clientWidth+1; }});
        window.fontSet = document.fonts;
        document.fonts.dispatchEvent(new Event('loadingdone'));
      });
      await page.locator(':popover-open').waitFor({timeout:2000});
    }
    await page.evaluate(() => {
      delete document.fonts;
      window.dispatchEvent(new Event('unmount-card'));
      const before = window.measures;
      window.fontSet?.dispatchEvent(new Event('loadingdone'));
      if (before !== window.measures) throw Error('Leaked font listener');
    });
    assert.equal(await title.count(),0);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('FilterCard font lifecycle',available);
  }
  for (const theme of ['light','dark']) {
    const page = await browser.newPage({ hasTouch:true, reducedMotion:theme === 'dark' ? 'reduce' : 'no-preference' });
    page.setDefaultTimeout(3000);
    const errors = [];
    page.on('pageerror', e => { console.error(e); errors.push(e); });
    await page.setContent('<!doctype html><html lang="fa" dir="rtl" data-rds-theme="'+theme+'"><body><div class="rahino-ui" id="root"></div></body></html>');
    await page.addStyleTag({ path:'dist/styles.css' });
    await page.addScriptTag({ content:bundle.outputFiles[0].text });
    const button = name => page.getByRole('button',{name,exact:true});
    const focused = () => page.evaluate(()=>document.activeElement.textContent);
    const key = k => page.keyboard.press(k);
    const settle = () => page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    for (const name of ['ویرایش کاربر','Explicit','Default']) await button(name).waitFor();
    await button('B').click();
    await button('Nested').click();
    await key('Escape');
    await settle();
    assert.equal(await focused(),'Nested');
    await key('Escape');
    await settle();
    assert.equal(await focused(),'A');
    await button('A').evaluate(el=>el.disabled=true);
    await button('B').click();
    await button('Nested').waitFor();
    await key('Escape');
    await settle();
    assert.equal(await focused(),'B');
    console.log(theme,'Button Modal');
    for (let i=0;i<3;i++) {
      await page.getByText('Card'+i,{exact:true}).click();
      await page.locator('.rds-metric-card').nth(i).locator('.rds-metric-card__value').click();
      await page.locator('.rds-metric-card').nth(i).click({position:{ x:8, y:8 }});
      await button('Inner').nth(i).click();
      await button('Card'+i).focus();
      await key('Enter');
      await key('Space');
      assert.equal(await page.locator('output').first().textContent(),(5*i+5)+':'+(i+1));
    }
    const dates = page.locator('.rds-picker-trigger bdi');
    assert.equal(await dates.first().textContent(),'۱۴۰۵/۱۰/۰۲ ۱۲:۳۰');
    assert.equal(await dates.nth(1).textContent(),'1405/10/02');
    await dates.nth(2).click();
    await page.locator('button[data-day]:enabled').first().click();
    assert.match(await page.locator('#payload').textContent(),/^\d{4}\/\d\d\/\d\d$/);
    await dates.nth(2).click();
    await page.locator('button[data-day][aria-selected=true], [aria-selected=true] > button[data-day], [aria-selected=true] > button').first().click();
    assert.equal(await page.locator('#payload').textContent(),'');
    assert.equal(await dates.nth(2).textContent(),'انتخاب تاریخ');
    console.log(theme,'MetricCard DatePicker');
    const input = page.getByLabel('Exact',{exact:true});
    assert.equal(await input.inputValue(),'۳');
    for (const [raw, before, after] of [['۲٫٧۵','2.75','3.75'],['9007199254740993.125','9007199254740993.125','9007199254740994.125']]) {
      await input.fill(raw);
      await button('افزایش مقدار').click();
      assert.equal(await page.locator('#decimal').textContent(),after);
      await button('کاهش مقدار').click();
      assert.equal(await page.locator('#decimal').textContent(),before);
    }
    for (const draft of ['۱٫','۱٫۰۰']) {
      await input.fill(draft);
      assert.equal(await input.inputValue(),draft);
    }
    assert.equal(await page.locator('#quantity').evaluate(form => new FormData(form).get('qty')), '1.00');
    const tabs = page.getByRole('tab');
    await tabs.first().focus();
    for (const [k,i] of [['ArrowDown',2],['End',6],['Home',0],['ArrowUp',6]]) {
      await key(k);
      assert.equal(await page.locator('[role=tab]:focus').getAttribute('aria-controls'),'external'+i);
    }
    console.log(theme,'NumberInput SegmentedControl');
    for (const card of await page.locator('.rds-filter-card').all()) {
      const title = card.locator('.rds-filter-card__heading bdi');
      await key('Tab');
      await card.locator('button').first().focus();
      await card.locator(':popover-open').waitFor();
      await key('Escape');
      await title.hover();
      await card.locator(':popover-open').waitFor();
      await key('Escape');
      await title.tap();
      await card.locator(':popover-open').waitFor();
      assert.equal(await card.getAttribute('data-selected'),'false');
    }
    const sidebar = page.locator('.rds-sidebar');
    assert.equal(await sidebar.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
    const link = page.getByRole('link',{name:'Settings'});
    await link.scrollIntoViewIfNeeded();
    const start = await link.boundingBox();
    await sidebar.locator('nav').evaluate(el=>el.scrollTop=500);
    assert.equal((await link.boundingBox()).y,start.y);
    await button('Collapse').click();
    await link.hover();
    await sidebar.locator(':popover-open').waitFor();
    await link.focus();
    await key('Tab');
    assert.ok((await focused()).includes('Exit'));
    console.log(theme,'FilterCard Sidebar');
    const resize = async width => {
      await page.locator('#grid').evaluate((el,w)=>el.style.width=w+'px',width);
      await settle();
      return page.locator('[role=columnheader][data-column-id]').count();
    };
    assert.equal(await resize(1100),7);
    const selected = page.locator('#grid [role=row] [role=checkbox]').last();
    await selected.focus();
    await key('Space');
    assert.ok(await selected.isChecked());
    const firstColumn = page.locator('[role=columnheader][data-column-id]').first();
    const savedWidth = (await firstColumn.boundingBox()).width;
    await firstColumn.locator('button').first().click();
    const sort = await firstColumn.getAttribute('aria-sort');
    assert.ok(['ascending', 'descending'].includes(sort));
    const overhead = await page.locator('.rds-table__tracks').evaluate(el => {
      const tracks = getComputedStyle(el).gridTemplateColumns.split(' ').map(parseFloat);
      return 1100 - el.parentElement.clientWidth + tracks[0]+tracks[1]+tracks.at(-2)+tracks.at(-1);
    });
    for (let i=7;i>=3;i--) {
      const threshold = Math.ceil(i*120 + overhead);
      assert.equal(await resize(threshold),i);
      assert.equal(await resize(threshold-1),i-1);
    }
    assert.equal(await resize(200),2);
    assert.ok(await page.locator('[role=table]').evaluate(el=>el.scrollWidth>el.clientWidth));
    assert.equal(await resize(1100),7);
    assert.ok(await page.locator('#grid [role=checkbox][aria-checked=true]').count());
    assert.equal(await firstColumn.getAttribute('aria-sort'),sort);
    assert.equal((await firstColumn.boundingBox()).width,savedWidth);
    console.log(theme,'DataTable');
    await button('Alerts').click();
    const panel = page.locator('.rds-floating-panel');
    await panel.waitFor();
    await settle();
    await page.waitForFunction(()=>document.querySelector('.rds-floating-panel').getAnimations().length===0);
    const geometry = await panel.boundingBox();
    assert.ok(geometry.width > 0 && geometry.x > 0 && geometry.x + geometry.width < 1280);
    await key('Escape');
    await page.waitForSelector('.rds-floating-panel[inert]',{state:'attached',timeout:500});
    assert.ok(await panel.evaluate(el=>el.getAnimations().length>0));
    await button('Alerts').click();
    await page.waitForSelector('.rds-floating-panel:not([inert])');
    await key('Escape');
    await panel.waitFor({state:'detached'});
    assert.equal(await focused(),'Alerts');
    await button('Alerts').click();
    await button('Account').click();
    await button('Outside').click();
    await panel.first().waitFor({state:'detached'});
    assert.equal(await focused(),'Outside');
    assert.deepEqual(errors,[]);
    console.log(theme,'FloatingPanel');
    await page.close();
  }
} finally { await browser.close(); }
