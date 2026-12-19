import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(
  new URL('../src/components/Cascader/cascader-lib.tsx', import.meta.url),
  'utf8',
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
});
const {
  buildCascaderIndex,
  getCascaderPath,
  flattenCascaderTree,
  collectCascaderSubtree,
  findCascaderDataIssues,
  getCascaderCheckedValues,
  applyCascadeSelection,
  getCascaderIndeterminate,
  isCascaderSelectable,
  searchCascaderDeep,
  collapseCascaderPath,
  findAmbiguousCascaderLabels,
  getCascaderListedValues,
} = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));

const depth = 12000;
let nodes = [];
for (let i = depth; i > 0; i--) nodes = [{ value: String(i), label: 'Node ' + i, children: nodes }];
const deep = buildCascaderIndex(nodes);
assert.equal(deep.all.length, depth);
assert.equal(getCascaderListedValues(deep).size, depth);
assert.equal(flattenCascaderTree(deep, new Set(deep.byValue.keys())).at(-1).depth, depth - 1);
assert.equal(collectCascaderSubtree(deep, '1').length, depth);
assert.deepEqual(findCascaderDataIssues(nodes), { duplicates: [], cycles: [] });
const path = getCascaderPath(deep, String(depth));
assert.equal(path.length, depth);
assert.equal(collapseCascaderPath(path, { maxSegments: 3 })[1].hidden.length, depth - 3);
assert.equal(
  collapseCascaderPath(path, { maxSegments: 2, collapse: 'start' })[1].node.value,
  String(depth - 1),
);
assert.equal(searchCascaderDeep(deep, 'NODE 12000', { within: '1' }).length, 1);

const data = [
  {
    value: 'a',
    label: 'A',
    children: [
      { value: 'b', label: 'کالا ۱۲', keywords: ['stock'] },
      { value: 'c', label: 'کالا ۱۲' },
      { value: 'd', label: 'Locked', disabled: true, children: [{ value: 'e', label: 'Unavailable' }] },
    ],
  },
];
const index = buildCascaderIndex(data);
const allowed = (n) => isCascaderSelectable(index, n, 'any');
assert.equal(allowed(index.byValue.get('e')), false);
const all = applyCascadeSelection(index, [], 'a', true, allowed);
assert.deepEqual(all, ['a', 'b', 'c']);
assert.deepEqual(getCascaderCheckedValues(index, all, 'parent'), ['a']);
assert.deepEqual(getCascaderCheckedValues(index, all, 'child'), ['b', 'c']);
const partial = applyCascadeSelection(index, all, 'b', false, allowed);
assert.deepEqual(partial, ['c']);
assert.ok(getCascaderIndeterminate(index, partial).has('a'));
assert.equal(searchCascaderDeep(index, 'كالا 12').length, 2);
assert.equal(searchCascaderDeep(index, 'stock')[0].value, 'b');
assert.ok(findAmbiguousCascaderLabels(index.all).has('b'));
const duplicate = [...data, ...data];
assert.equal(buildCascaderIndex(duplicate).all.length, 5);
assert.ok(findCascaderDataIssues(duplicate).duplicates.includes('a'));
const cycle = [
  { value: 'x', parent: 'y' },
  { value: 'y', parent: 'x' },
];
assert.ok(findCascaderDataIssues(cycle, (n) => n.parent).cycles.length > 0);
assert.equal(
  getCascaderPath(
    buildCascaderIndex(cycle, (n) => n.parent),
    'x',
  ).length,
  2,
);
console.log('Cascader data checks passed, including 12,000 nested levels');
