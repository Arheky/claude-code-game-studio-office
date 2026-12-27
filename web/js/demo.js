// Scripted sample activity for previewing the office without a running session (?demo=1).
import { L } from './i18n.js';
import { ROLES } from './roster.js';

export function startDemo(emit) {
  const script = [
    ['main', 'working', 'team', L('Ekibi yönlendiriyor', 'Directing the team')], ['gameplay-programmer', 'working', 'code', L('Kod yazıyor', 'Writing code')],
    ['qa-lead', 'working', 'run', L('Komut çalıştırıyor', 'Running a command')], ['art-director', 'working', 'read', L('Dosya okuyor', 'Reading a file')],
    ['security-lead', 'waiting', 'ask', L('Onayını bekliyor', 'Waiting for your approval')], ['web', 'working', 'web', L('Web araştırıyor', 'Researching the web')],
    ['economy-designer', 'working', 'code', L('Kod yazıyor', 'Writing code')],
  ];
  const agents = Object.fromEntries(ROLES.map(r => [r.id, { mode: 'idle', kind: 'idle', label: L('Hazır', 'Ready'), count: 0, jobs: [], doneAt: 0 }]));
  const feed = [];
  let id = 0;
  const SECOND = new Set(['art-director', 'web', 'economy-designer']);
  const set = ([role, mode, kind, label]) => {
    const since = Date.now() - 95000, sid = SECOND.has(role) ? 's2' : 's1';
    const jobs = [{ sid, mode, kind, label, since, count: 1 }];
    if (role === 'gameplay-programmer') jobs.push({ sid: 's2', mode: 'working', kind: 'run', label: L('Komut çalıştırıyor', 'Running a command'), since, count: 1 });
    agents[role] = { ...agents[role], mode, kind, label, count: jobs.length, jobs, doneAt: 0, since };
    feed.unshift({ id: ++id, t: Date.now(), role, who: ROLES.find(r => r.id === role).name, text: label, sid });
    feed.length = Math.min(feed.length, 14);
  };
  const done = Date.now() - 60000;
  const reports = [{ id: 'demo', sid: 's2', t: done, ms: 720000, term: '', project: L('İkinci Oyun', 'Second Game'), files: ['player.ts', 'shop.ts', 'level-3.json', 'hud.css', 'sfx.ts', 'save.ts'], count: 6, tests: { pass: 23, fail: 1 }, who: [L('Oynanış Kodu', 'Gameplay Code'), L('Test', 'QA')] }];
  const send = () => emit({ reports, now: Date.now(), project: L('Örnek Oyun', 'Sample Game'), stage: L('2 Dikey kesit', '2 Vertical slice'), agents, feed, sessions: [
    { sid: 's1', project: L('Örnek Oyun', 'Sample Game'), stage: L('2 Dikey kesit', '2 Vertical slice'), term: '', color: 0, todos: null },
    { sid: 's2', project: L('İkinci Oyun', 'Second Game'), stage: L('1 Ön yapım', '1 Pre-production'), term: '', color: 1, todos: null },
  ], todos: { done: 2, total: 5, items: [
    [L('Dikey kesit planını çıkar', 'Plan the vertical slice'), 'completed'], [L('Yıldız bahçesi ışıklandırması', 'Light the star garden'), 'completed'], [L('Dokunma hissini ayarla', 'Tune the touch feel'), 'in_progress'],
    [L('Kayıt testlerini yaz', 'Write the save tests'), 'pending'], [L('Telefonda performans ölç', 'Measure performance on a phone'), 'pending']].map(([text, status]) => ({ text, status })) } });
  const past = {
    'art-director': [[L('Dosya okuyor', 'Reading a file'), 'art-guide.md'], [L('Kod yazıyor', 'Writing code'), 'lighting.js'], [L('Komut çalıştırıyor', 'Running a command'), L('Yeni sahnenin görüntüsünü al', 'Screenshot the new scene')], [L('Görev aldı', 'Got a task'), L('Ofis görsellerini incele', 'Review the office visuals')]],
    'gameplay-programmer': [[L('Kod yazıyor', 'Writing code'), 'player-controller.ts'], [L('Komut çalıştırıyor', 'Running a command'), L('Birim testlerini çalıştır', 'Run unit tests')], [L('Kodda arıyor', 'Searching the code'), 'spawnEnemy']],
  };
  script.forEach(set);
  for (const [role, list] of Object.entries(past)) Object.assign(agents[role], { recent: list.map(([text, detail], i) => ({ t: Date.now() - i * 240000, text, detail })), finished: 3, task: list.at(-1)[1] });
  send();
  let i = 0;
  setInterval(() => {
    const [role, , kind, label] = script[++i % script.length];
    const on = agents[role].mode !== 'idle';
    if (on) { agents[role] = { ...agents[role], mode: 'idle', kind: 'idle', label: L('Hazır', 'Ready'), count: 0, jobs: [], doneAt: Date.now() }; }
    else set([role, role === 'security-lead' ? 'waiting' : 'working', kind, label]);
    send();
  }, 7000);
}
