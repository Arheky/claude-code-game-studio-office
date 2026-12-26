// Small synthesised chimes: a session needs you, or has finished. No audio files.
const KEY = 'office-sound';
let context = null, on = localStorage.getItem(KEY) !== 'off', last = 0;

// browsers only let a page make sound after the user has touched it
function unlock() {
  context ||= new AudioContext();
  if (context.state === 'suspended') context.resume();
}
for (const type of ['pointerdown', 'keydown']) addEventListener(type, unlock, { capture: true });

const NOTES = { waiting: [[659.3, 0], [987.8, .14], [987.8, .42]], done: [[784, 0], [587.3, .12]], gate: [[523.3, 0], [659.3, .12], [784, .24], [1046.5, .4]] };

export function chime(kind, force = false) {
  if (!on || !context || context.state !== 'running') return false;
  const now = context.currentTime;
  if (!force && now - last < 2.5) return false; // one chime for a burst of events
  last = now;
  for (const [hz, at] of NOTES[kind]) {
    for (const [ratio, level] of [[1, .12], [2.76, .025]]) {
      const osc = context.createOscillator(), gain = context.createGain(), start = now + at;
      osc.frequency.value = hz * ratio;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(level, start + .012);
      gain.gain.exponentialRampToValueAtTime(.0005, start + (ratio > 1 ? .18 : .5));
      osc.connect(gain).connect(context.destination);
      osc.start(start); osc.stop(start + .55);
    }
  }
  return true;
}

export const soundOn = () => on;
export function setSound(next) {
  on = next;
  localStorage.setItem(KEY, next ? 'on' : 'off');
  if (next) { unlock(); setTimeout(() => chime('done', true), 60); } // let the user hear what was switched on
}

// Watches the office snapshots: a desk that starts waiting, or the director finishing while the user is elsewhere.
export function createAlerts() {
  let waiting = null, doneAt = 0;
  return state => {
    const now = new Set(Object.entries(state.agents).filter(([, a]) => a.mode === 'waiting').map(([id]) => id));
    const finished = state.agents.main?.doneAt ?? 0;
    if (waiting) { // the first snapshot is history, not news
      if ([...now].some(id => !waiting.has(id))) chime('waiting');
      else if (finished > doneAt && !document.hasFocus()) chime('done');
    }
    waiting = now; doneAt = finished;
  };
}
