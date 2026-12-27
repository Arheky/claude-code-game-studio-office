import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, apply, snapshot } from './state.mjs';
import { viewOf } from '../web/js/sessions.js';

const ev = (sid, ev, extra = {}) => ({ t: 1000, sid, ev, ...extra });
const two = () => {
  const s = createState();
  apply(s, ev('a', 'PreToolUse', { agent: 'qa-lead', aid: '1', tool: 'Bash', project: 'One', term: 't1' }));
  apply(s, ev('b', 'PermissionRequest', { agent: 'qa-lead', aid: '2', project: 'Two', term: 't2' }));
  return s;
};

test('a specialist busy in two sessions keeps one job for each', () => {
  const snap = snapshot(two(), 2000);
  assert.deepEqual(snap.agents['qa-lead'].jobs.map(j => [j.sid, j.mode]), [['a', 'working'], ['b', 'waiting']]);
  assert.deepEqual(snap.sessions.map(x => [x.sid, x.project, x.term, x.color]), [['a', 'One', 't1', 0], ['b', 'Two', 't2', 1]]);
});

test('the office can be narrowed to one session', () => {
  const snap = snapshot(two(), 2000);
  const all = viewOf(snap), one = viewOf(snap, 'a');
  assert.equal(all.agents['qa-lead'].mode, 'waiting');
  assert.equal(one.agents['qa-lead'].mode, 'working');
  assert.equal(one.project, 'One');
  assert.ok(one.feed.every(f => f.sid === 'a'));
});

test('a closed tab takes its jobs with it, and a new session in a tab replaces the old one', () => {
  const s = two();
  const view = viewOf(snapshot(s, 2000), 'b', [{ id: 't1', name: 'First', exited: false }]);
  assert.equal(view.only, '', 'the filter does not stay on a session that is gone');
  assert.equal(view.agents['qa-lead'].jobs.length, 1);
  assert.equal(view.sessions[0].name, 'First');
  apply(s, ev('c', 'SessionStart', { project: 'Two', term: 't2' }));
  assert.deepEqual(snapshot(s, 2000).sessions.map(x => x.sid), ['a', 'c']);
  apply(s, ev('a', 'SessionEnd'));
  apply(s, ev('d', 'SessionStart', { project: 'Three' }));
  assert.equal(snapshot(s, 2000).sessions.find(x => x.sid === 'd').color, 0, 'a freed colour is used again');
});
