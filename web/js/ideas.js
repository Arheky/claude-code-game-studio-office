// The idea box: note a thought now, take it to a session when you are ready.
import { L } from './i18n.js';

export function createIdeas({ demo, key, give, current, queue }) {
  const $ = id => document.getElementById(id);
  const headers = () => ({ 'x-office-key': key() });
  let sample = L(['Bölüm sonunda ödül sandığı olsun (örnek)', 'Ana ekrana günlük görev düğmesi (örnek)'], ['A reward chest at the end of a level (sample)', 'A daily quest button on the home screen (sample)']);

  const note = (text, good) => { $('idea-note').textContent = text; $('idea-note').className = good ? 'good' : ''; };
  const project = () => $('idea-project').value;

  function show(ideas) {
    $('idea-list').replaceChildren(...ideas.map(text => {
      const li = document.createElement('li'), span = document.createElement('span'), talk = document.createElement('button');
      const [, words, date] = text.match(/^(.*?)\s*\((\d{4}-\d{2}-\d{2})\)$/s) ?? [null, text, ''];
      span.textContent = words;
      if (date) span.append(Object.assign(document.createElement('small'), { className: 'when', textContent: date }));
      talk.type = 'button';
      talk.textContent = L('Konuş', 'Discuss');
      talk.onclick = () => {
        if (demo) return note(L('Bu demo: gerçek ofiste fikir öndeki oturuma yazılır.', 'This is the demo: in a real office the idea is typed into the session in front.'));
        const result = give(L(`studio/BACKLOG.md fikir kutusundaki şu fikri konuşalım, etkisini ve önerini söyle: ${text}`, `Let's discuss this idea from the idea box in studio/BACKLOG.md, tell me its impact and your recommendation: ${text}`), project());
        if (result.ok) $('ideas').close(); else note(result.why);
      };
      const later = document.createElement('button');
      later.type = 'button';
      later.textContent = L('Sıraya al', 'Queue');
      later.onclick = () => {
        if (demo) return note(L('Bu demo: gerçek ofiste çalışır.', 'This is the demo: it works in a real office.'));
        const prompt = L(`Fikir kutusundaki şu fikri konuşalım, etkisini ve önerini söyle: ${text}`, `Let's discuss this idea from the idea box, tell me its impact and your recommendation: ${text}`);
        note(queue.add(project(), text, prompt) ? L('Sıraya alındı. Oturum boşa çıkınca ofis önerir.', 'Queued. The office offers it when the session is free.') : L('Zaten sırada.', 'Already queued.'), true);
      };
      li.append(span, later, talk);
      return li;
    }));
    if (!ideas.length) {
      const li = document.createElement('li');
      li.className = 'none';
      li.textContent = L('Bu projede henüz fikir yok.', 'No idea in this project yet.');
      $('idea-list').append(li);
    }
  }

  async function load() {
    if (demo) return show(sample);
    const res = await fetch(`/api/ideas?project=${encodeURIComponent(project())}`, { headers: headers() });
    if (res.ok) show((await res.json()).ideas);
  }

  async function open() {
    if ($('ideas').open) return;
    note('');
    $('ideas').showModal();
    try {
      const all = demo ? [{ id: 'sample', name: L('Örnek Oyun', 'Sample Game') }] : await fetch('/api/projects', { headers: headers() }).then(r => r.ok ? r.json() : []);
      all.sort((a, b) => (b.updated || 0) - (a.updated || 0));
      $('idea-project').replaceChildren(...all.map(p => new Option(p.id === '.' ? L('Stüdyo ana klasörü', 'Studio home folder') : p.name, p.id)));
      // the project of the session in front, else the one used last time
      const wanted = [current(), localStorage.getItem('office-idea-project')].find(id => all.some(p => p.id === id));
      if (wanted) $('idea-project').value = wanted;
      await load();
    } catch { note(L('Ofise ulaşılamadı.', 'The office could not be reached.')); }
    $('idea-text').focus();
  }

  $('idea-form').onsubmit = async e => {
    e.preventDefault();
    const text = $('idea-text').value.trim();
    if (!text) return;
    if (demo) { sample = [text, ...sample]; $('idea-text').value = ''; show(sample); return note(L('Demo: fikir kaydedilmez.', 'Demo: the idea is not saved.'), true); }
    try {
      const res = await fetch('/api/idea', { method: 'POST', headers: { ...headers(), 'Content-Type': 'application/json' }, body: JSON.stringify({ project: project(), text }) });
      const body = await res.json();
      if (!res.ok) return note(body.error);
      localStorage.setItem('office-idea-project', project());
      $('idea-text').value = '';
      show(body.ideas);
      note(L('Not edildi. Çalışan oturum etkilenmedi.', 'Noted. The running session was not touched.'), true);
    } catch { note(L('Ofise ulaşılamadı.', 'The office could not be reached.')); }
  };
  $('idea-project').onchange = () => { note(''); load(); };
  $('ideas-close').onclick = () => $('ideas').close();

  return { open };
}
