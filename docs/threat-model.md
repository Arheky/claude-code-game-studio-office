# Studio Office threat model

The local server runs terminals, so anyone who can talk to it with the office key controls this PC as this user.

| Threat | Control |
|---|---|
| Another device on the network reaches the server | Binds 127.0.0.1 only; no phone or cloud relay (by design) |
| Another program or Windows account asks the server for access | Every stream and action needs the key; it is never served over HTTP; it lives in `~/.claude/studyo-ofisi/office-key` and the launcher hands it to the page after `#` |
| Another program takes the port first to collect the key | New key every run, written only after the port is bound |
| Clipboard text acting as keystrokes | Control characters removed; multi-line paste asks when the program would run it at once |
| A web page in the browser sends requests (CSRF) | Key header (needs a preflight that is never granted), Origin check, JSON content type |
| DNS rebinding | Host header allowlist |
| The office page is framed or injected | X-Frame-Options, CSP (scripts from self only); terminal output is rendered by xterm.js |
| Links printed in a terminal | Only http(s), opened with `noopener,noreferrer` |
| Dropped files | Name reduced to a safe base name, saved under `~/.claude/studyo-ofisi/drops`, 20 MB limit |
| New game folder name | Letters, digits, space, `-`, `_` only; direct child of the studio root |
| Another `claude.exe` or shell in a project folder | Absolute paths resolved from PATH |

Accepted: a program already running as this user (including an agent allowed to run commands) can read the key and type into the office terminals. It could equally edit `~/.claude/settings.json`. After a server restart, open the office from the shortcut again.

## Added with the redesign
- Tab names, project names and stages are only ever set as text. `resume` maps to nothing, `--resume` or `--continue`; client text never enters the command line.
- A key press in the rename box could reach the terminal behind it (and answer a permission prompt): the event is cancelled, checked by the page test with real key events.
- `tools/shot.mjs` opens a debugging port on a random number while it runs: never use it with a real office key.
- "Continue where you left off" uses `claude --continue`: it opens the newest conversation of that folder, which may be one started outside the office.

## Added with the agent card

- New data on disk: one line per tool step (file name, or the short description Claude wrote) and the target agent type, from every Claude Code session of this user. Search patterns, web queries, commands, prompts and results are not stored. A line that looks like a secret or personal data is dropped whole. Off switch: `STUDIO_OFFICE_DETAIL=0`. Details older than 7 days are not sent to the page (they stay in the log until it rotates, 2 MB twice).
- Accepted residual risk: a secret with no recognisable shape written into a step description or a file name would be stored. Readable by programs running as this user, and by the page only with the office key.
- "Terminale yaz" types a fixed template into the tab in front, never a line break; refused unless Claude is running there and no question is open. A question stays open until the agent that asked moves on; a parallel tool of the same agent can still be ambiguous.
- A held Enter is ignored by the terminal, so the key press that moved focus there cannot answer a prompt (checked in the page test, with a control run).
