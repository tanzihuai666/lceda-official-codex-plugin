import test from 'node:test';
import assert from 'node:assert/strict';
import { compare } from './compare-netlists.mjs';

const r = {ref: 'R1', pins: {1: 'OUT', 2: 'GND'}, footprint: 'R0603'};
const u = {ref: 'U1', pins: {1: 'OUT', 2: ''}};
const first = {parts: [r, u]};
test('part order is immaterial', () => {
  assert.equal(compare(first, {parts: [u, r]}).unchanged, true);
});
test('missing pin differs from unconnected; net and footprint changes are reported', () => {
  const after = {parts: [{...r, footprint: 'R0402'}, {...u, pins: {1: 'IN'}}]};
  assert.deepEqual(compare(first, after).changes, [
    {ref: 'R1', field: 'footprint', before: 'R0603', after: 'R0402'},
    {ref: 'U1', pin: '1', before: 'OUT', after: 'IN'},
    {ref: 'U1', pin: '2', before: '', after: null}
  ]);
});
test('added and removed parts are not silently matched by position', () => {
  assert.deepEqual(compare({parts: [u]}, {parts: [r]}).changes.map(c => c.change), ['removed', 'added']);
});
test('ambiguous or incomplete input never passes', () => {
  for (const parts of [[], [r,r], [{...u,pins:{} }], [{...r,pins:{1:null}}]]) {
    assert.throws(() => compare(first, {parts}));
  }
});
