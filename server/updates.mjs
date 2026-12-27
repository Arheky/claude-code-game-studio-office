// "Is there a newer release?" Off until the user says yes. Only the release's version number is read, at most once
// a day and only while the page is open; nothing is downloaded and nothing about the user is sent.
import fs from 'node:fs';

export const LATEST = 'https://api.github.com/repos/Arheky/claude-code-game-studio-office/releases/latest';
const DAY = 24 * 60 * 60 * 1000, HOUR = 60 * 60 * 1000;
const parts = v => String(v).match(/^v?(\d{1,4})\.(\d{1,4})\.(\d{1,4})$/)?.slice(1).map(Number);

export function isNewer(latest, current) {
  const a = parts(latest), b = parts(current);
  if (!a || !b) return false;
  const at = a.findIndex((n, i) => n !== b[i]);
  return at >= 0 && a[at] > b[at];
}

export function createUpdates(file, current, { get = fetch, now = Date.now } = {}) {
  let state = {}, busy = null;
  try { state = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch {}
  const save = () => { try { fs.writeFileSync(file, JSON.stringify(state)); } catch {} };

  async function check() {
    let next = now() - DAY + HOUR; // a failed look is tried again in an hour
    try {
      const res = await get(LATEST, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'studio-office' }, redirect: 'error', signal: AbortSignal.timeout(5000) });
      const found = res.ok && parts((await res.json()).tag_name);
      if (found) { state.latest = found.join('.'); next = now(); }
    } catch {}
    state.checked = next;
    save();
  }

  async function status() {
    if (state.on === true && !(now() - state.checked < DAY)) await (busy ??= check().finally(() => { busy = null; }));
    const on = typeof state.on === 'boolean' ? state.on : null;
    return { on, current, latest: on && isNewer(state.latest, current) ? state.latest : '' };
  }

  return {
    status,
    set(on) { state.on = on === true; delete state.checked; save(); return status(); },
  };
}
