import { test } from 'node:test';
import assert from 'node:assert/strict';
import './logic.js';
import './levels.js';

const { trace, solve, solved, turn, lanterns } = globalThis.Lantern;

test('a mirror bends the beam and a prism splits it', () => {
  assert.deepEqual([...trace(['.o', './'], [-1, 1, 'right']).lit], ['1,0']);
  assert.equal(trace(['.o.', 'ozo'], [-1, 1, 'right']).lit.size, 3);
  assert.equal(trace(['#o'], [-1, 0, 'right']).lit.size, 0);
});

test('every level starts dark, can be solved, and asks for more over time', () => {
  const pars = globalThis.LEVELS.map(({ rows, source }) => {
    assert.ok(lanterns(rows) > 0 && rows.every(r => r.length === rows[0].length));
    assert.ok(!solved(rows, source));
    const answer = solve(rows, source);
    assert.ok(solved(answer.reduce((b, [x, y]) => turn(b, x, y), rows), source));
    return answer.length;
  });
  assert.equal(pars.length, 10);
  assert.deepEqual(pars, [...pars].sort((a, b) => a - b));
});
