// One list of what every control does, and the "What is this?" mode that shows it on the live screen.
// The first-run tour reads the same list, so the two never disagree.
import { L } from './i18n.js';

// selector, name, what it does
export const CONTROLS = () => [
  ['.stats', L('Ekibin durumu', 'Team status'), L('Kaç kişi çalışıyor, seni bekliyor, hazır. “Seni bekliyor”a tıklarsan o oturuma gidersin.', 'How many are working, waiting for you, ready. Click “waiting for you” to go to that session.')],
  ['.layouts', L('Görünüm', 'View'), L('Yalnız ofis, ofisle terminal yan yana ya da yalnız terminal.', 'The office only, office and terminal side by side, or the terminal only.')],
  ['#sessions', L('Oturumlar', 'Sessions'), L('Her oturumun bir rengi var. Birine tıklayınca ofis yalnız onun işini gösterir; “Tümü” hepsini.', 'Every session has a colour. Click one to see only its work in the office; “All” shows everything.')],
  ['#update', L('Yeni sürüm', 'New version'), L('Yeni sürüm çıkınca haber verir. Kendiliğinden hiçbir şey indirmez; yardım penceresinden kapatılır.', 'Tells you when a new version is out. It downloads nothing by itself; switch it off in the help window.')],
  ['#report', L('Ne değişti?', 'What changed?'), L('İş bitince düzenlenen dosyalar, test sonucu ve çalışan uzmanlar. Komutla değiştirilen dosyalar sayılmaz.', 'After a job: edited files, test result and who worked. Files changed by commands are not counted.')],
  ['#b-album', L('Albüm', 'Album'), L('Oyundan ara sıra görüntü sakla; yolculuğu sırayla görürsün.', 'Keep pictures of the game now and then and see its journey in order.')],
  ['#b-play', L('Oyna', 'Play'), L('Oyunu kendi sekmesinde başlatır. İlk seferde komutu sorar.', 'Starts the game in its own tab. Asks for the command the first time.')],
  ['#limits', L('Kullanım sınırı', 'Usage limits'), L('Claude kullanım hakkının ne kadarının dolduğu.', 'How much of your Claude allowance is used.')],
  ['#b-sound', L('Sesli uyarılar', 'Sound alerts'), L('Seni bekleyen olunca çalan sesi açar ya da kapatır.', 'Turns the “someone is waiting” chime on or off.')],
  ['#b-help', L('Yardım ve ayarlar', 'Help and settings'), L('Kısayollar, ayarlar, tur ve bu açıklama modu. Kısayolu: ?', 'Shortcuts, settings, the tour and this explain mode. Shortcut: ?')],
  ['#link', L('Bağlantı', 'Connection'), L('Ofis programına bağlı olup olmadığın.', 'Whether the page is connected to the office program.')],
  ['.new[data-new]', L('Yeni oturum', 'New session'), L('Bir proje, yeni oyun ya da eski bir konuşma aç.', 'Open a project, a new game or an earlier conversation.')],
  ['#b-mic', L('Sesle yaz', 'Voice typing'), L('Konuş, Claude Code yazıya çevirsin.', 'Speak, Claude Code types it.')],
  ['#b-phone', L('Telefondan devam', 'Continue on your phone'), L('Oturumu Claude uygulamasından sürdür.', 'Carry on from the Claude app.')],
  ['#b-rewind', L('Geri al', 'Rewind'), L('Koda ve konuşmaya eski bir noktadan dön.', 'Go back to an earlier point of code and conversation.')],
  ['#b-mirror', L('Android telefon', 'Android phone'), L('Ekranı yansıt, görüntü al, oynanışı kaydet.', 'Mirror the screen, take shots, record gameplay.')],
  ['#b-pair', L('İki ekran', 'Two screens'), L('İki oturumu yan yana gösterir.', 'Shows two sessions side by side.')],
  ['#b-smaller', L('Yazıyı küçült', 'Smaller text'), L('Terminal yazısını küçültür.', 'Makes the terminal text smaller.')],
  ['#b-larger', L('Yazıyı büyüt', 'Larger text'), L('Terminal yazısını büyütür.', 'Makes the terminal text larger.')],
  ['#b-full', L('Tam ekran', 'Full screen'), L('Tarayıcı kısayolları da terminale gider.', 'Browser shortcuts go to the terminal too.')],
  ['#todos', L('Görevler', 'Tasks'), L('Claude’un şu an üzerinde çalıştığı iş listesi.', 'The task list Claude is working through.')],
  ['#b-board', L('Pano', 'Board'), L('Aşama, kapılar, bekleyen kararlar, riskler ve kullanım. Kısayolu: P', 'Stage, gates, pending decisions, risks and usage. Shortcut: P')],
  ['#b-idea', L('Fikirler', 'Ideas'), L('Aklına geleni, çalışan oturumu bölmeden not et. Kısayolu: I', 'Note a thought without interrupting the session. Shortcut: I')],
  ['#b-finding', L('Bulgular', 'Findings'), L('Oyun denenirken bulunanlar, görüntüleriyle. Kısayolu: T', 'What testing found, with pictures. Shortcut: T')],
  ['#b-all', L('Tüm ofis', 'Whole office'), L('Kamerayı geri çeker.', 'Steps the camera back.')],
  ['#b-follow', L('Takip et', 'Follow'), L('Kamera o an çalışanı izler.', 'The camera follows whoever is working.')],
  ['#b-panel', L('Ekip', 'Team'), L('Ofis görünümünde herkesin listesi ve akış.', 'In the office view, everyone and the activity feed.')],
];

export function createGuide() {
  let layer = null;
  const end = () => {
    layer?.remove(); layer = null;
    removeEventListener('keydown', keys, true); removeEventListener('resize', draw);
  };
  const keys = e => {
    if (e.key === 'Escape' || e.key === '?') { e.preventDefault(); e.stopPropagation(); end(); return; }
    if (e.key !== 'Tab') e.stopPropagation();
  };
  function draw() {
    const [bar, tip] = layer.children;
    layer.querySelectorAll('.hot').forEach(e => e.remove());
    tip.hidden = true;
    for (const [selector, name, about] of CONTROLS()) {
      const box = document.querySelector(selector)?.getBoundingClientRect();
      if (!box?.width || getComputedStyle(document.querySelector(selector)).visibility === 'hidden') continue;
      const hot = document.createElement('button');
      hot.type = 'button'; hot.className = 'hot';
      hot.setAttribute('aria-label', `${name}: ${about}`);
      Object.assign(hot.style, { left: `${box.left - 2}px`, top: `${box.top - 2}px`, width: `${box.width + 4}px`, height: `${box.height + 4}px` });
      const show = e => {
        e?.stopPropagation();
        tip.replaceChildren(Object.assign(document.createElement('b'), { textContent: name }), about);
        tip.hidden = false;
        const below = box.top < innerHeight / 2;
        tip.style.left = `${Math.max(12, Math.min(innerWidth - tip.offsetWidth - 12, box.left + box.width / 2 - tip.offsetWidth / 2))}px`;
        tip.style.top = `${below ? box.bottom + 12 : Math.max(12, box.top - tip.offsetHeight - 12)}px`;
        layer.querySelectorAll('.hot').forEach(h => h.classList.toggle('on', h === hot));
      };
      hot.onpointerenter = show; hot.onfocus = show; hot.onclick = show;
      layer.append(hot);
    }
    bar.querySelector('button').focus();
  }
  function start() {
    if (layer) return end();
    layer = document.createElement('div'); layer.id = 'guide';
    layer.innerHTML = '<div class="guide-bar" role="status"><b></b><span></span><button type="button" class="primary"></button></div><p class="guide-tip" role="tooltip" hidden></p>';
    const bar = layer.firstChild;
    bar.querySelector('b').textContent = L('Bu ne?', 'What is this?');
    bar.querySelector('span').textContent = L('Çerçeveli bir şeyin üstüne gel. Hiçbir şey çalışmaz.', 'Point at anything outlined. Nothing will run.');
    const done = bar.querySelector('button');
    done.textContent = L('Bitti', 'Done');
    done.onclick = end;
    layer.onclick = e => { if (e.target === layer) end(); };
    document.body.append(layer);
    addEventListener('keydown', keys, true);
    addEventListener('resize', draw);
    draw();
  }
  return { start };
}
