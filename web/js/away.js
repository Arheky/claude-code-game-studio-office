// "While you were away": after a quiet spell, what finished, who is waiting and what was found.
import { L, LOCALE } from './i18n.js';

const KEY = 'office-seen', OFF = 'office-away', GAP = 5 * 60 * 1000;

export function createAway({ demo, key, go, onOff }) {
  const card = document.getElementById('away');
  const list = card.querySelector('ul');
  let saved = 0;

  const off = () => localStorage.getItem(OFF) === 'off';
  const pref = document.getElementById('pref-away');
  const set = on => { localStorage.setItem(OFF, on ? 'on' : 'off'); pref.checked = on; if (!on) card.hidden = true; };
  pref.checked = !off();
  pref.onchange = () => set(pref.checked);

  async function back(since) {
    if (off()) return;
    const res = await fetch(`/api/away?since=${since}`, { headers: { 'x-office-key': key() } });
    if (!res.ok) return;
    const { events, waiting, findings } = await res.json();
    if (!events.length && !waiting.length && !findings.length) return;
    const clock = t => new Date(t).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
    const WHAT = { done: L('işini bitirdi', 'finished'), needs: L('senden yanıt istedi', 'asked for you'), closed: L('kapandı', 'closed') };
    const row = (kind, text, id) => {
      const li = document.createElement('li');
      li.className = kind;
      const b = document.createElement(id ? 'button' : 'span');
      b.textContent = text;
      if (id) { b.type = 'button'; b.onclick = () => { card.hidden = true; go(id); }; }
      li.append(b);
      return li;
    };
    list.replaceChildren(
      ...waiting.map(w => row('wait', `${w.name}: ${L('şu an seni bekliyor', 'is waiting for you now')}`, w.id)),
      ...events.filter(e => e.kind !== 'needs').reverse().map(e => row(e.kind, `${clock(e.t)}  ${e.name} ${WHAT[e.kind]}`, e.kind === 'done' ? e.id : null)),
      ...findings.map(f => row('found', `${f.name}: ${L(`${f.open} açık test bulgusu`, `${f.open} open test findings`)}`)),
    );
    card.hidden = false;
  }

  if (!demo) {
    const here = () => {
      const now = Date.now(), seen = Number(localStorage.getItem(KEY)) || 0;
      if (now - saved < 2000) return;
      saved = now;
      localStorage.setItem(KEY, String(now));
      if (seen && now - seen >= GAP) back(seen).catch(() => {});
    };
    for (const type of ['pointermove', 'pointerdown', 'keydown']) addEventListener(type, here, { capture: true, passive: true });
    addEventListener('focus', here);
    here();
  }
  card.querySelector('.away-close').onclick = () => { card.hidden = true; };
  const stop = card.querySelector('.away-off');
  stop.onclick = () => {
    set(false);
    onOff(L('Kart kapatıldı. “?” penceresinden yeniden açabilirsin.', 'The card is off. You can turn it on again in the “?” window.'));
  };
}
