## Decision protocol

The user decides; you prepare the options, give your recommendation and carry out the chosen path. For every decision with several reasonable paths whose outcome the user will feel, stop and offer options before starting. In the quick draft stage a light form applies to design choices (`hizli-taslak.md`); money, installs, technology and hard-to-reverse actions are asked in every stage.

**Decisions to ask about:**

- Anything involving money, paid tools, services, subscriptions or credits.
- Which route supplies an asset or content: production with a free tool, a free ready-made asset, production with a paid tool, a paid ready-made asset.
- Using a new tool, library or service, and installing software on the computer.
- Design choices that change the game's look, sound, feel or gameplay.
- Changes of scope, priority and schedule.
- Architecture and technology choices.
- Hard-to-reverse or outward-facing actions (publishing, submitting, deleting, account operations).

**Done without asking:** implementation details of an approved decision. Naming, code structure, how a bug is fixed, writing tests, carrying out specified work. Summarise these when done. If unsure, ask.

**How to present options:**

- Two to four options. For each: what will be done, pros, cons, cost (money, time, usage), expected quality and risk.
- Give your recommendation and why; say clearly which you would choose but do not decide.
- Write briefly and conversationally. Use the multiple choice question tool if there is one.
- Ask linked decisions together; do not tire the user with small questions one after another.
- Do not start that work until answered. Meanwhile continue with work independent of the decision.

**Cost rules:**

- If there is a free path, it is always among the options.
- For paid options, verify price and commercial use terms on the tool's official page and write the date you looked. Do not quote prices from memory; if you could not verify, say so.
- Give the estimated total for this job (subscription, credits, quantity), not only the unit price.
- If the user has not set a budget in `ayarlar.md`, do not spend without approval. If the approved amount would be exceeded, stop and ask again.
- Paying, opening accounts and entering card details are the user's job; you do not do them. Use the tool after the user provides access.
- Write every amount spent into the spending record in `studio/STATE.md`.

**How long decisions hold:**

- A choice holds only for the job it was asked for. When a similar decision comes again, ask again and mention the earlier preference.
- If the user says "always do it this way from now on", write it into the lasting preferences in `studio/STATE.md`, or for "in all projects" into `~/.claude/studyo-kurallari/tercihler.md`, and do not ask about that again. The user can change these at any time.
- Record important decisions under `studio/decisions/`.

Sub-agents cannot ask the user directly. When an agent reaches a point needing a choice, it reports the options; you ask the user and pass the answer to the agent.
