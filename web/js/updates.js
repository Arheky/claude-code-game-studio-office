// The new-version notice: asked once, then a small card when there is something newer.
import { L } from './i18n.js';

const LATER = 'office-update-later', RELEASES = 'https://github.com/Arheky/claude-code-game-studio-office/releases/tag/';
const el = (tag, cls, text) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, text === undefined ? {} : { textContent: text });

export function createUpdateNotice({ demo, key }) {
  const box = document.getElementById('update'), pref = document.getElementById('pref-update');
  let state = null, drawn = '';
  const call = async body => {
    const res = await fetch('/api/updates', { method: body ? 'POST' : 'GET', headers: { 'x-office-key': key(), 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
    if (res.ok) { state = await res.json(); render(); }
  };
  const answer = on => call({ on }).catch(() => {});

  function render() {
    pref.checked = state?.on === true;
    // the question waits until the first tour is over
    const ask = state && state.on === null && localStorage.getItem('office-tour') === 'seen';
    const news = state?.latest && localStorage.getItem(LATER) !== state.latest;
    const want = ask ? 'ask' : news ? state.latest : '';
    box.hidden = !want;
    if (!want || want === drawn) { drawn = want; return; }
    drawn = want;
    const foot = el('div', 'report-foot');
    const button = (text, run) => { const b = el('button', '', text); b.type = 'button'; b.onclick = run; return b; };
    if (ask) {
      foot.append(button(L('Haber ver', 'Tell me'), () => answer(true)), button(L('Hayır', 'No'), () => answer(false)));
      box.replaceChildren(el('b', '', L('Yeni sürüm çıkınca haber vereyim mi?', 'Tell you when a new version is out?')),
        el('p', 'who', L('Açarsan ofis günde bir kez GitHub’dan sürüm numarasına bakar. GitHub IP adresini görür; başka bir şey gönderilmez.', 'If you say yes, the office looks up the version number on GitHub once a day. GitHub sees your IP address; nothing else is sent.')), foot);
    } else {
      const link = el('a', '', L('Nasıl güncellenir', 'How to update'));
      Object.assign(link, { href: `${RELEASES}v${state.latest}`, target: '_blank', rel: 'noopener noreferrer' });
      foot.append(link, button(L('Sonra', 'Later'), () => { localStorage.setItem(LATER, state.latest); render(); }));
      box.replaceChildren(el('b', '', L(`Yeni sürüm: v${state.latest}`, `New version: v${state.latest}`)),
        el('p', 'who', L(`Sende v${state.current} var. Güncellemeden önce ofisi kapat.`, `You have v${state.current}. Close the office before updating.`)), foot);
    }
  }

  if (demo) { pref.closest('label').hidden = true; return; }
  pref.onchange = () => answer(pref.checked);
  const look = () => call().catch(() => {});
  setTimeout(look, 1500);
  setInterval(look, 60 * 60 * 1000);
  setInterval(render, 2000);
}
