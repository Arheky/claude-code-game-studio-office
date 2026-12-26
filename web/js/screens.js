// What each monitor shows, by what its owner is doing.
import { L, LOCALE } from './i18n.js';
export function drawScreen(screen, mode, kind, color, time) {
  const g = screen.g, w = 384, h = 232;
  const back = g.createLinearGradient(0, 0, 0, h);
  back.addColorStop(0, mode === 'waiting' ? '#4a3208' : '#111a34'); back.addColorStop(1, mode === 'waiting' ? '#2a1c04' : '#090d1c');
  g.fillStyle = back; g.fillRect(0, 0, w, h);
  if (mode === 'idle') { // a calm desktop with a clock
    g.globalAlpha = .28; g.fillStyle = color;
    g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .3, h * .45 + Math.sin(time * .4) * 12, w * .6, h * .7); g.quadraticCurveTo(w * .85, h * .88, w, h * .55); g.lineTo(w, h); g.fill();
    g.globalAlpha = .8; g.fillStyle = '#dfe6ff'; g.font = '300 54px "Segoe UI"'; g.textAlign = 'center';
    g.fillText(new Date().toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' }), w / 2, h * .46); g.globalAlpha = 1;
  } else if (mode === 'waiting') {
    const pulse = .65 + Math.sin(time * 5) * .35;
    g.globalAlpha = pulse; g.fillStyle = '#ffc247'; g.beginPath(); g.arc(w / 2, h * .42, 52, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#2a1c04'; g.font = '800 72px "Segoe UI"'; g.textAlign = 'center'; g.fillText('?', w / 2, h * .42 + 25);
    g.fillStyle = '#ffe2a6'; g.font = '600 26px "Segoe UI"'; g.fillText(L('Seni bekliyor', 'Waiting for you'), w / 2, h - 30);
  } else {
    g.fillStyle = '#ffffff10'; g.fillRect(0, 0, w, 24);
    for (let i = 0; i < 3; i++) { g.fillStyle = ['#ff6b6b', '#ffc247', '#34d399'][i]; g.beginPath(); g.arc(14 + i * 16, 12, 5, 0, 7); g.fill(); }
    g.fillStyle = color; g.fillRect(70, 5, 90, 19);
    const step = Math.floor(time * (kind === 'code' || kind === 'run' ? 5 : 2));
    if (kind === 'web') {
      g.fillStyle = '#222c55'; g.beginPath(); g.roundRect(16, 34, w - 32, 22, 11); g.fill();
      for (let i = 0; i < 6; i++) { const y = 68 + (i % 3) * 52, x = 16 + (i > 2 ? 180 : 0); g.fillStyle = i === step % 6 ? color : '#2c3a6e'; g.fillRect(x, y, 44, 40); g.fillStyle = '#aab6e8'; g.fillRect(x + 52, y + 8, 100, 7); g.fillStyle = '#5d6aa0'; g.fillRect(x + 52, y + 23, 74, 6); }
    } else if (kind === 'read' || kind === 'search') {
      g.fillStyle = '#151c38'; g.fillRect(0, 24, 90, h);
      for (let i = 0; i < 9; i++) { g.fillStyle = i === step % 9 ? color : '#46517f'; g.fillRect(12, 38 + i * 21, 56 + (i * 13 % 20), 6); }
      for (let i = 0; i < 9; i++) { g.fillStyle = (i + step) % 5 ? '#7f8bbd' : color; g.fillRect(108, 38 + i * 21, 120 + ((i * 47 + step * 9) % 140), 7); }
    } else {
      g.fillStyle = '#ffffff0a'; g.fillRect(0, 24, 30, h);
      for (let i = 0; i < 11; i++) {
        const n = i + step, indent = (n * 7 % 4) * 18, y = 36 + i * 17;
        g.fillStyle = '#4a5585'; g.fillRect(9, y, 12, 6);
        if (kind === 'run') { g.fillStyle = n % 6 === 0 ? '#ffd58a' : '#7ee787'; g.fillRect(40, y, 30 + (n * 53 % 230), 7); }
        else { g.fillStyle = ['#8ab4f8', '#c4b5fd', '#f9a8d4', '#86efac'][n * 5 % 4]; const a = 24 + (n * 37 % 70); g.fillRect(40 + indent, y, a, 7); g.fillStyle = '#e2e8f0'; g.fillRect(48 + indent + a, y, 20 + (n * 29 % 90), 7); }
      }
      if (Math.floor(time * 3) % 2) { g.fillStyle = '#fff'; g.fillRect(40, 36 + 10 * 17 + 9, 8, 3); }
    }
  }
  screen.tex.needsUpdate = true;
}
