// The first five minutes: a short walk through the office, shown once to someone with no project yet.
import { L } from './i18n.js';

const STEPS = () => [
  [null, L('Stüdyona hoş geldin', 'Welcome to your studio'), L('Burası Claude Code ekibinin ofisi. Her masada bir uzman oturur; çalışanı, ne yaptığını ve seni bekleyeni buradan görürsün.', 'This is the office of your Claude Code team. A specialist sits at every desk; see who is working, on what, and who is waiting for you.')],
  ['.stats', L('Kim seni bekliyor?', 'Who is waiting for you?'), L('Onay ya da yanıt isteyen olunca sayı sarıya döner ve kısa bir ses çalar. Tıklarsan o oturuma gidersin.', 'When someone needs an approval or an answer the number turns yellow and a chime plays. Click it to go there.')],
  ['.layouts', L('Terminal ofisin içinde', 'The terminal lives in the office'), L('“Yan yana” görünümünde gerçek Claude Code oturumları açılır. Normal terminalde ne yapıyorsan burada da yaparsın.', 'The side by side view opens real Claude Code sessions. Everything you do in a terminal works here.')],
  ['#b-board', L('Proje panosu', 'The project board'), L('Oyununun aşaması, kapı kontrol listesi, bekleyen kararlar ve riskler burada. Boşken örnek panoya bakabilirsin.', 'Your game’s stage, gate checklist, pending decisions and risks. While it is empty, look at the sample board.')],
  [null, L('İlk oyunun', 'Your first game'), L('Terminal görünümünde “Yeni oturum” ile bir klasör aç ve /yeni-oyun yaz. Stüdyo birkaç soru sorup oynanabilir bir taslak çıkarır.', 'In the terminal view choose “New session”, make a folder and type /new-game. The studio asks a few questions and builds a playable draft.')],
];

export function createTour() {
  let layer = null;
  const end = () => { layer?.remove(); layer = null; localStorage.setItem('office-tour', 'seen'); removeEventListener('keydown', keys, true); };
  const keys = e => {
    if (e.key === 'Escape') { e.stopPropagation(); end(); return; }
    e.stopPropagation(); // the office's own shortcuts wait until the tour is over
    if (e.key !== 'Tab') return;
    const buttons = [...layer.querySelectorAll('button')], at = buttons.indexOf(document.activeElement);
    e.preventDefault();
    buttons[(at + 1) % buttons.length].focus();
  };

  function start() {
    if (layer) return;
    const steps = STEPS();
    layer = document.createElement('div'); layer.id = 'tour';
    layer.innerHTML = '<div class="spot"></div><div class="bubble" role="dialog" aria-modal="true" aria-labelledby="tour-title"><small></small><h2 id="tour-title"></h2><p></p><div><button type="button" class="ghost"></button><button type="button" class="primary"></button></div></div>';
    document.body.append(layer);
    const [spot, bubble] = layer.children, [count, title, text, row] = bubble.children, [skip, next] = row.children;
    skip.textContent = L('Geç', 'Skip');
    skip.onclick = end;
    addEventListener('keydown', keys, true);
    let at = 0;
    const show = () => {
      const [selector, head, body] = steps[at];
      count.textContent = `${at + 1} / ${steps.length}`;
      title.textContent = head; text.textContent = body;
      next.textContent = at === steps.length - 1 ? L('Başla', 'Start') : L('İleri', 'Next');
      const target = selector && document.querySelector(selector)?.getBoundingClientRect();
      const box = target?.width ? target : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
      Object.assign(spot.style, { left: `${box.left - 8}px`, top: `${box.top - 8}px`, width: `${box.width ? box.width + 16 : 0}px`, height: `${box.height ? box.height + 16 : 0}px` });
      const w = Math.min(380, innerWidth - 24), below = box.top + box.height < innerHeight / 2;
      bubble.style.width = `${w}px`;
      bubble.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, box.left + box.width / 2 - w / 2))}px`;
      bubble.style.top = box.width ? `${below ? box.top + box.height + 20 : box.top - bubble.offsetHeight - 20}px` : `${innerHeight / 2 - bubble.offsetHeight / 2}px`;
      next.focus();
    };
    next.onclick = () => { if (++at < steps.length) show(); else end(); };
    show();
  }
  return { start, seen: () => localStorage.getItem('office-tour') === 'seen' };
}
