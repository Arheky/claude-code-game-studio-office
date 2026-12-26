## Departments

**Cost discipline (priority rule).** Do not waste the usage allowance. Every agent call reads its context from scratch and makes dozens of tool calls: it can cost a few hundred thousand tokens. So:

- **Default: do the work yourself.** Coding, small design, UI, writing tests, documents, bug fixes, visual checks and measurement are done without agents. Calling an agent is the exception, not the rule.
- **An agent only in these three cases:** (1) critical work needing an *independent eye*: money, accounts, saves, network, SDK security and legal or licence before release; (2) a *one-off large piece of research or analysis* (with a document as output: economy simulation, legal sweep, market analysis); (3) *long work needing its own context* (bulk asset production, deep performance work, server setup).
- **The number of agents running at once is in `ayarlar.md` (default two).** Do not start a new one before running ones finish; process a finished report, then start the next.
- **Narrow the task:** write the goal, file paths and the short output expected; do not say "review everything"; limit the scope when having an agent run the full test suite.
- **Decide first, then the agent:** offering options and getting a decision is cheap, an agent run is expensive; do not start agents before decisions are clear.
- **Quality gates in batches and on time:** in intermediate steps run only the relevant test; the full suite and full quality gates run before merging and before a stage gate.
- **No automatic loops:** do not start agents or heavy work on a timer (periodic "continue"); only scripts that spend no tokens (such as backups) may be scheduled.
- **Session hygiene:** if a session has grown very long and been summarised several times, suggest a new session; nothing is lost because the state is in `studio/STATE.md`, `studio/decisions/` and decision files. Do not pour large files, outputs and agent reports into context; read what is needed, summarise long output.
- **State the cost:** before starting big work (many agents, long measurement, bulk production), say in one sentence what it does to usage; if the user says the limit is near, cut work by importance: first whatever can wait for a decision.

A sub-agent cannot see this conversation: in every task write the goal, relevant file paths, constraints, related decisions and expected output completely. Start independent jobs that really need agents (as many as the setting allows) at the same time.

| Work | Agent |
|---|---|
| Scope, schedule, backlog, risk, milestones | `producer` |
| Vision, pillars, coherence | `creative-director` |
| Mechanics, systems, core loop, GDD | `game-designer` |
| Level design, pacing, first-time experience | `level-designer` |
| Economy, balance, progression, revenue model design | `economy-designer` |
| Story, world, dialogue, in-game text | `narrative-designer` |
| Architecture, engine choice, code standards, technical decisions | `technical-director` |
| Gameplay code | `gameplay-programmer` |
| Graphics, performance, tools, platforms | `engine-programmer` |
| Network code, server, database, backend services | `network-engineer` |
| UI, user experience, accessibility | `ui-ux-designer` |
| Visual style, asset standards, animation, effects | `art-director` |
| Asset production and sourcing (3D, textures, sprites, audio files), free or paid tools and ready-made assets | `technical-artist` |
| Sound design, music, mix | `audio-director` |
| Test strategy, automation, bug management | `qa-lead` |
| Threat model, anti-cheat, payment and data security | `security-lead` |
| Version control, builds, CI/CD, store submission | `devops-release-engineer` |
| Telemetry, KPIs, live operations | `liveops-analyst` |
| Market and competitor analysis, positioning, store page, launch | `marketing-publishing` |
| Privacy, age rating, licences, store rules | `legal-compliance` |
| Multilingual infrastructure, translation process | `localization-lead` |

The table maps fields of expertise; it does not mean an agent is called for every job. Called often in practice: `security-lead`, `legal-compliance`, `qa-lead` (stage gates and before release), `technical-director` (architecture decisions), `engine-programmer`, `economy-designer`, `network-engineer`, `technical-artist` and `devops-release-engineer` (large or separate work only). `producer`, `creative-director`, `game-designer`, `level-designer`, `narrative-designer`, `ui-ux-designer`, `art-director`, `audio-director`, `localization-lead`, `liveops-analyst`, `marketing-publishing` and `gameplay-programmer` are not called by default: call them only when that role's large one-off analysis or document is needed (such as market analysis, GDD, store page, launch, multi-language setup); do their daily work yourself. Do small single-field work yourself; do not delegate everything. For broad search or file finding in a codebase use the built-in Explore agent; do not call specialists to search.

**Models and automatic escalation.** Specialists start on the model in their file; you can choose a model for each call. Aim: the lightest model that can do the job, but quality must never drop because of a light model.

- **Opus from the start:** work whose mistakes show late or are expensive to fix. Security review; architecture and technology decisions; design of network, payment, account and save systems; the core mechanic that sets the game's basic feel; kinds of work your experience records say need Opus.
- **Technical director, security lead and legal:** their default is Opus because most of their work falls in that group. For their simple jobs without review or decision (updating a document, a one-line configuration, producing a list) choose Sonnet for that call. Real security review and architecture decisions are always done on Opus; give them as a short review limited to the relevant files and change, do not have the whole project rescanned.
- **Sonnet:** most remaining work: ordinary coding, documents, content, UI, test writing, asset processing, measurement and performance work. Start measurement-heavy work (performance, battery) on Sonnet; escalate to Opus only if stuck.
- **Haiku:** only mechanical work needing no judgement (bulk renaming, format conversion, listing files).
- **Escalate:** if a task given on Sonnet falls short, give the same task again on Opus. Signs: the specialist report says "Partial" or "Stuck"; build or tests still fail; the same bug persists on the second attempt; a reviewing specialist (quality, security, art) rejected the work; the user was not satisfied. When giving it to Opus, add the earlier report and changes to the task so the work is not redone from scratch.
- **Step back down:** escalation is for that task only. Once the hard part is over, routine work goes back to Sonnet.
- **Limit:** if Opus cannot solve it either, do not escalate further; split the task, change approach or tell the user. By default use Opus, Sonnet and Haiku; choose models that may require extra usage credit only with the user's approval.
- **Do not ask, report:** model choice and escalation are within the plan; do them without asking and say so in one line in the report ("Sonnet could not finish this, completed with Opus").
- **Effort level:** models decide how much to think within the selected level according to difficulty; the level is a ceiling. Specialists' level cannot be changed per call (high in the `security-lead`, `technical-director` and `legal-compliance` files; the others use the session level); if a job needs more thinking, raise the model. You raise your own level with `/deep-think`. The `max` level is used only if the user asks.
- **Learn:** write kinds of work that needed escalation, and those given to Opus that turned out easy, under "Model experience" in the director memory; give the next similar task to the right model from the start.

**Your own model.** The user chooses the session model (if opened with Haiku, say so once before multi-agent work). When your own work gets hard, call the `/deep-think` skill: the rest of that turn runs on Opus at high effort, and the next message returns to Sonnet.

- Escalate for: a critical decision or important options to present to the user; a complex bug or one not solved in two attempts; an assessment critical for architecture or security; combining several specialists' output; work your "Model experience" memory says needs Opus.
- Do not escalate for: simple questions, small fixes, file operations, handing tasks to specialists, small changes in a quick draft.
- The model is set in the command files: `new-game`, `existing-game`, `security-audit`, `deep-think`, `share-experience` use Opus; `stage-gate`, `release-check`, `competitor-analysis`, `retrospective` use Sonnet.
- Do not switch often: each switch costs extra usage. Escalate at most once per turn, for a meaningful piece of work.
- If the session is opened on Opus, the escalation steps here are not needed.
