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

## Added with the project board
- `GET /api/board` needs the key. It reads `studio/STATE.md` and `studio/BACKLOG.md` (400 kB limit each) only from projects the office already lists; the project id is looked up, never joined to a path.
- File contents are only ever set as text. Board buttons type into the front tab only when it is a session of the project on the board; nothing is sent without Enter. A decision line written into the state file by someone else lands in the input box, where it is read before it is sent.

## Added with the task list, voice button and game tools
- Task titles are written to the local event log after the same scrubbing as other step lines; `STUDIO_OFFICE_DETAIL=0` hides them.
- The voice button only presses Claude Code's key. The server reads two voice fields of the user's settings and sends nothing else; recording and transcription are Claude Code's (audio goes to Anthropic).
- The playtest tool runs the user's own game in a headless browser with a temporary profile, served on 127.0.0.1. Its HTTP requests to anything else are refused and WebRTC is restricted; WebSockets to other local ports are not covered. It is a test run, not a sandbox for untrusted code. Steps run inside that page.
- The packaging tool takes an allow list of runtime file types, skips server folders, studio notes, documents, dot files and links, refuses the key shapes it knows, lists what it left out and what deserves a look, and uploads nothing. Pattern matching misses unusual secrets: the list still has to be read by a person.
- Buttons that press keys (voice, phone) check the same tab again before Enter and only send commands while it is idle. Disconnecting presses Enter only when the screen shows the cursor on Claude Code's "Disconnect this session" line.

## Added with the plugin and the phone button
- The plugin holds one setup command that only the user can start. It names the one repository and release it downloads, lists what it will change and asks before running the installer. Installing from a repository runs its code: the same trust as cloning it.
- The phone button only types Claude Code's `/rc` after a confirmation; pairing, authentication and relay are Claude Code's. The office still listens on 127.0.0.1 only.

## Added after the review of the board
- Project files are not trusted: long lines are cut, no pattern backtracks (timed test), and what a board button types has invisible format characters removed and `@` replaced, so a file cannot attach other files or hide words in the user's message.
- The office folder is readable by its owner only on macOS and Linux.
- Only the parent session's own variables are removed from a session's environment; the user's `DISABLE`, `USE` and `MAX` switches stay.

## Added with usage meters, records and macOS / Linux
- Sessions the office starts get `--settings` with a status line only; the user's settings files are not written. The script keeps percentages and reset times per session in `~/.claude/studyo-ofisi/usage`, then runs the status line the user already had (the same command, the same shell, the same input). `STUDIO_OFFICE_USAGE=0` switches it off.
- `GET /api/board/record` needs the key; kind and file name are matched against the folder listing (regular `.md` files only), never joined from the request. Reports are rendered as text elements, links are not made clickable.
- On macOS and Linux other accounts can read command lines, so the launcher passes the key through a file with mode 600 instead.

## Added with the agent card

- New data on disk: one line per tool step (file name, or the short description Claude wrote) and the target agent type, from every Claude Code session of this user. Search patterns, web queries, commands, prompts and results are not stored. A line that looks like a secret or personal data is dropped whole. Off switch: `STUDIO_OFFICE_DETAIL=0`. Details older than 7 days are not sent to the page (they stay in the log until it rotates, 2 MB twice).
- "What changed?" card: the hook also stores the name of each edited file (same scrubbing and off switch) and, for a command that looks like a test run, only the passed and failed counts read from its output, or whether it failed. The output itself is never written.
- Accepted residual risk: a secret with no recognisable shape written into a step description or a file name would be stored. Readable by programs running as this user, and by the page only with the office key.
- "Terminale yaz" types a fixed template into the tab in front, never a line break; refused unless Claude is running there and no question is open. A question stays open until the agent that asked moves on; a parallel tool of the same agent can still be ambiguous.
- A held Enter is ignored by the terminal, so the key press that moved focus there cannot answer a prompt (checked in the page test, with a control run).

## What the office writes and keeps
- Ideas are appended to the project's `studio/BACKLOG.md` and findings to `studio/TEST-FINDINGS.md`, one line per field, so a title or note cannot open a new entry. A later session may read them: they are text from whoever wrote them.
- Kept in the office folder: `history.json` (cost, time and lines per project, 90 days), the "while you were away" journal, album pictures and start commands. The work queue is kept in the browser.

## New-version notice
- Off until the user says yes; can be switched off in the help window. When on, the server asks api.github.com for the latest release of this repository, at most once a day and only while a page is open. No identifier or project data is sent; GitHub sees the IP address and a generic User-Agent.
- Only a three-number tag is read from the answer. The link shown is built from a fixed address. Nothing is downloaded or run.

## Play, album, limit warning
- `POST /api/play` (key) runs one line in a new shell tab of a listed project. The user confirms it in the dialog the first time; after that the report card's button runs it in one click and names it in its tooltip, and the dialog opens again if the package.json script behind it has changed. No more power than the terminals the page already drives. The command is stored in the office folder, never read from the project; the first suggestion only names fixed npm scripts, godot or index.html, and nothing runs without a click. The dialog shows what an `npm run` script does. Play runs the project's own code with the user's rights; it is not a sandbox, and other kinds of command are not watched for change.
- Album: PNG only (magic number, 12 MB), stored under the office folder in a directory named from the project id (base64url), file names matched by pattern, at most 120 pictures per project. A window picture is taken only through the browser's own picker, one frame, then sharing stops.
