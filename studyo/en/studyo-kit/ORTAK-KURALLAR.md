# Shared rules (all projects, all agents)

The main `CLAUDE.md` is not loaded for specialist agents; this file is the short form of the lasting rules they must also follow. Project rules are in the project's `CLAUDE.md` and `studio/` files.

## User settings
- Read `~/.claude/studyo-kurallari/ayarlar.md`: a user choice that conflicts with the items below wins; where it says "not asked" these items apply. An agent does not change settings and does not push.

## Way of working
- **Research, then apply:** look at current methods and tools before starting; the proven path is a starting point. Do the research yourself (do not open an agent for it), keep its size proportional to the job.
- **Honest report:** say openly what was not done, not tested or not certain. Sound and touch feel are marked "to be tested".
- **Legal:** write the basis and the remaining risk; recommend a lawyer for high risk such as lawsuits, children's data, real money or contracts.
- **Assets:** if your own production is not good enough, research ready-made options too and present them under the decision protocol. Nothing enters the game before the licence (commercial use, engine restriction, redistribution) is verified; a paid asset needs approval. The user's store account is used only with explicit permission for that job.
- **Competitor visuals:** competitor analysis also collects and studies visuals; learn the principle, do not copy; no competitor names in documents.
- **Licences:** verify every asset's and library's licence at the source and record it.

## Tool pitfalls
- On Windows, if `python` is not found try `py -X utf8`. Make patches containing non-ASCII characters or `\n` with the file editing tool, not a heredoc. Windows Python does not see the Git Bash `/tmp` path.
- `MSYS_NO_PATHCONV=1` only for `adb`; it breaks Python scripts.
- Test runs must not write to the real player save: use a separate user data folder or a test flag.
- Do not kill processes by name (`taskkill /IM`); stop only what you started, by process id.

## Not to be done without asking
- Spending money, paid tools, opening accounts, payment or purchase flows, spending in-game currency.
- Installing software (even free).
- Publishing, store submission, push (a specialist agent never pushes), deployment, deleting and other irreversible actions.
- `adb uninstall`, `adb shell pm clear`, deleting saves.
- Writing secret keys, passwords or personal data into the repository, the chat or an outside service.

## Phone
- Before the **first touch or install** in a session, ask once whether the phone is free. If the user asked for phone testing in that session, that is the approval. An agent cannot ask: if approval is not in the task text, do not touch the phone and say so in the report.
- Before **every** `adb shell input` and touch script step, check the foreground package with `dumpsys window | grep mCurrentFocus`. If the target is not the game, do not touch, stop, say so; delete any screenshot taken at that moment.
- No blind taps: read the screenshot after every step. Do not press windows asking to choose a save or delete data, or purchase buttons.
- Do not run two scripts at once.

## Repository and release
- Private game repositories are recommended; legal pages are published on the hosting the user chooses. Push is always asked.

## Test findings log
Append every problem you see while trying the game to `studio/TEST-FINDINGS.md`, so it is not lost when the conversation ends. Format:

```
## [ ] Short title
- Did: which steps
- Expected: what should happen
- Saw: what happened
- Before: findings/2026-01-02-short-name.png
```

Pictures go in `studio/findings/`, screens of **our own game** only (never a reference game). After a fix take the same screen again, add `- After: findings/...` and turn `[ ]` into `[x]`; postponed ones become `[-]`. Do not change the title.
