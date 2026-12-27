// Test findings: what was found while trying the game, with pictures, for the session and the user.
import { L } from './i18n.js';

export function createFindings({ demo, key, give, current, queue }) {
  const $ = id => document.getElementById(id);
  const headers = () => ({ 'x-office-key': key() });
  const sample = [{ index: 0, status: 'open', title: L('Ana düğme küçük (örnek)', 'The main button is small (sample)'), did: L('Ana ekranda Oyna’ya bastım', 'Pressed Play on the home screen'), expected: L('Tek dokunuşta açılsın', 'Opens on one tap'), saw: L('İki kez basmak gerekti', 'Needed two taps') }];
  const STATUS = { open: L('Açık', 'Open'), fixed: L('Düzeltildi', 'Fixed'), later: L('Sonra', 'Later') };
  const project = () => $('finding-project').value;
  const note = (text, good) => { $('finding-note').textContent = text; $('finding-note').className = good ? 'good' : ''; };
  const demoNote = () => note(L('Bu demo: gerçek ofiste çalışır.', 'This is the demo: it works in a real office.'));
  const prompt = f => L(`studio/TEST-FINDINGS.md içindeki şu bulguyu ele al, düzelt, aynı ekranı yeniden denetle ve bulguyu işaretle: ${f.title}`, `Take this finding from studio/TEST-FINDINGS.md, fix it, check the same screen again and mark the finding: ${f.title}`);

  async function send(url, body) {
    const res = await fetch(url, { method: 'POST', headers: { ...headers(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data.findings;
  }

  function picture(path, caption) {
    const figure = document.createElement('figure'), img = document.createElement('img'), text = document.createElement('figcaption');
    text.textContent = img.alt = caption;
    figure.append(img, text);
    fetch(`/api/finding/image?${new URLSearchParams({ project: project(), path })}`, { headers: headers() })
      .then(res => res.ok ? res.blob() : Promise.reject())
      .then(blob => { const url = URL.createObjectURL(blob); img.onload = () => URL.revokeObjectURL(url); img.src = url; })
      .catch(() => { text.textContent = `${caption}: ${L('görüntü bulunamadı', 'picture not found')}`; });
    return figure;
  }

  const button = (text, run) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = run; return b; };

  function item(f) {
    const li = document.createElement('li'), details = document.createElement('details'), summary = document.createElement('summary');
    li.className = f.status;
    const badge = document.createElement('em');
    badge.textContent = STATUS[f.status];
    summary.append(badge, document.createTextNode(f.title));
    details.append(summary);
    for (const [k, name] of [['did', L('Yaptım', 'Did')], ['expected', L('Beklenen', 'Expected')], ['saw', L('Gördüğüm', 'Saw')]]) {
      if (!f[k]) continue;
      const p = document.createElement('p'), b = document.createElement('b');
      b.textContent = `${name}: `;
      p.append(b, f[k]);
      details.append(p);
    }
    const shots = document.createElement('div');
    shots.className = 'finding-shots';
    details.ontoggle = () => {
      if (!details.open || shots.childElementCount || demo) return;
      if (f.before) shots.append(picture(f.before, L('Önce', 'Before')));
      if (f.after) shots.append(picture(f.after, L('Sonra', 'After')));
    };
    const actions = document.createElement('div');
    actions.className = 'finding-actions';
    actions.append(
      button(L('Düzelttir', 'Have it fixed'), () => {
        if (demo) return demoNote();
        const result = give(prompt(f), project());
        if (result.ok) $('findings').close(); else note(result.why);
      }),
      button(L('Sıraya al', 'Queue'), () => {
        if (demo) return demoNote();
        note(queue.add(project(), f.title, prompt(f)) ? L('Sıraya alındı. Oturum boşa çıkınca ofis önerir.', 'Queued. The office offers it when the session is free.') : L('Zaten sırada.', 'Already queued.'), true);
      }),
      ...Object.keys(STATUS).filter(s => s !== f.status).map(s => button(STATUS[s], async () => {
        if (demo) return demoNote();
        try { show(await send('/api/finding/status', { project: project(), index: f.index, title: f.title, status: s })); note(''); }
        catch (e) { note(e.message); }
      })),
    );
    details.append(shots, actions);
    li.append(details);
    return li;
  }

  function show(findings) {
    const order = { open: 0, later: 1, fixed: 2 };
    $('finding-list').replaceChildren(...[...findings].sort((a, b) => order[a.status] - order[b.status] || b.index - a.index).map(item));
    if (!findings.length) {
      const li = document.createElement('li');
      li.className = 'none';
      li.textContent = L('Henüz bulgu yok. Bir oturuma “oyunu dene” dediğinde bulduklarını buraya yazar.', 'No finding yet. When you ask a session to test the game, it writes what it finds here.');
      $('finding-list').append(li);
    }
  }

  async function load() {
    if (demo) return show(sample);
    const res = await fetch(`/api/findings?project=${encodeURIComponent(project())}`, { headers: headers() });
    if (res.ok) show((await res.json()).findings);
  }

  $('finding-form').onsubmit = async e => {
    e.preventDefault();
    const title = $('finding-text').value.trim();
    if (!title) return;
    if (demo) return demoNote();
    try {
      show(await send('/api/finding', { project: project(), title }));
      $('finding-text').value = '';
      note(L('Eklendi.', 'Added.'), true);
    } catch (error) { note(error.message); }
  };
  $('finding-project').onchange = () => { note(''); load(); };
  $('findings-close').onclick = () => $('findings').close();

  return {
    async open() {
      if ($('findings').open) return;
      note('');
      $('findings').showModal();
      try {
        const all = demo ? [{ id: 'sample', name: L('Örnek Oyun', 'Sample Game') }] : await fetch('/api/projects', { headers: headers() }).then(r => r.ok ? r.json() : []);
        all.sort((a, b) => (b.updated || 0) - (a.updated || 0));
        $('finding-project').replaceChildren(...all.map(p => new Option(p.id === '.' ? L('Stüdyo ana klasörü', 'Studio home folder') : p.name, p.id)));
        if (all.some(p => p.id === current())) $('finding-project').value = current();
        await load();
      } catch { note(L('Ofise ulaşılamadı.', 'The office could not be reached.')); }
    },
  };
}
