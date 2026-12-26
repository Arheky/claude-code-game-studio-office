// A short shower of confetti and one line of good news, shown when a stage gate is approved.
const COLORS = ['#f5b544', '#34d399', '#8ab4f8', '#f472b6', '#e8ecff'];

export function celebrate(text) {
  document.getElementById('celebrate')?.remove();
  const layer = document.createElement('div'); layer.id = 'celebrate';
  const line = document.createElement('p'); line.setAttribute('role', 'status'); line.textContent = text;
  for (let i = 0; i < 90; i++) {
    const bit = document.createElement('i');
    bit.style.cssText = `left:${Math.random() * 100}%;background:${COLORS[i % COLORS.length]};animation-duration:${2.2 + Math.random() * 2}s;animation-delay:${Math.random() * .8}s;--drift:${(Math.random() - .5) * 220}px;--spin:${(Math.random() - .5) * 1400}deg`;
    layer.append(bit);
  }
  layer.append(line);
  // a modal dialog sits above everything else, so the good news goes inside it
  (document.querySelector('dialog[open]') || document.body).append(layer);
  setTimeout(() => layer.remove(), 5200);
}
