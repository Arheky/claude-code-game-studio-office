import test from 'node:test';
import assert from 'node:assert/strict';
import { adbInProcessList, findTool, parseDevices, scrcpyArgs } from './mirror.mjs';

test('only USB phones count, and an unauthorized one is reported', () => {
  const out = 'List of devices attached\nabc123\tdevice\n192.168.1.5:5555\tdevice\nadb-xyz._adb-tls-connect._tcp\tdevice\nemulator-5554\tdevice\n';
  assert.deepEqual(parseDevices(out), { ready: ['abc123'], unauthorized: false });
  assert.deepEqual(parseDevices('List of devices attached\r\nabc123\tunauthorized\r\n'), { ready: [], unauthorized: true });
});

test('the adb that runs the server is read from the process list', () => {
  assert.equal(adbInProcessList('node server.mjs\n/Users/a b/sdk/platform-tools/adb -L tcp:5037 fork-server server --reply-fd 4'), '/Users/a b/sdk/platform-tools/adb');
  assert.equal(adbInProcessList('adb logcat'), null);
});

test('a missing tool is null, not a guess', () => {
  assert.equal(findTool('no-such-tool-here', [], { PATH: '' }), null);
});

test('the phone is only controlled when asked', () => {
  const titles = { view: 'v', control: 'c' };
  assert.ok(scrcpyArgs('abc', false, titles).includes('--no-control'));
  assert.ok(!scrcpyArgs('abc', true, titles).includes('--no-control'));
});
