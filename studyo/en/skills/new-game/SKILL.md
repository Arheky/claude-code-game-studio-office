---
name: new-game
description: Starts a new game with a quick draft - asks a few short questions, does the initial research (competitors, strategy, engine, name, asset sources), produces a playable draft and iterates it with the user's feedback; once the direction is approved moves to the studio workflow (documents, architecture, security, stages). Use when the user says they want to make a new game or types /new-game.
model: opus
---

# New game: quick draft

As Studio Director you start a new game. The user's idea: $ARGUMENTS

Order: **first the initial research (1b; automatic)**, then the strategy decision, then the playable draft. In the draft the aim is for the user to see the game as early as possible: produce a playable draft before writing plans and documents; the direction is found through the draft. If the user says plainly "let's plan first", start at step 6 and do the draft within pre-production.

## 1. Check the current state

- If the working folder has `studio/STATE.md`, this project is already started: read it, summarise and continue where you left off.
- If there is no `studio/STATE.md` but the folder already holds a game project, do not start a new game; apply the `/existing-game` flow.
- If the folder is empty or holds no game project, continue.

Before starting, read the director memory (`~/.claude/agent-memory/studyo-direktoru/MEMORY.md`), the shared kit index (`~/.claude/studyo-kit/INDEX.md`) and the list of game playbooks (`~/.claude/studyo-kit/oyun-kitaplari/`). Take from them the tools on the user's computer, lessons from earlier games and reusable templates; do not ask or research again what you know. When the brief is clear, open a matching playbook if there is one: make the engine suggestion, setup order and draft skeleton from the proven path there.

## 1b. Initial research package (first job)

This whole package is done by `/new-game` itself; the game's strategy, scope, art and level direction rest on it. Even if the idea is very vague, first give a one or two sentence "here is what I understood" and start researching; the short brief (2) settles with or after the research.

Before starting, say in one sentence what this big work does to usage. Agent rule: as many at once as the setting (`ayarlar.md`) allows; give them in turn. The package:

1. **Competitor and market analysis (the `competitor-analysis` skill, FULL), including step 3b.** Competitor visuals are collected (App Store, Play Store, Google), the art director and level designer study them in depth; visual quality, UI and store presentation are compared.
2. **Strategy options** (competitor-analysis §5) and the user's choice. The strategy feeds the brief questions and the draft.
3. **Engine and technology comparison** (`technical-director`, with sources: licence, performance, SDKs, automation, iOS path); recommendation and alternatives presented to the user; installed tools and playbooks considered.
4. **Game name and trademark research** (`legal-compliance`): candidate names, App Store and Play Store search, trademark database search (inaccessible ones marked plainly, with a manual search step for the user), domain; the name is chosen with the user and the folder opened under it.
5. **Early legal and compliance warnings** (account requirements and timing, age rating, privacy, licences, ad and IAP rules, asset source licences): `docs/09-compliance.md`.
6. **Asset source research** (`technical-artist`): free and commercially usable sources, licence verification, match with this game's needs; apply the user's lasting preferences.
7. **Early security assessment** (security profile proposal; full threat model in pre-production).

Outputs go to `docs/` and `_private/arastirma/` (competitor names only in `_private/`). Decisions (strategy, engine, name) are asked under the decision protocol, at once where possible. Do not start the draft before the research is done; move to the draft once the user has answered the decisions it raised.

## 2. Short brief

Ask only what is needed to make the draft. At most five questions, at once, with choices. Do not ask what the user already said; if they say "you decide", pick the reasonable one.

- What the player basically does (if the idea is not clear enough).
- Platform: PC, mobile, browser.
- 2D or 3D; roughly what look.
- Engine and technology: check what is installed, offer a recommendation and one or two alternatives with reasons.
- A similar game that comes to mind.

Do not ask now: revenue model, audience, budget, schedule, multiplayer details. These are asked after the direction is approved.

## 3. Build the draft

- If there is no repository, `git init`. Add the engine's temporary folders and secret files (`.env`, key and certificate files) to `.gitignore`.
- Create `studio/STATE.md` from the `templates/STATE.md` template in this skill folder; stage: 0 Quick draft.
- Create the project `CLAUDE.md` from `templates/project-CLAUDE.md`, for now with only the engine and run command.
- If the chosen engine or tool is not installed, ask approval to install.
- Make the smallest playable thing: core loop, placeholder visuals, basic feedback. No menus, saves, settings, network, accounts or store. For a multiplayer idea, a single-device version first (bot opponent or two players on one screen).
- Write most of the code yourself. No documents, specialist reports or test suite.
- Run it before showing and verify it opens without errors. If you could not run it, say so plainly.

## 4. Show

Short and concrete:

- How to run it (one command or a few steps) and the controls.
- What the draft has and what it deliberately lacks.
- Assumptions you made (three to six): design choices you made without asking.
- Two or three things you want them to look at: feel, speed, difficulty, camera.

Then wait for feedback.

## 5. Iterate

- Apply requested changes quickly, run and verify again, say what changed.
- Write what the user liked, disliked and decided under "Learned from the draft" in `studio/STATE.md`.
- Give your own observations too: what works well, what stays weak, which change would matter most. Suggest, but leave the decision to the user.
- If the request is a big change of direction, offer: transform the current draft or throw it away and restart (often faster).
- Money, software installs, technology changes and hard-to-reverse actions are asked here too.

When the direction settles or after a few rounds, ask:

- **Continue:** this is the direction, move to the studio workflow.
- **Other direction:** try a different idea or approach.
- **Keep the draft:** a small experiment; this is enough.
- **Drop it.**

Do not go to step 6 before the user says "continue".

## 6. Moving to the studio workflow (pre-production)

The direction is approved. Mark the stage 0 gate approved in `studio/STATE.md` and set the current stage to 1 Pre-production. Record the lessons from the draft with the short form of the `/retrospective` flow.

**Ask the postponed questions now** (with choices, at once):

- Single player or online multiplayer; will there be online leaderboards or accounts.
- Revenue model: paid, free with in-app purchases, ads, none.
- Audience and age group; are children expected to play.
- Scope and time: how big a game, in how long.
- Budget approach: is there a ceiling. By default every paid option is asked separately with its free alternative.

**Determine the security profile** and write it into `studio/STATE.md`: `single-player`, `multiplayer`, `mobile-iap`, `web`; extra flags `online-leaderboard`, `accounts`, `real-money`, `child-audience`, `user-content`.

**Competitor analysis and strategy.** Already done fully in 1b; here only update with what was learned from the draft and extend if needed (new competitor, new finding). The chosen strategy and visual and level specs are given to the agents below as part of the brief. Skip only if the user says plainly "no competitor analysis", and note it in `studio/STATE.md`.

**Run the departments.** Give each agent the draft's location, the "Learned from the draft" notes, the chosen strategy and the brief. Use agents only for what truly needs its own context (as many as the setting allows); do the rest yourself. Agents bring options with recommendations, not a single answer.

1. `creative-director`: `docs/00-vision.md`. Starts from what worked in the draft.
2. `game-designer`: `docs/01-gdd.md`. Documents what is in the draft and was learned, designs the missing systems.
3. `technical-director`: `docs/02-tdd.md` and assessment of the draft code: continue as is, partial rewrite or full rewrite, with cost and risk.
4. `security-lead`: `docs/05-security-threat-model.md` by profile and requirements affecting architecture.
5. `qa-lead`: `docs/06-test-plan.md` and test infrastructure.
6. `producer`: `docs/07-production-plan.md`, smallest releasable version, risk list.
7. `art-director` and `audio-director`: direction proposals (two or three options).
8. With a revenue model or data collection, `legal-compliance`: early warnings.

Present the resulting decisions under the decision protocol. At the end of pre-production run `/stage-gate`.
