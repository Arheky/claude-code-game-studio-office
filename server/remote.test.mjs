import test from 'node:test';
import assert from 'node:assert/strict';
import { connected, panelStep } from '../web/js/remote.js';

test('the latest line about Remote Control wins', () => {
  assert.equal(connected(['hello']), false);
  assert.equal(connected(['/remote-control is active · Continue here']), true);
  assert.equal(connected(['~/game · /rc active', '  Remote Control disconnected.']), false);
  assert.equal(connected(['Remote Control disconnected.', '~/game · /rc active']), true);
});

test('Enter is only offered with the cursor on the disconnect line', () => {
  const panel = at => ['  Remote Control', ...['Disconnect this session', 'Show QR code   Scan', 'Continue'].map((t, i) => `${i === at ? '❯' : ' '} ${t}`), '  enter to select'];
  assert.deepEqual([2, 1, 0].map(i => panelStep(panel(i))), ['up', 'up', 'enter']);
  assert.equal(panelStep(['❯ /rc']), null);
  assert.equal(panelStep(['  Disconnect this session', '  no cursor']), null);
});
