import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createPhone, parseBattery, stamp } from './phone.mjs';

test('battery level and temperature are read from dumpsys', () => {
  assert.deepEqual(parseBattery('Current Battery Service state:\n  level: 81\n  temperature: 342\n'), { battery: 81, temperature: 34.2 });
  assert.deepEqual(parseBattery('nothing'), { battery: null, temperature: null });
});

test('only captures of the office can be asked for by name', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phone-'));
  const good = `shot-${stamp(new Date(2026, 0, 2, 3, 4, 5))}.png`;
  fs.writeFileSync(path.join(dir, good), 'x');
  fs.writeFileSync(path.join(dir, 'secret.txt'), 'x');
  const phone = createPhone({ dir, title: 't', onChange() {} });
  assert.equal(phone.fileOf(good), path.join(dir, good));
  for (const bad of ['secret.txt', '../office-key', `../${path.basename(dir)}/${good}`, undefined]) assert.equal(phone.fileOf(bad), null);
  assert.deepEqual(phone.list().map(f => f.name), [good]);
  fs.rmSync(dir, { recursive: true });
});
