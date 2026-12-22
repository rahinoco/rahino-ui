import assert from 'node:assert/strict';
import { dirname, join, resolve } from 'node:path';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import * as docs from '../dist/docs.js';
import * as charts from '../dist/charts-v2.js';
import { CHART_INVENTORY, INVENTORY, isApproved } from '../dist/inventory.js';

assert.doesNotMatch(JSON.stringify(docs), /"path":"\/(lab|decisions|components\/legacy)"/);
const guideRoot = 'docs/foundation';
assert(existsSync(join(guideRoot, 'README.md')));
assert.deepEqual(readdirSync('src/foundations', { recursive: true }).filter(file => file.endsWith('.md')), []);
for (const name of readdirSync(guideRoot, { recursive: true })) {
  if (!name.endsWith('.md')) continue;
  const file = join(guideRoot, name);
  for (const [, href] of readFileSync(file, 'utf8').matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
    if (/^(?:[a-z]+:|\/)/i.test(href)) continue;
    assert(existsSync(resolve(dirname(file), decodeURIComponent(href))), file + ' links to ' + href);
  }
}
const pkg = JSON.parse(readFileSync('package.json'));
const root = await import('../dist/index.js');
const modules = new Set();
const ids = new Set();
for (const item of INVENTORY) {
  assert(!ids.has(item.id), 'Duplicate id ' + item.id);
  ids.add(item.id);
  if (item.extractedPath) assert(existsSync(item.extractedPath), item.extractedPath);
  if (item.status === 'approved') assert(isApproved(item), 'Incomplete approval ' + item.id);
  if (item.exportName) {
    assert(Object.hasOwn(root, item.exportName), item.id + ' missing from root');
    const folder = item.extractedPath.split('/')[2];
    modules.add(folder);
    const dir = 'src/components/' + folder + '/';
    assert(existsSync(dir + folder + '.meta.ts'), folder);
    if (item.status === 'deprecated') continue;
    assert(item.states?.length, 'Missing review cases for ' + item.id);
    const subpath = './' + folder.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
    const entry = pkg.exports[subpath];
    assert(entry, subpath);
    const component = await import('../' + entry.import);
    assert.equal(component[item.exportName], root[item.exportName], subpath);
  }
}
for (const id of ['button', 'input', 'select']) assert(ids.has(id), id);

const cssSources = readFileSync('src/styles/index.css', 'utf8') + readFileSync('vite.config.ts', 'utf8');
const internal = new Set(['ChartSpotlight', 'DataFeedback', 'FloatingPopover', 'SpotlightGradient']);
for (const dir of readdirSync('src/components', { withFileTypes: true })) {
  assert(dir.isDirectory(), 'Loose component file ' + dir.name);
  assert(modules.has(dir.name) || internal.has(dir.name), 'Missing metadata for ' + dir.name);
  assert(existsSync('src/components/' + dir.name + '/README.md'), dir.name);
  const folder = 'components/' + dir.name + '/';
  for (const file of readdirSync('src/' + folder, { recursive: true })) {
    if (!file.endsWith('.css')) continue;
    const path = folder + file.replaceAll('\\', '/');
    assert(cssSources.includes(path), 'Unregistered component stylesheet ' + path);
  }
}
const styles = readFileSync('src/styles/index.css', 'utf8');
const cssBundle = readFileSync('dist/styles.css', 'utf8');
assert.doesNotMatch(cssBundle, /--qipper-|--rahino-|\.qipper-|--dvx-pdp-/);
assert.doesNotMatch(cssBundle, /--rds-color-(?:light|dark|primitive)-/);
const foundation = readFileSync('src/styles/rds-foundations.css', 'utf8');
for (const [, token] of styles.matchAll(/var\((--(?:ref|rds)-[\w-]+)/g)) {
  assert(foundation.includes(token + ':'), 'Missing foundation token ' + token);
}
for (const file of readdirSync('src/primitives').filter(name => name.endsWith('.css'))) {
  const path = '../primitives/' + file;
  assert.equal(styles.split(path).length, 2, 'Expected one import for ' + path);
}
for (const folder of ['src/components', 'src/charts', 'src/primitives']) {
  for (const file of readdirSync(folder, { recursive: true })) {
    if (!/\.(css|tsx?)$/.test(file)) continue;
    const source = readFileSync(folder + '/' + file, 'utf8');
    assert.doesNotMatch(source, /--(?:qipper-|rahino-|rds-color-(?:light|dark|primitive)-)/, file);
  }
}
assert.doesNotMatch(readFileSync('src/components/Radio/Radio.css', 'utf8'), /--rds-checkbox-/);
const chartFolders = readdirSync('src/charts/components').sort();
assert.deepEqual(CHART_INVENTORY.map(item => item.exportName).sort(), chartFolders);
for (const item of CHART_INVENTORY) {
  const name = item.exportName;
  const dir = 'src/charts/components/' + name + '/';
  assert(!ids.has(item.id), item.id);
  ids.add(item.id);
  assert(Object.hasOwn(charts, name), name);
  assert.equal(item.extractedPath, dir + name + '.tsx');
  for (const file of ['index.ts', 'README.md', name + '.meta.ts', name + '.tsx']) assert(existsSync(dir + file), file);
  assert(item.states?.length, item.id);
  if (item.status === 'approved') assert(isApproved(item), item.id);
}
assert.equal(readFileSync('dist/LICENSE-Bklit', 'utf8'), readFileSync('src/charts/LICENSE-Bklit', 'utf8'));
const sample = { status: 'approved', states: ['default', 'disabled'] };
assert(!isApproved(sample));
const approval = { reviewer: 'fixture', revision: 'fixture', evidence: 'fixture', accessibility: true, states: ['default'] };
assert(!isApproved({ ...sample, approval }));
approval.states.push('disabled');
assert(isApproved({ ...sample, approval }));
assert(!isApproved({ ...sample, approval, status: 'needs-review' }));
assert(!isApproved({ ...sample, approval: { ...approval, accessibility: false } }));
console.log('PASS: registry and approval checks');
