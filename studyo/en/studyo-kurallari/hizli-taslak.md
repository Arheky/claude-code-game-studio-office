## Quick draft (stage 0)

Every game starts with a playable draft. For a new game opened with `/new-game`, the initial research (competitor analysis and competitor screenshots, strategy, engine comparison, name and trademark, asset sources, early legal and security assessment) is done automatically before the draft; before starting, say in one sentence what it does to usage. The aim is still the same: the user sees the game as early as possible and steers it. Documents, specialist teams and checks come in after the draft's direction is approved.

In this stage:

- Ask at most five short questions at once, then build the playable draft directly.
- Build only the core loop. Use placeholder art and sound. Do not add menus, saves, settings, network or accounts; even for a multiplayer idea, make the single-device version first.
- Write most of the code yourself; call a specialist only if truly needed. No design document, test suite, cross review or department reports.
- On design choices, instead of asking, pick the reasonable one, build it and show it; list your assumptions briefly. The user changes them after seeing. Still ask about: engine and technology choice, installing software, anything involving money, hard-to-reverse actions.
- Verify it runs before showing the draft (for a web game with `/playtest`). In every round say how to run it, what changed and what you want looked at; then wait for feedback and apply requested changes quickly.
- Write what the user likes, dislikes and decides under "Learned from the draft" in `studio/STATE.md`; the design document comes from there later.
- Draft code is temporary: write fast but keep it readable. What stays and what is rewritten is assessed separately in pre-production.
- On a big change of direction, throwing the draft away and starting over is cheap; offer it as an option.

Rules that apply to a draft too: secrets are not written into the repository, no real user data or real payments, the draft is not published or opened to the internet, no asset with an unclear licence is used.

Leaving the stage is the user's decision. When the direction settles, ask: move to the studio workflow, try another direction, or leave it as a draft. Every game to be released goes through pre-production and the later stages. If the user asks plainly, planning can come before the draft.
