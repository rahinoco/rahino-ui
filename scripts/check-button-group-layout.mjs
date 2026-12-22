import assert from 'node:assert/strict';
import { test } from 'node:test';

import { resolveButtonGroupLayout } from '../src/components/ButtonGroup/buttonGroupLayout.ts';

const gap = 8;
const text = (width) => ({ width, fixed: false });
const icon = { width: 40, fixed: true };
const pair = [text(86), text(98)];
const three = [...pair, text(90)];

function layout(available, controls, options = {}) {
  return resolveButtonGroupLayout({
    available, gap, fillBelow: 400, stackBelow: 240,
    items: controls.map((control, index) => ({ ...control, index })),
    ...options,
  });
}

function counts({ placements }) {
  return Object.values(Object.groupBy(placements, (item) => item.row)).map((row) => row.length);
}

const combinations = [
  ['two text buttons', pair, {}, [[2], [2], [1, 1]]],
  ['three text buttons', three, {}, [[3], [3], [1, 1, 1]]],
  ['primary and two secondary', three, { rows: { medium: [1, 2] } }, [[3], [1, 2], [1, 1, 1]]],
  ['one above two', three, { wide: 'fill', rows: { wide: [1, 2] } }, [[1, 2], [1, 2], [1, 1, 1]]],
  ['text and icon', [pair[0], icon], { rows: { narrow: [2] } }, [[2], [2], [2]]],
  ['two text and icon', [...pair, icon], { rows: { narrow: [1, 2] } }, [[3], [3], [1, 2]]],
  ['three text and icon', [...three, icon], { rows: { medium: [1, 3], narrow: [1, 1, 2] } }, [[4], [1, 3], [1, 1, 2]]],
  ['action overflow', [...pair, icon], { collapse: 1 }, [[2], [2], [2]]],
  ['action overflow with a permanent menu action', [...pair, icon], { collapse: 1, hasMenuOnlyActions: true }, [[3], [3], [2]]],
  ['icons only', Array(5).fill(icon), {}, [[5], [5], [4, 1]]],
  ['equal width', three, { wide: 'fill' }, [[3], [3], [1, 1, 1]]],
  ['vertical', three, { wide: 'fill', rows: { wide: [1, 1, 1] } }, [[1, 1, 1], [1, 1, 1], [1, 1, 1]]],
];

for (const [name, controls, options, expected] of combinations) {
  test(`layout for ${name} follows its rows as the container narrows and grows`, () => {
    for (const [available, phase, index] of [[480, 'wide', 0], [350, 'medium', 1], [190, 'narrow', 2], [350, 'medium', 1], [480, 'wide', 0]]) {
      const current = layout(available, controls, options);
      assert.equal(current.info.phase, phase);
      assert.deepEqual(counts(current), expected[index]);
      for (const item of current.placements) {
        if (controls[item.index].fixed) assert.equal(item.width, 40);
        assert(item.offset + item.width <= available);
      }
    }
  });
}

test('thresholds are strict and blank thresholds use the measured requirements', () => {
  assert.equal(layout(400, pair).info.phase, 'wide');
  assert.equal(layout(399.5, pair).info.phase, 'medium');
  assert.equal(layout(240, pair).info.phase, 'medium');
  assert.equal(layout(239.5, pair).info.phase, 'narrow');
  const { info } = layout(400, pair, { fillBelow: undefined, stackBelow: undefined });
  assert.equal(info.stackBelow, 204);
  assert.equal(info.fillBelow, 310);
});

test('long labels trigger fallback before either configured breakpoint', () => {
  const controls = [text(205), text(165), icon];
  const options = { rows: { narrow: [1, 2] } };
  assert.equal(layout(420, controls, options).info.phase, 'narrow');
  assert.deepEqual(counts(layout(230, controls, options)), [1, 2]);
  assert.deepEqual(counts(layout(190, controls, options)), [1, 1, 1]);
});

test('fill widths subtract gaps and icons before sharing available space', () => {
  const current = layout(350, [...pair, icon]);
  assert.deepEqual(current.placements.map(({ width, offset }) => [width, offset]), [[147, 0], [147, 155], [40, 310]]);
  assert.deepEqual(layout(190, [...pair, icon], { collapse: 1 }).displaced, [1]);
  assert.equal(layout(480, pair, { align: 'center' }).placements[0].offset, 144);
});

test('the overflow trigger trades places with the displaced action at the existing narrow breakpoint', () => {
  const options = { collapse: 1, fillBelow: undefined, stackBelow: undefined };
  const controls = [...pair, icon];
  for (const [width, indexes] of [[260, [0, 1]], [251, [0, 2]], [252, [0, 1]]]) {
    const current = layout(width, controls, options);
    assert.equal(current.info.stackBelow, 252);
    assert.deepEqual(current.placements.map(({ index }) => index), indexes);
  }
});
