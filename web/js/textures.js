// Every surface in the studio is painted here, so the project ships no image files.
import { LOCALE } from './i18n.js';
import * as THREE from 'three';

let seed = 11;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function canvasTexture(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

function speckle(g, w, h, count, alpha, size = 2) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = rnd() < .5 ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha})`;
    g.fillRect(rnd() * w, rnd() * h, size, size);
  }
}

// Oak boards with grain and knots, plus a matching roughness map so light slides over them.
export function woodFloor() {
  const planks = [];
  const W = 2048, H = 1448, ph = 34;
  for (let y = 0; y < H; y += ph) for (let x = -rnd() * 300; x < W;) { const len = 190 + rnd() * 260; planks.push({ x, y, len, tone: rnd() }); x += len; }
  const color = canvasTexture(W, H, g => {
    for (const p of planks) {
      g.fillStyle = `hsl(${23 + p.tone * 7},${34 + p.tone * 8}%,${27 + p.tone * 8}%)`;
      g.fillRect(p.x, p.y, p.len, ph);
      for (let k = 0; k < 7; k++) {
        const yy = p.y + 3 + rnd() * (ph - 6);
        g.strokeStyle = rnd() < .6 ? 'rgba(40,18,6,.16)' : 'rgba(255,214,170,.09)';
        g.lineWidth = .6 + rnd() * 1.4; g.beginPath(); g.moveTo(p.x + 2, yy);
        g.bezierCurveTo(p.x + p.len * .3, yy + rnd() * 7 - 3.5, p.x + p.len * .65, yy + rnd() * 7 - 3.5, p.x + p.len - 2, yy + rnd() * 3 - 1.5); g.stroke();
      }
      if (rnd() < .12) { g.fillStyle = 'rgba(45,20,8,.45)'; g.beginPath(); g.ellipse(p.x + rnd() * p.len, p.y + ph / 2, 5 + rnd() * 6, 2.5 + rnd() * 2, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(20,8,2,.5)'; g.fillRect(p.x, p.y, 1.5, ph); g.fillRect(p.x, p.y, p.len, 1);
      g.fillStyle = 'rgba(255,225,190,.1)'; g.fillRect(p.x + 1.5, p.y + 1, p.len - 2, 1);
    }
    speckle(g, W, H, 26000, .045);
  });
  const rough = canvasTexture(W / 2, H / 2, g => {
    g.scale(.5, .5);
    for (const p of planks) { const v = 105 + p.tone * 55; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(p.x, p.y, p.len, ph); g.fillStyle = '#eee'; g.fillRect(p.x, p.y, 2, ph); g.fillRect(p.x, p.y, p.len, 2); }
  }, { srgb: false });
  return { color, rough };
}

// A woven department carpet with rounded corners, a fine inlay and the department name woven in.
export function carpet(w, d, tint, name) {
  const px = 110, W = Math.round(w * px), H = Math.round(d * px);
  return canvasTexture(W, H, g => {
    const base = new THREE.Color(tint).lerp(new THREE.Color('#141726'), .74);
    g.beginPath(); g.roundRect(0, 0, W, H, 42); g.clip();
    g.fillStyle = `#${base.getHexString()}`; g.fillRect(0, 0, W, H);
    const soft = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * .65);
    soft.addColorStop(0, 'rgba(255,255,255,.07)'); soft.addColorStop(1, 'rgba(0,0,0,.18)');
    g.fillStyle = soft; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 4) { g.fillStyle = `rgba(0,0,0,${.05 + rnd() * .06})`; g.fillRect(0, y, W, 1.5); }
    for (let x = 0; x < W; x += 4) { g.fillStyle = `rgba(255,255,255,${rnd() * .035})`; g.fillRect(x, 0, 1.5, H); }
    speckle(g, W, H, W * H / 90, .09, 2);
    g.strokeStyle = tint; g.globalAlpha = .75; g.lineWidth = 7; g.beginPath(); g.roundRect(22, 22, W - 44, H - 44, 28); g.stroke();
    g.globalAlpha = .35; g.lineWidth = 2; g.beginPath(); g.roundRect(40, 40, W - 80, H - 80, 18); g.stroke();
    g.globalAlpha = .95; g.fillStyle = `#${new THREE.Color(tint).lerp(new THREE.Color('#ffffff'), .35).getHexString()}`;
    g.font = '600 54px "Segoe UI Variable Display","Segoe UI",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '6px';
    g.fillText(name.toLocaleUpperCase(LOCALE), W / 2, H - 82);
  });
}

// Soft contact shadow: the cheap, stable stand-in for ambient occlusion under furniture.
export const softShadow = () => canvasTexture(128, 128, g => {
  g.shadowColor = '#000'; g.shadowBlur = 30; g.shadowOffsetX = 200;
  g.fillStyle = '#000'; g.beginPath(); g.roundRect(34 - 200, 34, 60, 60, 16); g.fill();
});

export const radialGlow = () => canvasTexture(128, 128, g => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.38)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});

export const sky = () => canvasTexture(16, 512, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h);
  s.addColorStop(0, '#05071a'); s.addColorStop(.45, '#0d1233'); s.addColorStop(.75, '#171a45'); s.addColorStop(1, '#2a1f4d');
  g.fillStyle = s; g.fillRect(0, 0, w, h);
});

export function skyline() {
  return canvasTexture(768, 620, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, '#0a1234'); s.addColorStop(.55, '#2b2a68'); s.addColorStop(.85, '#8a4a78'); s.addColorStop(1, '#d9806a');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let i = 0; i < 140; i++) { g.globalAlpha = rnd() * .8; g.fillRect(rnd() * w, rnd() * h * .45, 2, 2); }
    g.globalAlpha = .9; g.fillStyle = '#ffe9c4'; g.beginPath(); g.arc(w * .76, h * .19, 30, 0, 7); g.fill(); g.globalAlpha = 1;
    for (const [color, base, lit] of [['#2a2a5c', .46, .14], ['#191b42', .6, .24], ['#0b0d24', .76, .3]]) {
      for (let x = 0; x < w;) {
        const bw = 36 + rnd() * 70, top = h * base + rnd() * h * .2 - h * .08;
        g.fillStyle = color; g.fillRect(x, top, bw, h - top);
        for (let yy = top + 12; yy < h; yy += 17) for (let xx = x + 8; xx < x + bw - 10; xx += 14)
          if (rnd() < lit) { g.fillStyle = rnd() < .75 ? '#ffcf7a' : '#8fd8ff'; g.globalAlpha = .55 + rnd() * .45; g.fillRect(xx, yy, 6, 8); g.globalAlpha = 1; }
        x += bw + 4;
      }
    }
  });
}

// One storey grid of lit and dark windows for the buildings around the studio.
export const facade = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#171b38'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#262c52'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 4); // floor slabs
  for (let y = 14; y < h; y += 64) for (let x = 10; x < w; x += 42) {
    g.fillStyle = '#343b68'; g.fillRect(x - 2, y - 2, 26, 38);
    const lit = rnd() < .2;
    const glass = g.createLinearGradient(0, y, 0, y + 34);
    const [top, bottom] = lit ? (rnd() < .75 ? ['#ffdc9a', '#d98f45'] : ['#bfe8ff', '#4d8fc0']) : ['#202752', '#0d1028'];
    glass.addColorStop(0, top); glass.addColorStop(1, bottom);
    g.fillStyle = glass; g.fillRect(x, y, 22, 34);
    g.fillStyle = 'rgba(10,12,30,.55)'; g.fillRect(x + 10, y, 2, 34);
    if (lit && rnd() < .4) g.fillRect(x, y, 22, 6 + rnd() * 16); // a blind
    g.fillStyle = '#414979'; g.fillRect(x - 3, y + 36, 28, 3); // sill
  }
}, { repeat: [1, 1] });

export const plaster = () => canvasTexture(512, 512, (g, w, h) => {
  g.fillStyle = '#2b3050'; g.fillRect(0, 0, w, h); speckle(g, w, h, 16000, .035, 3);
}, { repeat: [6, 1.4] });
