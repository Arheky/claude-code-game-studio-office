// A word before a long job starts on a nearly used up account: once per window of the limit, then silent.
import { L, LOCALE } from './i18n.js';

const KEY = 'office-limit';
const WINDOWS = [['five', 85, L('5 saatlik', '5-hour')], ['seven', 90, L('7 günlük', '7-day')]];

// the highest reading of any session is the account's; a window that has reset no longer counts
export function lowLimit(tabs, now = Date.now()) {
  for (const [name, from, words] of WINDOWS) {
    const seen = tabs.map(t => t.usage?.[name]).filter(w => w && (!w.resets || w.resets > now) && w.used >= from).sort((a, b) => b.used - a.used)[0];
    if (seen) return { id: `${name}:${seen.resets}:${seen.used >= 95 ? 2 : 1}`, words, used: seen.used, resets: seen.resets };
  }
  return null;
}

export function createLimitWarning() {
  const box = document.getElementById('limit-warn');
  box.querySelector('button').onclick = () => { localStorage.setItem(KEY, box.dataset.id); box.hidden = true; };
  return function render(tabs) {
    const low = lowLimit(tabs);
    box.hidden = !low || localStorage.getItem(KEY) === low.id;
    if (box.hidden) return;
    box.dataset.id = low.id;
    const at = low.resets ? new Date(low.resets).toLocaleString(LOCALE, { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    box.querySelector('span').textContent = L(`${low.words} sınırın %${low.used} dolu.${at ? ` ${at} sıfırlanır.` : ''} Uzun bir iş vermeden önce düşün, yarıda kalabilir.`, `Your ${low.words} limit is ${low.used}% used.${at ? ` Resets ${at}.` : ''} A long job may stop halfway.`);
  };
}
