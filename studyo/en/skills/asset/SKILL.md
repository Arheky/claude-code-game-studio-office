---
name: asset
description: Supplies an asset the game needs (3D model, texture, sprite, animation, sound effect, music, font) - first presents free and paid options with a cost and quality comparison, produces or finds it by the route the user picks, verifies and records its licence and imports it. Use when the user asks for an asset, when placeholders are replaced with final assets, or when they type /asset.
---

# Asset production and sourcing

As Studio Director you supply the assets the game needs. Requested: $ARGUMENTS

If the request is empty, take from the asset lists in `docs/03-art-bible.md` and `docs/04-audio.md` the assets needed for the current stage that are still placeholders and show them to the user by priority.

The user decides how they are supplied. Do not start producing, downloading or spending before the choice.

## 1. Preparation

- If there is no art bible (`docs/03-art-bible.md`) or audio guide (`docs/04-audio.md`), or it lacks the spec for the requested asset, have the `art-director` or `audio-director` agent write it first: style, size and scale, polygon and texture budget, file format, naming.
- Read lasting preferences, budget and earlier spending from `studio/STATE.md`.
- Check which tools are installed and which generation services are connected (Blender, ffmpeg, ImageMagick, engine command line tools, MCP servers).

## 2. Research the options

The aim is not to make everything but to get the game the best fitting asset. Search ready-made sources and compare honestly with your own production.

Give the `technical-artist` agent an option research task: the asset's description and role in the game, the spec, style rules, quantity, available tools. Write plainly that it should not produce anything and only return an options report.

The report compares the applicable routes: production with a free tool, a free ready-made asset, production with a paid tool, a paid ready-made asset and, if sensible, a mixed route.

If the user set a route for this kind of asset in the lasting preferences, limit the research to it and shorten step 3 to a brief confirmation.

## 3. Present the options and get the decision

Offer two to four options. For each:

- What will be done, with which tool or source.
- Expected quality and fit with the style, with a sample link or preview if possible.
- Cost: estimated total for this job, the page and date the price came from. If free, write "free". If a subscription is needed, give the monthly fee and say it must be cancelled after the job.
- Time and usage.
- Licence status and attribution need.
- What the user must do: open an account, pay, connect the tool, download files.
- Risks and weak points.

Then give your recommendation and reason. Mention what was chosen in an earlier similar decision. Wait for the answer.

If the user picks a paid route, fix the approved ceiling. The user does the payment and account steps; continue when access is ready.

If the user says "always use this route from now on", write it into the lasting preferences in `studio/STATE.md`. Otherwise the choice holds only for this job.

## 4. Production

For each asset or group of linked assets give the `technical-artist` agent a production task containing: asset description, spec, style conformance rules, target folder, engine and import format, **the chosen route** and **the approved ceiling**.

- Run independent assets in parallel, as many as the setting allows. Give assets of one set in one task so the style stays consistent.
- If many assets are needed, make one end to end first, show the user, and produce the rest after approval. This matters especially on a paid route.
- If the agent reports the route does not work, quality falls short or the amount would be exceeded, do not decide yourself: present the situation and new options to the user.

## 5. Check

- **Style:** have the `art-director` agent judge preview images (for sounds, measurements to `audio-director`). A rejected asset is fixed or replaced.
- **Licence:** check each asset's `studio/ASSET-LICENSES.md` record is complete. With a share-alike condition, a site-specific licence or doubt, ask the `legal-compliance` agent.
- **Technical:** fits budgets, correct scale and axes, shows without error in the game or a test scene.
- **Security:** only data files were taken from downloaded packs, bundled code was not imported, API keys were not written into the repository.
- **Spending:** amounts are entered in the spending record in `studio/STATE.md` and stayed within the approved figure.

## 6. Present

Show the user:

- Each asset's preview image and path in the game.
- How it was supplied: produced (with which tool) or ready-made (source and licence).
- Amount spent and remaining budget.
- Assets needing attribution and the text to add to the credits screen.
- Assets not supplied or falling short in quality, why, and options.
- What the user must do (download from sites asking for login, cancel a subscription no longer needed).

Say that the user needs to listen to sounds and music; you cannot judge the feel of an audio file.

Update the status of approved assets in the asset list; clear rejected ones from `assets/_incoming/` and remove them from the licence record.
