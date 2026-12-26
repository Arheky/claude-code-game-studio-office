// Where the light goes. Pure functions, shared by the game (a plain script) and the tests.
// Cells: '.' open, '#' rock, '/' '\' mirrors, 'z' 's' prisms (they pass light on AND bend it like / or \), 'o' lantern.
(() => {
  const DIR = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] };
  const SLASH = { right: 'up', up: 'right', left: 'down', down: 'left' };
  const BACK = { right: 'down', down: 'right', left: 'up', up: 'left' };
  const TURN = { '/': '\\', '\\': '/', z: 's', s: 'z' };

  function trace(rows, source) {
    const [sx, sy, sd] = source, seen = new Set(), lit = new Set(), segments = [];
    const beams = [[sx, sy, sd]];
    while (beams.length) {
      let [x, y, d] = beams.pop();
      for (;;) {
        const key = `${x},${y},${d}`;
        if (seen.has(key)) break;
        seen.add(key);
        const nx = x + DIR[d][0], ny = y + DIR[d][1], cell = rows[ny]?.[nx];
        if (cell === undefined || cell === '#') { segments.push([x, y, x + DIR[d][0] * .5, y + DIR[d][1] * .5]); break; }
        segments.push([x, y, nx, ny]);
        x = nx; y = ny;
        if (cell === 'o') lit.add(`${x},${y}`);
        else if (cell === '/') d = SLASH[d];
        else if (cell === '\\') d = BACK[d];
        else if (cell === 'z') beams.push([x, y, SLASH[d]]);
        else if (cell === 's') beams.push([x, y, BACK[d]]);
      }
    }
    return { lit, segments };
  }

  const lanterns = rows => rows.join('').split('o').length - 1;
  const solved = (rows, source) => trace(rows, source).lit.size === lanterns(rows);
  const turn = (rows, x, y) => rows.map((r, j) => j === y && TURN[r[x]] ? r.slice(0, x) + TURN[r[x]] + r.slice(x + 1) : r);

  // fewest turns from here to a solved board, as the list of cells to turn (null if there is none)
  function solve(rows, source) {
    const spots = rows.flatMap((r, y) => [...r].flatMap((c, x) => TURN[c] ? [[x, y]] : []));
    let best = null;
    for (let mask = 0; mask < 1 << spots.length; mask++) {
      const turns = spots.filter((_, i) => mask >> i & 1);
      if (best && turns.length >= best.length) continue;
      if (solved(turns.reduce((b, [x, y]) => turn(b, x, y), rows), source)) best = turns;
    }
    return best;
  }

  globalThis.Lantern = { trace, solved, turn, solve, lanterns, TURN };
})();
