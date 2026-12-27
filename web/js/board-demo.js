// Sample project for ?demo=1, so the board can be seen without a running game.
import { L } from './i18n.js';

const gate = (status = '', date = '', note = '') => ({ status, date, note });

export function demoRecord(kind) {
  return {
    title: kind === 'gates' ? L('Aşama 1 kapı raporu', 'Stage 1 gate report') : L('Motor seçimi', 'Choice of engine'),
    date: '2026-04-11',
    text: kind === 'gates'
      ? L('## Öneri\n**Geçsin.** Çekirdek döngü oynanabiliyor.\n\n| Ölçüt | Durum | Kanıt |\n|---|---|---|\n| Tasarım belgesi | Karşılandı | docs/01-gdd.md |\n| Testler | Karşılandı | 42/42 |\n\n## Riskler\n- Eski telefonlarda performans henüz ölçülmedi.',
          '## Recommendation\n**Pass.** The core loop is playable.\n\n| Criterion | Status | Evidence |\n|---|---|---|\n| Design document | Met | docs/01-gdd.md |\n| Tests | Met | 42/42 |\n\n## Risks\n- Performance on older phones is not measured yet.')
      : L('## Karar\nGodot 4.\n\n## Gerekçe\n- Ücretsiz ve açık kaynak\n- 2B için güçlü\n\n## Elenenler\n- Daha ağır bir motor: derleme boyutu büyük',
          '## Decision\nGodot 4.\n\n## Why\n- Free and open source\n- Strong for 2D\n\n## Rejected\n- A heavier engine: large build size'),
  };
}

export function demoBoard() {
  return {
    projects: [{ id: 'a', name: L('Örnek Oyun', 'Sample Game') }],
    board: {
      id: 'a', name: L('Örnek Oyun', 'Sample Game'), updated: Date.now() - 240000,
      game: L('Örnek Oyun', 'Sample Game'), summary: L('Yıldız bahçesi kurduğun sakin bir bulmaca', 'A calm puzzle where you grow a garden of stars'),
      facts: ['Android', 'Godot 4', L('Reklamsız, tek satın alma', 'No ads, one-time purchase')],
      stage: 2, stageName: '2', goal: L('Tek bölümü yayın kalitesine getirmek', 'Bring one level to release quality'),
      gates: [gate('approved', '2026-03-02'), gate('approved', '2026-04-11'), gate('waiting'), gate(), gate(), gate(), gate()],
      decisions: [L('Müzik: sakin piyano mu, hafif elektronik mi?', 'Music: calm piano or light electronic?'), L('İlk bölümde ipucu düğmesi olsun mu?', 'Should the first level have a hint button?')],
      active: [L('Bahçe ekranının ışığı', 'Lighting of the garden screen'), L('Kayıt dosyasının sürümlenmesi', 'Versioning the save file')],
      risks: [{ text: L('Eski telefonlarda kare düşmesi', 'Frame drops on older phones'), level: L('Orta / Yüksek', 'Medium / High'), plan: '' }],
      accepted: [], releases: [], budget: '',
      spending: [{ date: '2026-04-02', what: L('Ses paketi', 'Sound pack'), tool: '', approved: '$12', spent: '$12' }],
      next: L('Dikey kesiti gerçek telefonda ölç', 'Measure the vertical slice on a real phone'),
      done: L('Dokunma hissi ve parçacıklar iyileştirildi', 'Improved touch feel and particles'), lastDate: '2026-04-20',
      gateReports: [{ name: 'g', title: L('Aşama 1 kapı raporu', 'Stage 1 gate report'), date: '2026-04-11' }],
      records: [{ name: 'd', title: L('Motor seçimi', 'Choice of engine'), date: '2026-03-05' }, { name: 'e', title: L('Sanat yönü', 'Art direction'), date: '2026-03-02' }],
      checklist: {
        stage: 2, report: { name: 'g', date: '2026-04-18' },
        files: [],
        criteria: [
          { status: 'met', text: L('Dilim hedef cihazda performans bütçeleri içinde', 'The slice runs within budget on the target device'), proof: L('60 FPS, orta segment telefon', '60 FPS on a mid-range phone') },
          { status: 'met', text: L('Kayıt ve yükleme çalışıyor, biçim sürümlü', 'Save and load work, the format is versioned'), proof: L('12 test', '12 tests') },
          { status: 'partly', text: L('Görsel ve işitsel yön onaylandı', 'Visual and audio direction approved'), proof: L('Müzik kararı bekliyor', 'Music decision pending') },
          { status: 'unmet', text: L('Açık S1 ya da S2 hata yok', 'No open S1 or S2 bug'), proof: L('1 açık S2: kayıt ekranı', '1 open S2: save screen') },
        ],
      },
      usage: [{ project: 'OrnekOyun', cost: 4.2, ms: 7200000, sessions: 3 }, { project: '.', cost: 0.8, ms: 1500000, sessions: 1 }],
      ideas: [L('Bölüm sonunda ödül sandığı olsun (2026-10-02)', 'A reward chest at the end of a level (2026-10-02)'), L('Ana ekrana günlük görev düğmesi (2026-10-01)', 'A daily quest button on the home screen (2026-10-01)')],
      backlog: { count: 14, top: [L('Bölüm seçme ekranı', 'Level select screen'), L('Erişilebilirlik: renk körü modu', 'Accessibility: colour blind mode'), L('Mağaza görselleri', 'Store screenshots')] },
    },
  };
}
