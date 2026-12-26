---
name: package-game
description: Makes a clean, shareable copy (zip) of a web game; studio notes, documents, tests and settings stay behind. Use when the user wants to send the game to someone, have it tried or share it, or types /package-game.
---

The user's note: $ARGUMENTS

1. Confirm the game works with `/playtest`.
2. Package: `node "$HOME/.claude/studyo-araclar/paketle.mjs" <folder> --en` (for a built project pass the build folder).
3. Read the file list: is anything there that should not be (personal data, a key, an unused asset or one with an unclear licence)? Is anything the game needs missing?
4. Say where the zip is and how big. Whoever opens it runs the folder with a local server, or uploads the zip to a site that hosts web games. Uploading, sharing and publishing are the user's; you do not do them.
