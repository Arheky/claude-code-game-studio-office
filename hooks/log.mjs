// Claude Code hook: appends one sanitized line per event. Prints nothing and always exits 0, so it adds no tokens.
// Never stores prompts, outputs, commands or full paths: event, agent type, tool name, project folder name, stage,
// one scrubbed line about the step and the scrubbed titles of Claude's task list (see detail.mjs).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { detailOf, fileOf, testsOf, todoOf } from './detail.mjs';

const DIR = process.env.STUDIO_OFFICE_DIR || path.join(os.homedir(), '.claude', 'studyo-ofisi');
const FILE = path.join(DIR, 'events.jsonl');
const MAX_BYTES = 2 * 1024 * 1024;

function readStage(cwd) {
  try {
    const text = fs.readFileSync(path.join(cwd, 'studio', 'STATE.md'), 'utf8');
    const m = text.match(/(?:G(?:ü|u)ncel a(?:ş|s)ama|Current stage):\**[ \t]*([^\r\n]+)/i);
    return m ? m[1].trim().slice(0, 60) : undefined;
  } catch { return undefined; }
}

try {
  const d = JSON.parse(fs.readFileSync(0, 'utf8'));
  const cwd = typeof d.cwd === 'string' ? d.cwd : '';
  const line = {
    t: Date.now(),
    ev: d.hook_event_name,
    sid: String(d.session_id || '').slice(0, 8),
    agent: d.agent_type,
    aid: d.agent_id ? String(d.agent_id).slice(0, 12) : undefined,
    tool: d.tool_name,
    detail: d.hook_event_name === 'PreToolUse' ? detailOf(d.tool_name, d.tool_input) || undefined : undefined,
    to: d.hook_event_name === 'PreToolUse' && /^(Agent|Task)$/.test(d.tool_name) ? String(d.tool_input?.subagent_type || '').slice(0, 40) || undefined : undefined,
    todo: d.hook_event_name === 'PostToolUse' ? todoOf(d.tool_name, d.tool_input, d.tool_response) : undefined,
    file: d.hook_event_name === 'PostToolUse' ? fileOf(d.tool_name, d.tool_input) : undefined,
    test: /^PostToolUse/.test(d.hook_event_name) ? testsOf(d.tool_name, d.tool_input, d.tool_response ?? d.error, d.hook_event_name === 'PostToolUseFailure') : undefined,
    note: d.notification_type,
    term: process.env.STUDIO_OFFICE_TERM,
    project: cwd ? path.basename(cwd) : undefined,
    stage: cwd && /^(SessionStart|UserPromptSubmit|Stop)$/.test(d.hook_event_name) ? readStage(cwd) : undefined,
  };
  fs.mkdirSync(DIR, { recursive: true });
  try { if (fs.statSync(FILE).size > MAX_BYTES) fs.renameSync(FILE, FILE + '.old'); } catch {}
  fs.appendFileSync(FILE, JSON.stringify(line) + '\n');
} catch {}
process.exit(0);
