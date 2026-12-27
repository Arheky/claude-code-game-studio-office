// Usage per project and day, built from what each session's status line reports. The numbers are
// running totals of a session, so only the growth between two readings is added.
import fs from 'node:fs';

const KEYS = ['cost', 'ms', 'lines'];
export const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function createHistory(file) {
  let data = {};
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch {}
  const last = new Map(), counted = new Set();

  return {
    record(session, project, usage, now = new Date()) {
      if (!project || project === '__proto__' || !usage || !KEYS.some(k => Number.isFinite(usage[k]))) return;
      // the first reading is the baseline: a resumed session arrives with its old totals
      const before = last.get(session);
      last.set(session, usage);
      if (!before) return;
      const grown = Object.fromEntries(KEYS.map(k => {
        const a = before[k] ?? 0, b = usage[k] ?? a;
        return [k, b >= a ? b - a : b]; // /clear starts the count again
      }));
      if (!KEYS.some(k => grown[k] > 0)) return;
      const today = (data[day(now)] ||= {});
      if (!Object.hasOwn(today, project)) today[project] = { cost: 0, ms: 0, lines: 0, sessions: 0 };
      const row = today[project];
      for (const k of KEYS) row[k] += grown[k];
      const key = `${day(now)}|${session}`;
      if (!counted.has(key)) { counted.add(key); row.sessions++; }
      for (const d of Object.keys(data).sort().slice(0, -90)) delete data[d];
      try { fs.writeFileSync(file, JSON.stringify(data)); } catch {}
    },
    // totals per project over the last `days` days, the most expensive first
    summary(days, now = new Date()) {
      const from = day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1)), out = Object.create(null);
      for (const [d, projects] of Object.entries(data)) {
        if (d < from) continue;
        for (const [project, row] of Object.entries(projects)) {
          if (project === '__proto__') continue;
          const sum = (out[project] ||= { project, cost: 0, ms: 0, lines: 0, sessions: 0 });
          for (const k of [...KEYS, 'sessions']) sum[k] += row[k] ?? 0;
        }
      }
      return Object.values(out).sort((a, b) => b.cost - a.cost);
    },
  };
}
