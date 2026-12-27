// The album: a picture of the game now and then, in order, so its road can be seen.
import { L, LOCALE } from './i18n.js';

export function createAlbum({ demo, key, current }) {
  const $ = id => document.getElementById(id);
  const headers = () => ({ 'x-office-key': key(), 'content-type': 'application/json' });
  const note = (text, good) => { $('album-note').textContent = text; $('album-note').className = good ? 'good' : ''; };
  const project = () => $('album-project').value;
  const urls = [];
  // a picture is fetched when it scrolls into view, not all of them at once
  const seen = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) if (isIntersecting) { seen.unobserve(target); target.load(); }
  }, { rootMargin: '200px' });

  async function load() {
    seen.disconnect();
    urls.splice(0).forEach(URL.revokeObjectURL);
    const items = demo ? [] : await fetch(`/api/album?project=${encodeURIComponent(project())}`, { headers: headers() }).then(r => r.json()).then(r => r.pictures);
    $('album-list').replaceChildren(...await Promise.all(items.map(async item => {
      const li = document.createElement('li'), img = document.createElement('img'), when = document.createElement('b'), words = document.createElement('span'), remove = document.createElement('button');
      const address = `/api/album/file?project=${encodeURIComponent(project())}&name=${item.name}`;
      img.load = async () => {
        const res = await fetch(address, { headers: headers() });
        if (res.ok) { img.src = URL.createObjectURL(await res.blob()); urls.push(img.src); }
      };
      seen.observe(img);
      when.textContent = new Date(item.time).toLocaleString(LOCALE, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      words.textContent = item.note;
      img.alt = item.note || when.textContent;
      img.onclick = () => li.classList.toggle('big');
      remove.type = 'button'; remove.textContent = L('Sil', 'Delete');
      remove.onclick = async () => {
        if (!remove.dataset.armed) { remove.dataset.armed = 1; remove.textContent = L('Emin misin?', 'Sure?'); setTimeout(() => { delete remove.dataset.armed; remove.textContent = L('Sil', 'Delete'); }, 3000); return; }
        await fetch('/api/album/remove', { method: 'POST', headers: headers(), body: JSON.stringify({ project: project(), name: item.name }) });
        load();
      };
      li.append(img, when, words, remove);
      return li;
    })));
    if (!items.length) $('album-list').replaceChildren(Object.assign(document.createElement('li'), { className: 'none', textContent: L('Henüz görüntü yok. Oyun açıkken “Pencereden al” de; zamanla oyunun yolculuğu burada dizilir.', 'No picture yet. With the game open press “From a window”; its journey lines up here over time.') }));
    else $('album-list').scrollTop = $('album-list').scrollHeight;
  }

  async function add(body) {
    const res = await fetch('/api/album', { method: 'POST', headers: headers(), body: JSON.stringify({ project: project(), note: $('album-text').value, ...body }) });
    const out = await res.json();
    if (!res.ok) return note(out.error);
    $('album-text').value = '';
    note(L('Albüme eklendi.', 'Added to the album.'), true);
    await load();
  }

  // the browser asks which window; one frame is taken and the sharing ends at once
  async function fromWindow() {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    try {
      const video = document.createElement('video');
      video.muted = true; video.srcObject = stream;
      await video.play();
      const scale = Math.min(1, 1600 / video.videoWidth);
      const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(video.videoWidth * scale), height: Math.round(video.videoHeight * scale) });
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      await add({ png: canvas.toDataURL('image/png').split(',')[1] });
    } finally { stream.getTracks().forEach(t => t.stop()); }
  }

  const real = fn => async () => {
    if (demo) return note(L('Bu demo: görüntü gerçek ofiste alınır.', 'This is the demo: pictures are taken in a real office.'));
    note('');
    try { await fn(); } catch (e) { note(e.name === 'NotAllowedError' ? L('Pencere seçilmedi.', 'No window was chosen.') : e.message); }
  };
  $('album-window').onclick = real(fromWindow);
  $('album-phone').onclick = real(() => add({ phone: true }));
  $('album-project').onchange = () => { note(''); load().catch(() => {}); };
  $('album-close').onclick = () => $('album').close();

  return {
    async open(wantedProject) {
      if ($('album').open) return;
      note('');
      $('album-list').replaceChildren(); // nothing from last time under a new error
      $('album').showModal();
      try {
        const all = demo ? [{ id: 'sample', name: L('Örnek Oyun', 'Sample Game') }] : await fetch('/api/projects', { headers: headers() }).then(r => r.ok ? r.json() : []);
        all.sort((a, b) => (b.updated || 0) - (a.updated || 0)); // a game before the home folder
        $('album-project').replaceChildren(...all.map(p => new Option(p.id === '.' ? L('Stüdyo ana klasörü', 'Studio home folder') : p.name, p.id)));
        const wanted = [wantedProject, current()].find(id => all.some(p => p.id === id));
        if (wanted) $('album-project').value = wanted;
        await load();
      } catch { note(L('Albüm okunamadı.', 'The album could not be read.')); }
    },
  };
}
