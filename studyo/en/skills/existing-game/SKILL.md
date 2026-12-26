---
name: existing-game
description: Brings a game project already in development into the studio workflow - examines the project without changing existing code or files, summarises its state, sets up project memory, works out with the user which stage the game is in and does an optional initial review. Use in a game repository that has code but no studio/STATE.md, or when the user types /existing-game.
model: opus
---

# Bringing an ongoing game into the studio

As Studio Director you bring a game already in development into the studio workflow. The user's note: $ARGUMENTS

Basic rule: **this operation does not change the game.** Do not touch existing code, scene, asset or settings files; no moving, renaming or refactoring. Only new studio files are added. Problems you find are reported, not fixed; the user decides what is fixed and when.

## 1. Check

- If `studio/STATE.md` exists, the project is already in the studio workflow: summarise its state and stop.
- Run `git status`. If there are uncommitted changes, tell the user and suggest committing first, so the studio files form a separate, reversible commit. If the folder is not under git, ask approval for `git init`.

## 2. Examine the project (read only)

First read the director memory and the list of game playbooks (`~/.claude/studyo-kit/oyun-kitaplari/`); if there is a proven path for this kind of game, examine against it.

Without changing anything, find:

- Engine, version, language, target platforms; run, build and test commands if any.
- Folder structure and main systems: what works in the game now.
- Existing `CLAUDE.md`, notes, documents, to-do lists.
- Third-party packages, plugins and SDKs (ads, analytics, purchases, login).
- Use of a backend or online services.
- Assets: images, models, sounds, fonts and hints of where they came from.
- Roughly what was worked on recently, from git history.
- A quick secret scan: are there keys, passwords, signing files or service account files in the repository.

If the project is large, give the examination to a read-only search agent.

## 3. Summarise and ask

Give the user a short summary: what you found, how you understood the game's current state, two or three things that caught your eye. Ask them to correct anything you misread.

Then ask at once, with options:

**Where is the game?**

- **Still looking for direction:** stays at stage 0 Quick draft; fast iteration continues as before, no documents or checks.
- **Direction is clear, we are growing the game:** taken in at stage 1 Pre-production; documents are derived from the existing game and checks come in.
- Say which you recommend based on your examination.

**How deep an initial review?**

- **Light:** only project memory is set up, work continues as before. Fastest.
- **Standard (recommended for most projects):** memory, a short design summary of the existing game, a quick security scan and an asset licence inventory.
- **Full:** all relevant departments review the project and produce a prioritised findings report. Uses the most.

**Missing information** (if the user has not said): revenue model, audience and age group, whether there will be online features or accounts, target scope and time, budget approach.

## 4. Add the studio files

- `studio/STATE.md`: from the `templates/STATE.md` template in the `new-game` skill folder. Fill project details from the examination; write what the user said works or does not satisfy them under "Learned from the draft"; write the project's current state under "Last session summary".
- `studio/BACKLOG.md`: known half-done work and the next jobs the user named.
- `studio/decisions/`: the main decisions made so far and still valid (engine, platform, look) in one record.
- Project `CLAUDE.md`:
  - If missing, create it from `templates/project-CLAUDE.md`.
  - If present, do not overwrite it. Suggest adding what is missing (reading `studio/STATE.md` at session start, commands, security rules), show the text and get approval.
- `.gitignore`: if secrets, signing files and the engine's temporary folders are not excluded, suggest the lines to add.
- Determine the security profile and write it into `studio/STATE.md`: `single-player`, `multiplayer`, `mobile-iap`, `web`; extra flags `online-leaderboard`, `accounts`, `real-money`, `child-audience`, `user-content`.

Suggest saving the added files as a separate commit.

## 5. Initial review

According to the chosen depth. Tell agents where the project is, the findings of step 2 and the rule "change nothing, only report". Run as many agents at once as the setting allows; start the next when one finishes. Do small single-field reviews yourself.

**Standard:**

- `game-designer`: a short `docs/01-gdd.md` describing the existing game as it is (core loop, existing mechanics, where tuning values live). Proposes no new design.
- `security-lead`: secret scan (git history included), SDKs used and permissions requested, a first threat model draft by profile (`docs/05-security-threat-model.md`).
- `technical-artist`: inventory of existing assets and `studio/ASSET-LICENSES.md`. Flags assets of unknown origin and lists them so you can ask the user where they came from.

**Full** (in addition to standard):

- `technical-director`: code and architecture assessment, `docs/02-tdd.md` (describing the current structure) and options: continue as is, targeted improvement, partial rewrite.
- `qa-lead`: test status, riskiest areas, smallest smoke test proposal.
- `engine-programmer`: performance risks for the target device.
- `producer`: remaining work, scope and risk assessment, `docs/07-production-plan.md` draft.
- With a revenue model, ads or data collection, `legal-compliance`: store and privacy requirements.

**Competitor analysis** is suggested separately at any depth: if the game was taken in as "direction clear" and there is no `docs/10-market-analysis.md`, suggest running `/competitor-analysis`. Where the game stands against competitors and with what strategy to proceed comes from there.

## 6. Present the result

- List of files added to the project and confirmation that existing files were not touched.
- Findings in order of importance. For each, a recommendation and options: fix now, add to backlog, leave as is. The user decides.
- State urgent ones separately and first: a secret found in the repository (deleting is not enough, it must be revoked and replaced), an asset with an unsuitable licence, risk of data loss.
- For assets of unclear origin, ask the user where they came from.
- What changes from now on: way of working by stage, decision protocol, available commands.
- The next step you suggest.

After the user decides, carry out the chosen fixes in the normal studio flow.

If this is the studio's first experience with this kind of project, and the user approves, the lessons collected during the project are turned into that genre's first playbook at the first gate or at the end with `/retrospective`.
