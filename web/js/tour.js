// The first visit: a walk through the office that names every tool, with the tool's own icon beside it.
// Shown once to whoever opens the office for the first time; the help window opens it again.
import { L } from './i18n.js';
import { CONTROLS } from './guide.js';

// each step may list controls; their names and descriptions come from the guide's list
const STEPS = () => [
  {
    title: L('Stüdyona hoş geldin', 'Welcome to your studio'),
    text: L('Burası Claude Code ekibinin ofisi. Her masada bir uzman oturur; kimin çalıştığını, ne yaptığını ve seni kimin beklediğini buradan görürsün. Kısaca her şeyi gezelim.', 'This is the office of your Claude Code team. A specialist sits at every desk; see who is working, on what, and who is waiting for you. A short walk through everything.'),
  },
  {
    target: '.stats',
    title: L('Kim seni bekliyor?', 'Who is waiting for you?'),
    text: L('Onay ya da yanıt isteyen olunca sayı sarıya döner ve kısa bir ses çalar. Sayıya tıklarsan o oturuma gidersin.', 'When someone needs an approval or an answer the number turns yellow and a chime plays. Click it to go to that session.'),
  },
  {
    target: '.layouts',
    title: L('Üç görünüm', 'Three views'),
    text: L('“Ofis” yalnız 3B stüdyoyu, “Yan yana” ofisle terminali birlikte, “Terminal” yalnız terminali gösterir.', '“Office” shows the 3D studio, “Side by side” the office with the terminal, “Terminal” only the terminal.'),
  },
  {
    target: '#sessions',
    title: L('Birden çok oturum', 'Several sessions'),
    text: L('Stüdyo tektir, her oturum ayrı bir iştir ve kendi rengini taşır. İki oturum açınca üstte bir çubuk çıkar; bir renge tıklayınca ofis yalnız o işi gösterir.', 'There is one studio; every session is a separate job with its own colour. With two sessions open a bar appears on top; click a colour to see only that job.'),
  },
  {
    target: '#dock .dockbar',
    title: L('Gerçek Claude Code terminali', 'A real Claude Code terminal'),
    text: L('“Yeni oturum” ile bir proje aç. Normal terminalde ne yapıyorsan burada da yaparsın; her proje ayrı sekmede çalışır.', 'Open a project with “New session”. Everything you do in a terminal works here; each project runs in its own tab.'),
  },
  {
    target: '.session-tools',
    title: L('Oturum araçları', 'Session tools'),
    text: L('Sesle yazma, telefondan devam ve geri alma, açık bir Claude oturumu olunca görünür.', 'Voice typing, the phone hand-off and rewind appear when a Claude session is open.'),
    tools: ['#b-mic', '#b-phone', '#b-rewind', '#b-mirror'],
  },
  {
    target: 'nav .project',
    title: L('Oyunun hafızası', 'Your game’s memory'),
    text: L('Konuşma bitse de kaybolmayan yerler ve oyunu denemen için bir düğme.', 'What outlives a conversation, and a button to try the game.'),
    tools: ['#b-board', '#b-idea', '#b-finding', '#b-album', '#b-play'],
  },
  {
    target: 'nav .view',
    title: L('Ofiste dolaş', 'Look around'),
    text: L('Sürükleyerek döndür, tekerlekle yaklaş. Bir çalışana tıklarsan kartı açılır ve ona hazır görev verebilirsin.', 'Drag to turn, scroll to zoom. Click a worker to open their card and give them a ready-made task.'),
    tools: ['#b-all', '#b-follow', '#b-panel'],
  },
  {
    title: L('Kendiliğinden gelenler', 'Things that come to you'),
    text: L('“Sıraya al” dediğin fikir ya da bulgu, oturum boşa çıkınca altta önerilir; sen tıklamadan yazılmaz. Bir süre uzak kalırsan “Sen yokken” kartı olanları özetler; istersen kapatabilirsin.', 'An idea or finding you queued is offered at the bottom when the session is free; nothing is typed without your click. After a while away, the “While you were away” card sums up what happened; you can switch it off.'),
  },
  {
    target: '#b-help',
    title: L('Unutursan buradan bak', 'Forgot something? Look here'),
    text: L('“?” düğmesinde kısayollar, ayarlar ve bu tur var. Oradaki “Bu ne?”, ekrandaki her düğmeyi yerinde açıklar.', 'The “?” button holds shortcuts, settings and this tour. “What is this?” in there explains every button where it sits.'),
  },
  {
    title: L('İlk oyunun', 'Your first game'),
    text: L('“Yeni oturum” ile bir klasör aç ve /yeni-oyun yaz. Stüdyo birkaç soru sorup oynanabilir bir taslak çıkarır.', 'Open a folder with “New session” and type /new-game. The studio asks a few questions and builds a playable draft.'),
  },
];

export function createTour() {
  let layer = null, at = 0;
  const end = () => { layer?.remove(); layer = null; localStorage.setItem('office-tour', 'seen'); removeEventListener('keydown', keys, true); removeEventListener('resize', redraw); };
  let redraw = () => {};
  const keys = e => {
    if (e.key === 'Escape') { e.stopPropagation(); end(); return; }
    e.stopPropagation(); // the office's own shortcuts wait until the tour is over
    if (e.key !== 'Tab') return;
    const buttons = [...layer.querySelectorAll('button:not([hidden])')], on = buttons.indexOf(document.activeElement);
    e.preventDefault();
    buttons[(on + (e.shiftKey ? buttons.length - 1 : 1)) % buttons.length].focus();
  };

  function start() {
    if (layer) return;
    // every target is on screen in the side by side view
    document.querySelector('[data-layout=split]')?.click();
    const steps = STEPS(), about = new Map(CONTROLS().map(([selector, ...words]) => [selector, words]));
    layer = document.createElement('div'); layer.id = 'tour';
    layer.innerHTML = '<div class="spot"></div><div class="bubble" role="dialog" aria-modal="true" aria-labelledby="tour-title"><small></small><h2 id="tour-title"></h2><p></p><ul></ul><div class="tour-foot"><button type="button" class="ghost tour-skip"></button><span></span><button type="button" class="ghost tour-back"></button><button type="button" class="primary"></button></div></div>';
    document.body.append(layer);
    const [spot, bubble] = layer.children, [count, title, text, list, foot] = bubble.children, [skip, , back, next] = foot.children;
    skip.textContent = L('Turu geç', 'Skip');
    back.textContent = L('Geri', 'Back');
    skip.onclick = end;
    addEventListener('keydown', keys, true);
    at = 0;
    const show = () => {
      const step = steps[at];
      count.textContent = `${at + 1} / ${steps.length}`;
      title.textContent = step.title; text.textContent = step.text;
      list.hidden = !step.tools;
      list.replaceChildren(...(step.tools ?? []).map(selector => {
        const [name, does] = about.get(selector);
        const li = document.createElement('li'), icon = document.querySelector(`${selector} svg`)?.cloneNode(true), words = document.createElement('span');
        words.append(Object.assign(document.createElement('b'), { textContent: name }), does);
        li.append(...[icon, words].filter(Boolean));
        return li;
      }));
      back.hidden = at === 0;
      next.textContent = at === steps.length - 1 ? L('Başla', 'Start') : L('İleri', 'Next');
      const target = step.target && document.querySelector(step.target)?.getBoundingClientRect();
      const box = target?.width ? target : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
      Object.assign(spot.style, { left: `${box.left - 8}px`, top: `${box.top - 8}px`, width: `${box.width ? box.width + 16 : 0}px`, height: `${box.height ? box.height + 16 : 0}px` });
      const w = Math.min(420, innerWidth - 24);
      bubble.style.width = `${w}px`;
      const below = box.top + box.height < innerHeight / 2;
      const top = !box.width ? (innerHeight - bubble.offsetHeight) / 2 : below ? box.top + box.height + 20 : box.top - bubble.offsetHeight - 20;
      bubble.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, box.left + box.width / 2 - w / 2))}px`;
      bubble.style.top = `${Math.max(12, Math.min(innerHeight - bubble.offsetHeight - 12, top))}px`;
      next.focus();
    };
    next.onclick = () => { if (++at < steps.length) show(); else end(); };
    back.onclick = () => { at--; show(); };
    redraw = show;
    addEventListener('resize', redraw);
    requestAnimationFrame(show); // after the layout switch
  }
  return { start, seen: () => localStorage.getItem('office-tour') === 'seen' };
}
