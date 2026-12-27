// "Play": one click from "it is done" to seeing it run. The first time the user says how the game starts.
import { L } from './i18n.js';

export function createPlay({ demo, key, current, open }) {
  const $ = id => document.getElementById(id);
  const headers = () => ({ 'x-office-key': key(), 'content-type': 'application/json' });
  const note = text => { $('play-note').textContent = text; };
  const projects = async () => demo ? [{ id: 'sample', name: L('Örnek Oyun', 'Sample Game') }] : fetch('/api/projects', { headers: headers() }).then(r => r.ok ? r.json() : []);
  const saved = async id => demo ? { command: '', suggested: 'npm run dev', script: '' } : fetch(`/api/play?project=${encodeURIComponent(id)}`, { headers: headers() }).then(r => r.json());

  async function run(project, command) {
    const res = await fetch('/api/play', { method: 'POST', headers: headers(), body: JSON.stringify({ project, command }) });
    const out = await res.json();
    if (!res.ok) return note(out.error);
    if ($('play').open) $('play').close();
    open(out.id);
  }

  let shown = { command: '', script: '' };
  const script = () => {
    const line = $('play-script');
    line.hidden = !shown.script || $('play-command').value !== shown.command;
    line.textContent = shown.script ? L(`Bu komut şunu çalıştırır: ${shown.script}`, `This command runs: ${shown.script}`) : '';
  };

  // the box stays empty until the answer is here, so one project's command can never be run in another
  async function fill() {
    const id = $('play-project').value;
    $('play-command').value = ''; shown = { command: '', script: '' }; script();
    const found = await saved(id);
    if (id !== $('play-project').value) return;
    const { command, suggested, changed } = found;
    $('play-command').value = command || suggested;
    shown = { command: command || suggested, script: found.script };
    script();
    note(changed ? L('Projedeki betik son onayından beri değişti. Bakıp onayla.', 'The script in the project changed since your last yes. Check it and confirm.') : command ? '' : suggested ? L('Projeye bakıp bir komut önerdim; doğru değilse düzelt.', 'A command suggested from the project’s files; change it if it is wrong.') : L('Oyunu terminalde nasıl başlatıyorsan onu yaz.', 'Write what you type in a terminal to start the game.'));
  }

  async function show(project) {
    if ($('play').open) return;
    note('');
    $('play').showModal();
    try {
      const all = await projects();
      all.sort((a, b) => (b.updated || 0) - (a.updated || 0)); // a game before the home folder
      $('play-project').replaceChildren(...all.map(p => new Option(p.id === '.' ? L('Stüdyo ana klasörü', 'Studio home folder') : p.name, p.id)));
      const wanted = [project, current(), localStorage.getItem('office-play')].find(id => all.some(p => p.id === id));
      if (wanted) $('play-project').value = wanted;
      await fill();
    } catch { note(L('Projeler okunamadı.', 'The projects could not be read.')); }
  }

  $('play-project').onchange = () => fill().catch(() => {});
  $('play-command').oninput = script;
  $('play-close').onclick = () => $('play').close();
  $('play-form').onsubmit = e => {
    e.preventDefault();
    if (demo) return note(L('Bu demo: gerçek ofiste oyun yeni bir sekmede başlar.', 'This is the demo: in a real office the game starts in a new tab.'));
    localStorage.setItem('office-play', $('play-project').value);
    run($('play-project').value, $('play-command').value).catch(err => note(err.message));
  };
  return {
    show,
    // what the report card's button would run, for its tooltip
    peek: async project => (project ? (await saved(project)).command : ''),
    // from the report card: run at once only when the command is known and what it starts is unchanged
    async now(project) {
      const { command, changed } = project ? await saved(project) : {};
      return command && !changed ? run(project, command) : show(project);
    },
  };
}
