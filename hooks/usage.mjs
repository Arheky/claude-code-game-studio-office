// What Claude Code tells its status line, kept small: context fill and the account's usage limits.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };

// The status line the user already has, by the usual precedence: the office must not take it away.
export function userStatusLine(projectDir, env = process.env) {
  const home = env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
  const files = [
    ...(projectDir ? ['settings.local.json', 'settings.json'].map(f => path.join(projectDir, '.claude', f)) : []),
    path.join(home, 'settings.json'),
  ];
  for (const file of files) {
    const line = readJson(file)?.statusLine;
    if (line?.type === 'command' && typeof line.command === 'string') return line;
  }
  return null;
}

const percent = n => Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : null;
const limit = w => percent(w?.used_percentage) === null ? null : { used: percent(w.used_percentage), resets: Number.isFinite(w.resets_at) ? w.resets_at * 1000 : 0 };

// running totals of the session, only when Claude Code reports them
function spent(cost) {
  const out = {}, num = v => Number.isFinite(v) && v >= 0;
  if (num(cost?.total_cost_usd)) out.cost = cost.total_cost_usd;
  if (num(cost?.total_duration_ms)) out.ms = cost.total_duration_ms;
  const lines = [cost?.total_lines_added, cost?.total_lines_removed].filter(num);
  if (lines.length) out.lines = lines.reduce((a, b) => a + b, 0);
  return out;
}

export function readUsage(input) {
  return {
    context: percent(input?.context_window?.used_percentage),
    five: limit(input?.rate_limits?.five_hour),
    seven: limit(input?.rate_limits?.seven_day),
    ...spent(input?.cost),
  };
}
