// node-pty's macOS helper arrives without the run permission; without it no terminal can start.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

if (process.platform !== 'win32') {
  const prebuilds = fileURLToPath(new URL('../node_modules/node-pty/prebuilds', import.meta.url));
  for (const dir of fs.existsSync(prebuilds) ? fs.readdirSync(prebuilds) : []) {
    const helper = `${prebuilds}/${dir}/spawn-helper`;
    if (fs.existsSync(helper)) fs.chmodSync(helper, 0o755);
  }
}
