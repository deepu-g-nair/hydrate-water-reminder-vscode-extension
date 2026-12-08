import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { computeLayout, LayoutInput } from '../layout';

const base: LayoutInput = { ranges: [{ start: 0, end: 26 }], lineCount: 80, stageHeightPx: 300, mode: 'floating' };
const bottomOf = (css?: string) => /bottom:(min\([^;]*\));/.exec(css ?? '')?.[1];

test('long file: stands on the line above the half-hidden bottom line', () => {
  const l = computeLayout(base)!;
  assert.equal(l.line, 25);
  assert.equal(bottomOf(l.css), 'min(0px, calc(26 * 1lh - 300px))', 'resolves to 0 when 26 lines are taller than the character');
  assert.ok(l.css!.includes('position:absolute') && l.css!.includes('left:0') && l.css!.includes('pointer-events:none'));
});

test('short file: stands on the last line, and the CSS lets it hang from the top instead', () => {
  const l = computeLayout({ ...base, ranges: [{ start: 0, end: 2 }], lineCount: 3 })!;
  assert.equal(l.line, 2, 'the last line of a file is fully visible, so it is used');
  assert.equal(bottomOf(l.css), 'min(0px, calc(3 * 1lh - 300px))');
});

test('scrolled past the end of a long file: counts only the lines on screen', () => {
  const l = computeLayout({ ...base, ranges: [{ start: 79, end: 79 }] })!;
  assert.equal(l.line, 79);
  assert.equal(bottomOf(l.css), 'min(0px, calc(1 * 1lh - 300px))');
});

test('folded code: counts the lines of every visible range up to the anchor', () => {
  const l = computeLayout({ ...base, ranges: [{ start: 0, end: 0 }, { start: 31, end: 56 }] })!;
  assert.equal(l.line, 55);
  assert.equal(bottomOf(l.css), 'min(0px, calc(26 * 1lh - 300px))');
});

test('the character size is taken into account', () => {
  assert.ok(computeLayout({ ...base, stageHeightPx: 390 })!.css!.includes('- 390px'));
  assert.ok(computeLayout({ ...base, stageHeightPx: 224.6 })!.css!.includes('- 225px'));
});

test('inline mode: no extra CSS, same anchor line', () => {
  const l = computeLayout({ ...base, mode: 'inline' })!;
  assert.deepEqual(l, { line: 25 });
});

test('empty or odd input never throws', () => {
  assert.equal(computeLayout({ ...base, ranges: [] }), undefined);
  assert.equal(computeLayout({ ...base, lineCount: 0 }), undefined);
  assert.equal(computeLayout({ ...base, ranges: [{ start: 5, end: 2 }] }), undefined);
  const one = computeLayout({ ...base, ranges: [{ start: 0, end: 0 }], lineCount: 1 })!;
  assert.equal(one.line, 0);
  const beyond = computeLayout({ ...base, ranges: [{ start: 0, end: 200 }], lineCount: 50 })!;
  assert.equal(beyond.line, 49, 'never past the end of the file');
});

test('the decoration CSS cannot be broken out of', () => {
  const css = computeLayout(base)!.css!;
  assert.ok(!/[{}<>"']/.test(css));
});
