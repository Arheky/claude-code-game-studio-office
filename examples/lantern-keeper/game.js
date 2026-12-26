// Drawing, input and sound. The rules live in logic.js.
(() => {
  const { trace, turn, solve, lanterns, TURN } = Lantern;
  const tr = navigator.language.startsWith('tr');
  const L = (a, b) => tr ? a : b;
  const $ = id => document.getElementById(id);
  const canvas = $('board'), g = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const save = JSON.parse(localStorage.getItem('lantern-keeper') || '{}'); // level number -> best turns
  const HINTS = [L('Aynaya dokun, ışığı fenere çevir.', 'Tap a mirror to send the light to the lantern.'), L('Işık fenerin içinden geçip yoluna devam eder.', 'Light passes through a lantern and travels on.')];
  HINTS[5] = L('Elmas biçimli prizma ışığı ikiye ayırır.', 'A diamond prism splits the light in two.');

  let level = 0, rows, moves, history, cell = 60, spin = new Map(), lit = new Set(), sparks = [], won = false, cursor = null;
  const open = i => i === 0 || save[i - 1] !== undefined;
  const PAR = LEVELS.map(l => solve(l.rows, l.source).length);
  const stars = (i, n) => n <= PAR[i] ? 3 : n <= PAR[i] + 2 ? 2 : 1;
  const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  let audio = null, sound = localStorage.getItem('lantern-sound') !== 'off';
  function tone(hz, at = 0, length = .35, volume = .08) {
    if (!sound) return;
    audio ||= new AudioContext();
    const osc = audio.createOscillator(), gain = audio.createGain(), start = audio.currentTime + at;
    osc.frequency.value = hz; osc.type = 'sine';
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + .01);
    gain.gain.exponentialRampToValueAtTime(.0005, start + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(start); osc.stop(start + length);
  }

  function load(i) {
    level = i; rows = LEVELS[i].rows; moves = 0; history = []; won = false; sparks = []; spin.clear(); cursor = null;
    lit = trace(rows, LEVELS[i].source).lit;
    $('win').hidden = true;
    $('hint').textContent = HINTS[i] ?? L('Bütün fenerleri yak.', 'Light every lantern.');
    $('label').textContent = L(`Bölüm ${i + 1} / ${LEVELS.length}`, `Level ${i + 1} of ${LEVELS.length}`);
    $('moves').textContent = 0;
    $('levels').replaceChildren(...LEVELS.map((_, n) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = n + 1;
      b.disabled = !open(n); b.className = save[n] !== undefined ? 'done' : '';
      if (save[n] !== undefined) b.title = starText(stars(n, save[n]));
      b.setAttribute('aria-current', n === level);
      b.onclick = () => load(n);
      return b;
    }));
    resize();
  }

  function resize() {
    const box = canvas.parentElement.getBoundingClientRect(), w = rows[0].length + 2, h = rows.length + 2;
    cell = Math.floor(Math.max(28, Math.min(92, (box.width - 8) / w, (box.height - 8) / h)));
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.style.width = `${w * cell}px`; canvas.style.height = `${h * cell}px`;
    canvas.width = w * cell * ratio; canvas.height = h * cell * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function play(x, y) {
    if (won || !TURN[rows[y]?.[x]]) return;
    rows = turn(rows, x, y);
    history.push([x, y]); moves++; $('moves').textContent = moves;
    spin.set(`${x},${y}`, performance.now());
    tone(330, 0, .18);
    const now = trace(rows, LEVELS[level].source).lit;
    [...now].filter(k => !lit.has(k)).forEach((k, i) => {
      tone(660 + now.size * 70, i * .08);
      const [lx, ly] = k.split(',').map(Number);
      for (let n = 0; !calm && n < 18; n++) sparks.push({ x: lx, y: ly, vx: Math.cos(n / 18 * 6.28) * (.5 + Math.random()), vy: Math.sin(n / 18 * 6.28) * (.5 + Math.random()), born: performance.now() });
    });
    lit = now;
    if (lit.size === lanterns(rows)) win();
  }

  function win() {
    won = true;
    save[level] = Math.min(save[level] ?? Infinity, moves);
    localStorage.setItem('lantern-keeper', JSON.stringify(save));
    [523, 659, 784, 1047].forEach((hz, i) => tone(hz, .2 + i * .11, .6));
    const last = level === LEVELS.length - 1;
    $('win-title').textContent = last ? L('Bütün kıyı aydınlandı', 'The whole coast is lit') : L('Fenerler yandı', 'The lanterns are lit');
    $('win-stars').textContent = starText(stars(level, moves));
    $('win-text').textContent = L(`${moves} çevirmede. En azı ${PAR[level]}, en iyin ${save[level]}.`, `In ${moves} turns. Fewest possible ${PAR[level]}, your best ${save[level]}.`);
    $('next').textContent = last ? L('Baştan oyna', 'Play again') : L('Sonraki bölüm', 'Next level');
    const button = $('levels').children[level]; button.className = 'done';
    const after = $('levels').children[level + 1]; if (after) after.disabled = false;
    setTimeout(() => { if (won) { $('win').hidden = false; $('next').focus(); } }, 650);
  }

  const mid = n => (n + 1.5) * cell; // grid to pixels, one cell of margin for the lighthouse

  function glow(x, y, r, color) {
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, color); fill.addColorStop(1, 'transparent');
    g.fillStyle = fill; g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // night sky and slow water behind everything
  const sea = $('sea'), s = sea.getContext('2d');
  const STARS = Array.from({ length: 90 }, (_, i) => [(i * 0.6180339) % 1, (i * 0.4142135) % 1 * .62, i % 7]);
  let seaDrawn = 0;
  function drawSea(now) {
    if (now - seaDrawn < 60 || (calm && seaDrawn && sea.width === innerWidth)) return;
    seaDrawn = now;
    if (sea.width !== innerWidth || sea.height !== innerHeight) { sea.width = innerWidth; sea.height = innerHeight; }
    const W = sea.width, H = sea.height;
    s.clearRect(0, 0, W, H);
    for (const [x, y, k] of STARS) { s.fillStyle = `rgba(220,230,255,${.18 + .22 * (calm ? .5 : (Math.sin(now / 900 + k) + 1) / 2)})`; s.fillRect(x * W, y * H, k ? 1.4 : 2.2, k ? 1.4 : 2.2); }
    for (let i = 0; i < 6; i++) {
      const base = H * (.74 + i * .048);
      s.beginPath(); s.moveTo(0, H);
      for (let x = 0; x <= W + 16; x += 16) s.lineTo(x, base + Math.sin(x / (70 + i * 18) + (calm ? i : now / (1400 + i * 260))) * (4 + i * 1.6));
      s.lineTo(W, H); s.fillStyle = `rgba(${28 - i * 3},${46 - i * 4},${104 - i * 9},.32)`; s.fill();
    }
  }

  function draw(now) {
    drawSea(now);
    requestAnimationFrame(draw);
    const w = rows[0].length, h = rows.length, { source } = LEVELS[level], beam = trace(rows, source);
    g.clearRect(0, 0, (w + 2) * cell, (h + 2) * cell);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      g.fillStyle = (x + y) % 2 ? '#111a3c' : '#0e1634';
      g.beginPath(); g.roundRect(mid(x) - cell / 2 + 2, mid(y) - cell / 2 + 2, cell - 4, cell - 4, cell * .14); g.fill();
    }
    // the beam, drawn as light: wide and faint, then thin and bright
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const flicker = calm ? 1 : .92 + Math.sin(now / 130) * .08;
    for (const [width, color] of [[cell * .34, `rgba(255,170,60,${.12 * flicker})`], [cell * .14, `rgba(255,196,90,${.32 * flicker})`], [cell * .045, '#fff3cf']]) {
      g.strokeStyle = color; g.lineWidth = width; g.beginPath();
      for (const [ax, ay, bx, by] of beam.segments) { g.moveTo(mid(ax), mid(ay)); g.lineTo(mid(bx), mid(by)); }
      g.stroke();
    }
    g.restore();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = rows[y][x], cx = mid(x), cy = mid(y), key = `${x},${y}`;
      if (c === '#') {
        g.fillStyle = '#2b3558'; g.beginPath();
        [[-.32, .28], [-.26, -.12], [-.04, -.32], [.24, -.18], [.34, .28]].forEach(([px, py], i) => g[i ? 'lineTo' : 'moveTo'](cx + px * cell, cy + py * cell));
        g.fill(); g.fillStyle = '#3d4a78'; g.fillRect(cx - cell * .12, cy - cell * .12, cell * .16, cell * .06);
      } else if (c === 'o') {
        const on = beam.lit.has(key);
        if (on) glow(cx, cy, cell * .85, 'rgba(255,190,70,.55)');
        g.fillStyle = on ? '#ffd37a' : '#39446e'; g.beginPath(); g.roundRect(cx - cell * .17, cy - cell * .2, cell * .34, cell * .4, cell * .12); g.fill();
        g.fillStyle = on ? '#8a5a12' : '#232c4e';
        g.fillRect(cx - cell * .21, cy - cell * .26, cell * .42, cell * .08); g.fillRect(cx - cell * .21, cy + cell * .18, cell * .42, cell * .08);
      } else if (TURN[c]) {
        const t = Math.min(1, (now - (spin.get(key) ?? -1e9)) / 180), angle = (c === '/' || c === 'z' ? -1 : 1) * Math.PI / 4;
        const from = calm || t === 1 ? angle : -angle + (angle * 2) * (1 - (1 - t) ** 3);
        g.save(); g.translate(cx, cy); g.rotate(from);
        if (c === 'z' || c === 's') {
          g.fillStyle = 'rgba(140,200,255,.18)'; g.strokeStyle = '#9fd4ff'; g.lineWidth = 2;
          g.beginPath(); g.moveTo(-cell * .38, 0); g.lineTo(0, -cell * .2); g.lineTo(cell * .38, 0); g.lineTo(0, cell * .2); g.closePath(); g.fill(); g.stroke();
        }
        g.fillStyle = '#dfe8ff'; g.shadowColor = '#8ab4f8'; g.shadowBlur = 10;
        g.beginPath(); g.roundRect(-cell * .36, -cell * .045, cell * .72, cell * .09, cell * .045); g.fill();
        g.restore();
      }
      if (cursor && cursor[0] === x && cursor[1] === y) { g.strokeStyle = '#8ab4f8'; g.lineWidth = 2; g.strokeRect(cx - cell / 2 + 3, cy - cell / 2 + 3, cell - 6, cell - 6); }
    }
    // the lighthouse the light comes from
    const lx = mid(source[0]), ly = mid(source[1]);
    glow(lx, ly, cell * .7, 'rgba(255,200,100,.6)');
    g.fillStyle = '#e8ecff'; g.beginPath(); g.moveTo(lx - cell * .2, ly + cell * .32); g.lineTo(lx - cell * .11, ly - cell * .14); g.lineTo(lx + cell * .11, ly - cell * .14); g.lineTo(lx + cell * .2, ly + cell * .32); g.fill();
    g.fillStyle = '#d9534f'; g.fillRect(lx - cell * .15, ly + cell * .04, cell * .3, cell * .09);
    g.fillStyle = '#ffd37a'; g.beginPath(); g.arc(lx, ly - cell * .2, cell * .09, 0, 7); g.fill();
    sparks = sparks.filter(s => now - s.born < 700);
    for (const s of sparks) {
      const age = (now - s.born) / 700;
      g.fillStyle = `rgba(255,214,130,${1 - age})`;
      g.beginPath(); g.arc(mid(s.x) + s.vx * cell * age, mid(s.y) + s.vy * cell * age, cell * .035 * (1 - age), 0, 7); g.fill();
    }
  }

  canvas.onpointerdown = e => {
    const r = canvas.getBoundingClientRect();
    cursor = null;
    play(Math.floor((e.clientX - r.left) / cell) - 1, Math.floor((e.clientY - r.top) / cell) - 1);
  };
  canvas.onkeydown = e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) {
      e.preventDefault();
      cursor = cursor ? [Math.max(0, Math.min(rows[0].length - 1, cursor[0] + step[0])), Math.max(0, Math.min(rows.length - 1, cursor[1] + step[1]))] : [0, 0];
    } else if ((e.key === 'Enter' || e.key === ' ') && cursor) { e.preventDefault(); play(...cursor); }
  };
  addEventListener('keydown', e => {
    if (e.key === 'r') load(level);
    if (e.key === 'z') undo();
  });
  function undo() {
    if (!history.length || won) return;
    const [x, y] = history.pop();
    rows = turn(rows, x, y); spin.set(`${x},${y}`, performance.now()); moves--; $('moves').textContent = moves;
    lit = trace(rows, LEVELS[level].source).lit;
    tone(250, 0, .14);
  }
  $('undo').textContent = L('Geri al', 'Undo');
  $('undo').onclick = undo;
  $('reset').textContent = L('Baştan', 'Restart');
  $('reset').onclick = () => load(level);
  $('next').onclick = () => load((level + 1) % LEVELS.length);
  const bell = () => { $('sound').textContent = sound ? '🔔' : '🔕'; $('sound').setAttribute('aria-pressed', sound); };
  $('sound').onclick = () => { sound = !sound; localStorage.setItem('lantern-sound', sound ? 'on' : 'off'); bell(); tone(520); };
  bell();
  addEventListener('resize', resize);
  const first = LEVELS.findIndex((_, i) => save[i] === undefined);
  load(first < 0 ? 0 : first);
  requestAnimationFrame(draw);
})();
