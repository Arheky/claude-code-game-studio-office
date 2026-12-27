// The Android phone panel: mirror, screenshot to a session, recording, before/after pictures.
import { L, LOCALE } from './i18n.js';

export function createPhone({ demo, api, key, fail, paste }) {
  const $ = id => document.getElementById(id);
  const WHY = {
    elsewhere: L('Yansıtma penceresi zaten başka yerden açık. O pencereyi kapat.', 'A mirror window is already open from elsewhere. Close that window.'),
    'no-phone': L('USB ile bağlı telefon yok. Kabloyu ve USB hata ayıklamayı denetle.', 'No phone on USB. Check the cable and USB debugging.'),
    unauthorized: L('Telefonda bu bilgisayara USB hata ayıklama izni ver.', 'Allow USB debugging for this computer on the phone.'),
    many: L('USB’de birden fazla telefon var. Yalnız biri bağlı kalsın.', 'More than one phone is on USB. Leave only one connected.'),
    'no-adb': L('adb bulunamadı. Android platform-tools kurulu olmalı.', 'adb was not found. Android platform-tools must be installed.'),
    failed: L('Olmadı. scrcpy güncel mi, telefonun kilidi açık mı denetle.', 'That did not work. Check that scrcpy is up to date and the phone is unlocked.'),
  };
  const INSTALL = { win32: 'winget install --exact Genymobile.scrcpy', darwin: 'brew install scrcpy android-platform-tools', linux: 'https://github.com/Genymobile/scrcpy/blob/master/doc/linux.md' };
  let mirroring = false, recording = false, files = [], picked = [], current = null;

  const when = f => new Date(f.time).toLocaleString(LOCALE, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });

  async function picture(name) {
    const res = await fetch(`/api/phone/file?name=${encodeURIComponent(name)}`, { headers: { 'x-office-key': key() } });
    if (!res.ok) throw new Error(L('Dosya okunamadı.', 'The file could not be read.'));
    return URL.createObjectURL(await res.blob());
  }

  function paint() {
    const button = $('b-mirror');
    button.setAttribute('aria-pressed', mirroring);
    button.classList.toggle('recording', recording);
    for (const id of ['device-view', 'device-control']) $(id).setAttribute('aria-pressed', false);
    $('device-view').textContent = mirroring ? L('Yansıtmayı kapat', 'Stop mirroring') : L('Yansıt: izle', 'Mirror: watch');
    $('device-control').hidden = mirroring;
    $('device-record').textContent = recording ? L('Kaydı durdur', 'Stop recording') : L('Kayıt başlat', 'Record');
    $('device-record').classList.toggle('on', recording);
  }

  function hideShown() {
    $('device-preview').hidden = $('device-compare').hidden = $('device-add').hidden = true;
  }

  // one capture: preview and offer it to the session; two pictures: side by side, older first
  async function show() {
    hideShown();
    for (const b of $('device-files').querySelectorAll('button')) b.setAttribute('aria-pressed', picked.includes(b.dataset.name));
    if (!picked.length) return;
    const chosen = picked.map(n => files.find(f => f.name === n)).filter(Boolean).sort((a, b) => a.time - b.time);
    if (chosen.length === 2) {
      const urls = await Promise.all(chosen.map(f => picture(f.name)));
      $('device-compare').replaceChildren(...chosen.map((f, i) => {
        const figure = document.createElement('figure'), img = document.createElement('img'), caption = document.createElement('figcaption');
        img.src = urls[i];
        img.alt = caption.textContent = `${i ? L('Sonra', 'After') : L('Önce', 'Before')} · ${when(f)}`;
        img.onload = () => URL.revokeObjectURL(urls[i]);
        figure.append(img, caption);
        return figure;
      }));
      $('device-compare').hidden = false;
      return;
    }
    current = chosen[0];
    if (!current) return;
    if (current.kind === 'shot') {
      const url = await picture(current.name), img = $('device-preview').querySelector('img');
      img.onload = () => URL.revokeObjectURL(url);
      img.src = url;
      img.alt = $('device-preview').querySelector('figcaption').textContent = when(current);
      $('device-preview').hidden = false;
    }
    $('device-add').textContent = current.kind === 'shot' ? L('Görüntüyü oturuma ekle', 'Add the picture to the session') : L('Videonun yolunu oturuma ekle', 'Add the video path to the session');
    $('device-add').hidden = false;
  }

  function pick(file) {
    if (picked.includes(file.name)) picked = picked.filter(n => n !== file.name);
    else {
      const pictures = file.kind === 'shot' && picked.every(n => n.startsWith('shot'));
      picked = pictures ? [...picked, file.name].slice(-2) : [file.name];
    }
    show().catch(e => fail(e.message));
  }

  async function refresh() {
    const s = await api('/api/phone');
    mirroring = s.mirror;
    recording = s.recording;
    files = s.files;
    picked = picked.filter(n => files.some(f => f.name === n));
    const ready = s.state === 'ready';
    const heat = s.temperature === null || s.temperature === undefined ? '' : ` · ${s.temperature.toLocaleString(LOCALE)} °C ${s.temperature <= 35 ? L('(performans ölçümü için uygun)', '(cool enough to measure performance)') : L('(sıcak: performans ölçümü yanıltır)', '(warm: performance numbers would mislead)')}`;
    $('device-status').textContent = ready ? `${s.model} · ${L('pil', 'battery')} %${s.battery ?? '?'}${heat}` : WHY[s.state] ?? s.state;
    for (const id of ['device-view', 'device-control', 'device-shot', 'device-record']) $(id).disabled = !ready;
    if (mirroring) $('device-view').disabled = false;
    if (recording) $('device-record').disabled = false;
    $('device-files').replaceChildren(...files.map(f => {
      const item = document.createElement('li'), b = document.createElement('button');
      b.type = 'button';
      b.dataset.name = f.name;
      b.textContent = `${f.kind === 'shot' ? L('Görüntü', 'Picture') : L('Video', 'Video')} ${when(f)}`;
      b.onclick = () => pick(f);
      item.append(b);
      return item;
    }));
    $('device-gallery-title').hidden = !files.length;
    paint();
    await show();
  }

  // every action: one at a time, say why when it did not work, then read the phone again
  async function run(button, work) {
    button.disabled = true;
    try {
      const result = await work();
      await refresh();
      if (result?.state === 'no-scrcpy') { $('device').close(); $('mirror-install').textContent = INSTALL[result.platform] ?? INSTALL.linux; $('mirror').showModal(); }
      else if (WHY[result?.state]) $('device-status').textContent = WHY[result.state];
    } catch (e) { $('device-status').textContent = e.message; button.disabled = false; }
  }

  const mirrorAs = (button, control) => run(button, () => api('/api/mirror', { control }));
  $('device-view').onclick = e => mirrorAs(e.currentTarget, false);
  $('device-control').onclick = e => mirrorAs(e.currentTarget, true);
  $('device-shot').onclick = e => run(e.currentTarget, async () => {
    const result = await api('/api/phone/shot', {});
    if (result.state === 'shot') picked = [result.name];
    return result;
  });
  $('device-record').onclick = e => run(e.currentTarget, async () => {
    const result = await api('/api/phone/record', { on: !recording });
    if (result.state === 'stopped' && result.name) picked = [result.name];
    return result;
  });
  $('device-add').onclick = async () => {
    try {
      const { path } = await api('/api/phone/path', { name: current.name });
      if (!path) return;
      $('device').close();
      paste(`"${path}" `);
    } catch (e) { fail(e.message); }
  };
  $('device-close').onclick = () => $('device').close();
  $('mirror-close').onclick = () => $('mirror').close();
  $('b-mirror').onclick = () => {
    if (demo) return fail(L('Bu demo: gerçek oturumda bu düğme USB ile bağlı Android telefonun panelini açar.', 'This is the demo: in a real session this button opens the panel for the Android phone on USB.'), true);
    hideShown();
    $('device-status').textContent = L('Telefona bakılıyor…', 'Looking for the phone…');
    for (const id of ['device-view', 'device-control', 'device-shot', 'device-record']) $(id).disabled = true;
    $('device').showModal();
    refresh().catch(e => { $('device-status').textContent = e.message; });
  };
  paint();

  return {
    // pushed by the server when a window opens or closes on its own
    changed({ open, recording: now }) {
      const finished = recording && !now;
      mirroring = open;
      recording = now;
      paint();
      if (finished && $('device').open) refresh().catch(() => {});
    },
  };
}
