---
name: setup
description: Installs or updates Claude Code Game Studio Office (the game studio and the 3D office) on this computer. / Oyun stüdyosunu ve Stüdyo Ofisi'ni bu bilgisayara kurar ya da günceller.
disable-model-invocation: true
argument-hint: "[tr|en]"
---

The user's note / Kullanıcının notu: $ARGUMENTS

Speak the user's language (Turkish or English). Do not install anything before the user agrees.

1. Ask two things at once: the language (`tr` or `en`, unless the note says it) and what to install: the studio with the office (default), or the studio only.
2. Say exactly what will happen, then ask for a clear yes:
   - release `v2.2.0` of https://github.com/Arheky/claude-code-game-studio-office is downloaded to `~/claude-code-game-studio-office` (the office runs from that folder, so it stays);
   - the studio is written into `~/.claude/`: agents, commands and rules in `CLAUDE.md`. Agents or commands with the same name are overwritten (the old ones are kept in `~/.claude/backups/`);
   - with the office: npm packages are downloaded, a desktop shortcut is made and hooks are added to `~/.claude/settings.json` (backed up). From then on the hooks note the activity of **every** Claude Code session on this computer in a local file the office reads (tool names, project folder names, short scrubbed step titles; nothing is sent anywhere). To remove them: `node tools/install-hooks.mjs --remove` in the downloaded folder.
3. Check the requirements: `git`, `node` 22 or newer, `npm`, `claude`. If one is missing, say which and where to get it; do not install it yourself.
4. Download: `git clone --branch v2.2.0 https://github.com/Arheky/claude-code-game-studio-office.git ~/claude-code-game-studio-office`. If the folder exists, continue only if `git -C ~/claude-code-game-studio-office remote get-url origin` prints exactly `https://github.com/Arheky/claude-code-game-studio-office.git` and `git -C ~/claude-code-game-studio-office status --porcelain` prints nothing; then run `git -C ~/claude-code-game-studio-office fetch --tags` and `git -C ~/claude-code-game-studio-office checkout v2.2.0`. Otherwise stop and ask. Show the commit you are about to run (`git -C ~/claude-code-game-studio-office log -1 --oneline`).
5. Run the installer from that folder, with `<lang>` as chosen:
   - Windows, studio and office: `powershell -NoProfile -ExecutionPolicy Bypass -File "$HOME/claude-code-game-studio-office/kur.ps1" -Lang <lang>`
   - Windows, studio only: the same with `studyo/kur.ps1`
   - macOS or Linux, studio and office: `bash ~/claude-code-game-studio-office/kur.sh --lang <lang>` (experimental)
   - macOS or Linux, studio only: `bash ~/claude-code-game-studio-office/studyo/kur.sh --lang <lang>`
6. Report what the installer printed, honestly, including errors. Then say: restart Claude Code, and start a game with `/yeni-oyun` (Turkish) or `/new-game` (English).
