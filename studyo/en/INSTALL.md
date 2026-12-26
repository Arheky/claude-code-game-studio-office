# Game Studio: installing the studio only

To install together with Studio Office in one command, use `kur.ps1` in the parent folder (see `../../README.md`). The steps below install only the studio (agents, rules, commands, toolkit).

## Contents

| Part | Installed to |
|---|---|
| `CLAUDE.md` | `~/.claude/CLAUDE.md` (your own content, if any, is kept at the top) |
| `studyo-kurallari/` (rules) | `~/.claude/studyo-kurallari/` |
| `agents/`, `skills/` | `~/.claude/agents/`, `~/.claude/skills/` |
| `studyo-kit/` (toolkit), `studyo-araclar/` (backup and sharing) | same names under `~/.claude/` |

## Installation

From the `studyo/` folder:

- Windows: `powershell -ExecutionPolicy Bypass -File .\kur.ps1 -Lang en`
- macOS and Linux: `bash kur.sh --lang en`

The script backs up everything it is about to change under `~/.claude/backups/`. It does not touch `settings.json`.

If you received an experience package (specialist memories and game playbooks): `kur.ps1 -Lang en -GeriYukle -Yedek "<zip>"` or `bash kur.sh --lang en --restore "<package>"`.

## After installing

Reopen Claude Code and choose your model with `/model` (suggestion: Sonnet). On hard work the director moves up to Opus by itself (`/deep-think`). First choose your working settings with `/studio-settings`; for a new game type `/new-game` in an empty folder.

## What is overwritten, how to remove

- **Files with the same names** in `agents/`, `skills/`, `studyo-kurallari/`, `studyo-kit/`, `studyo-araclar/` are overwritten. `ayarlar.md` (settings) and `tercihler.md` (preferences) are kept; move any lines you added to `ORTAK-KURALLAR.md` or `INDEX.md` back from the backup after an update. Only the studio's marked block in `CLAUDE.md` changes; your own notes stay.
- All earlier versions are under `~/.claude/backups/oyun-studyosu-<date>/`.
- To remove: delete the files the studio added, take the `OYUN-STUDYOSU` block out of `CLAUDE.md`, and copy back from the backup if you wish.
- Restoring an experience package takes only memories and game playbooks. Notes in memory can carry instructions; load only a package from someone you trust.
