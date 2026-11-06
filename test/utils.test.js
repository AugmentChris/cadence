import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fmt, buildRT, escHtml, escAttr } from '../src/utils.js';

test('fmt formats mm:ss under an hour', () => {
  assert.equal(fmt(0), '00:00');
  assert.equal(fmt(65), '01:05');
  assert.equal(fmt(3599), '59:59');
});

test('fmt formats h:mm:ss at an hour or more', () => {
  assert.equal(fmt(3600), '1:00:00');
  assert.equal(fmt(3725), '1:02:05');
});

test('fmt clamps negative values to zero', () => {
  assert.equal(fmt(-10), '00:00');
});

test('buildRT inserts a 5-minute wrap-up between stages when buffer is on', () => {
  const stages = [{ label: 'Wash', minutes: 35 }, { label: 'Transfer', minutes: 5 }, { label: 'Dry', minutes: 60 }];
  const rt = buildRT(stages, true);
  assert.equal(rt.length, 5);
  assert.deepEqual(rt.map(s => s.isBuffer), [false, true, false, true, false]);
  assert.equal(rt[1].minutes, 5);
});

test('buildRT adds no buffers when disabled or for a single stage', () => {
  const stages = [{ label: 'A', minutes: 10 }, { label: 'B', minutes: 20 }];
  assert.equal(buildRT(stages, false).length, 2);
  assert.equal(buildRT([stages[0]], true).length, 1);
  assert.ok(buildRT(stages, false).every(s => s.isBuffer === false));
});

test('buildRT does not mutate the input stages', () => {
  const stages = [{ label: 'A', minutes: 10 }, { label: 'B', minutes: 20 }];
  buildRT(stages, true);
  assert.equal('isBuffer' in stages[0], false);
});

test('escHtml and escAttr neutralise markup in user-entered labels', () => {
  assert.equal(escHtml('<img src=x onerror="a()">&'), '&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;');
  assert.equal(escAttr(`it's "x"`), 'it&#39;s &quot;x&quot;');
});
