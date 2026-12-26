// Reads what Claude Code itself shows about Remote Control. It offers no command or status for this, so the
// screen is the only source; a key is only pressed when the screen shows exactly what it will press.
const ON = /\/remote-control is active|\/rc active/;
const OFF = /Remote Control disconnected/;
const ITEM = 'Disconnect this session';

// lines from oldest to newest: the latest word wins
export function connected(lines) {
  for (let i = lines.length - 1; i >= 0; i--) {
    if (OFF.test(lines[i])) return false;
    if (ON.test(lines[i])) return true;
  }
  return false;
}

// what to press in the status panel: 'enter' only with the cursor on the disconnect line, null when there is no panel
export function panelStep(screen) {
  const item = screen.findIndex(l => l.includes(ITEM));
  if (item < 0) return null;
  const cursor = screen.findIndex((l, i) => i >= item && /^\s*❯/.test(l));
  return cursor === item ? 'enter' : cursor > item ? 'up' : null;
}
