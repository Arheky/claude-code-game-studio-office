---
name: playtest
description: Plays a web game in a real browser and checks it (errors, missing files, blank or overflowing screen, desktop and phone views, gameplay steps), then reviews the screenshots. Use before showing the user a draft or a change, before a stage gate, or when the user types /playtest.
---

The user's note: $ARGUMENTS

1. Find the game folder (the one with `index.html`; for a built project the build output). If it is not a web game, say so and use the engine's own way of testing.
2. Write steps that really play the core loop into `studio/playtest/steps.json`: start, make a few moves, confirm the result with `expect`. Format:
   `[{"click":"#start"},{"click":[640,400]},{"key":"ArrowRight"},{"wait":500},{"shot":"level-2"},{"expect":"window.level === 2","note":"reached level two"}]`
   If you need to read the game's state to confirm something, add a small read-only hint to the game (such as `document.body.dataset.level`).
3. Run: `node "$HOME/.claude/studyo-araclar/denetle.mjs" <folder> --steps studio/playtest/steps.json --en`
4. Open **every** screenshot in `studio/playtest/` and look as a player would: first impression, readability, overflow, overlaps, anything that looks like a placeholder.
5. Fix what you find and run again. Tell the user briefly what was tried, found and fixed. The tool does not measure fun, sound or touch feel; say that the user has to try those.

## Findings
Write every problem you find to `studio/TEST-FINDINGS.md` (format: `studyo-kit/ORTAK-KURALLAR.md`, "Test findings log"); the office lists them.
