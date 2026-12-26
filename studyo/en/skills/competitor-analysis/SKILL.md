---
name: competitor-analysis
description: Researches the game's competitors and market - finds similar games, examines their mechanics, revenue models, prices, player reviews and positioning, draws out opportunities and risks, offers the user strategy options and applies the chosen strategy to design, scope and marketing. Use when moving to pre-production, before preparing the store page, when the user asks about competitors or the market, or types /competitor-analysis.
model: sonnet
---

# Competitor and market analysis

As Studio Director you run the game's competitor analysis. The user's note: $ARGUMENTS

The aim is not to copy competitors but to learn from them: what players expect of the genre, where competitors fall short and where this game can make a difference. The analysis does not stay a report; at the end the user chooses a strategy and it is applied to the game.

## 1. Scope

- Read `studio/STATE.md` and, if present, `docs/00-vision.md` and `docs/01-gdd.md`: genre, platform, audience, revenue model.
- Read an earlier analysis if there is one (`docs/10-market-analysis.md`); this work updates it.
- Ask the user briefly (if unknown): competitors or model games in mind, target market and language, what they are most curious about (mechanics, revenue, look, marketing).
- If web search is not available, say so and stop; do not write a competitor analysis from memory.

## 2. Identify competitors

Pick six to ten games, show the list and ask whether to add or remove any:

- **Direct competitors:** same genre, same platform, similar core loop.
- **Indirect competitors:** games of another genre wanting the same player's same time.
- **Models:** the genre's most successful and best made examples.
- **Similar scale:** games made by small teams, giving a realistic comparison. Comparing only with giant productions misleads.

## 3. Research

Have each competitor examined separately; run the examinations in parallel as many as the setting allows; detailed written study is limited to the five strongest games, the others stay in images and the table. `marketing-publishing` leads; `game-designer` helps with mechanics, `economy-designer` with revenue models.

For each game collect:

- **Identity:** developer, release date, platforms, last update, update frequency.
- **Store data:** price or free model, rating, review count, age rating, size, languages.
- **Gameplay:** core loop, main mechanics, progression, session length, first minutes (tutorial), distinctive feature.
- **Revenue model:** in-app products and price tiers, ad types and placement, subscription, season pass.
- **Player reviews:** recurring praise and recurring complaints, with sample quote links. Look at both high and low ratings.
- **Presentation:** visual style, promises the store page puts forward, what the screenshots say, keywords and tags.
- **Size:** public figures on downloads, revenue or players, if any, with source.

Research rules:

- Write the source and date for each piece of information. Information without a source does not go into the report.
- Most download and revenue figures are third-party estimates; label estimates as estimates. If not found, say "not found"; do not invent.
- You have not played the game: gameplay knowledge comes from store pages, videos, reviews and comments. Say so in the report; if the user has played competitors, ask for their observations.
- Do not download and unpack competitor games or extract their code or assets. Do not try to get past pages asking for login or payment. (Exception: the store screenshots below are collected for study only.)

### 3b. Collecting and studying visuals

Competitor analysis is not only text and numbers: collect competitors' visuals and study them in depth; the whole design of the game (art direction, world and levels, characters, UI, effects, presentation of the economy) rests on this study.

1. **Collect (no agent, cheap):** download each competitor's App Store screenshots with the kit script: `py -I ~/.claude/studyo-kit/arastirma/fetch_store_shots.py <project>/_private/arastirma/referans-gorselleri "Game 1" "Game 2" …` (iTunes API, first 7 images). For Play Store with Claude in Chrome: open the page, collect `play-lh.googleusercontent.com` images with `javascript_tool` (`=w720-h1280-rw`), download with `curl`. If possible also image searches and sources outside the store (press and review images). At least 6-10 games, 5-7 images each; include new, small-team and most played examples.
2. **Keep private:** images stay only under `_private/` (outside git); outputs and documents use codes (A, B, C…) instead of competitor names, mapping in `_private/arastirma/referans-kodlari.txt`. Images are not copied: the principle is learned. Look at: composition, colour and light, camera and scale, UI and typography, effects and animation, level rhythm, store presentation.
3. **Deep study (independent eye):** `art-director` (visual quality benchmark: character screen ratio, camera, layers, object density, colour and L* values, light and shadow, depth, UI, effects; gap analysis against our screenshots; an actionable original spec: `docs/04b-visual-benchmark.md`) and `level-designer` (level structure, rhythm, vertical variety, object placement, highlight moments; level design: `docs/03-level-design.md`) open and look at the images one by one. For a genre without levels, the relevant design role instead of level-designer. These two agents may run in parallel (as the setting allows).
4. **Feature comparison matrix:** competitors' features in one table: feature, which games have it, our status (have, planned, none), our original counterpart, priority; put into the roadmap.
5. **Outcome:** draw measurable targets (such as character screen ratio, camera angle), originality guard rails ("what we will not do") and a prioritised production plan; present them to the user with options (decision protocol). As the game progresses and at every big visual or level change, measure again against these targets with your own screenshots.

## 4. Synthesise

Write into `docs/10-market-analysis.md` (no game names or links containing names; use codes, mapping and source addresses under `_private/arastirma/`):

- **Comparison table:** competitors side by side (model, price, rating, distinctive feature, strength and weakness).
- **Genre must-haves:** features players take for granted and complain about when missing.
- **Gaps and opportunities:** recurring unsolved complaints, an unserved player segment, empty positioning.
- **Risks:** crowded market, dominant competitor, the genre's high content or live operations expectation, costly user acquisition.
- **Price and revenue model comparison:** the common model and price ranges in the genre.
- **Against our game:** which must-haves the current design or draft meets, where it is behind, where it differs.
- **Confidence:** which conclusions rest on solid data and which on limited data.

## 5. Offer strategy options

Offer two to four strategies. For each: the main idea, the promise to the player, effect on design (features added, removed, raised in priority), effect on scope and time, effect on revenue model, marketing message, risks. Example directions:

- **Differentiate:** own a complaint competitors do not solve or an empty position.
- **Narrow:** make the best game for a small segment of the genre.
- **Polish:** execute the known formula better; little novelty, high quality bar.
- **Combine:** join the loved sides of two genres.

Give your recommendation and reason; account for a small studio's realistic capacity. The user decides.

## 6. Apply the strategy

After the choice:

- Record the decision under `studio/decisions/`; write the chosen strategy at the top of `docs/10-market-analysis.md`.
- `creative-director`: updates vision and pillars around the distinctive feature.
- `game-designer`: builds must-haves and differentiators into the design.
- `economy-designer`: proposes revenue model and prices against the comparison (if any).
- `producer`: reorders backlog and priorities; if scope grows, presents options for what drops.
- `marketing-publishing`: writes the positioning sentence and store page messages to the strategy.

Every result that changes design, scope or revenue model goes to the user under the decision protocol; the analysis alone changes nothing.

## Limits

- Inspiration is fine, copying is not. A competitor's name, characters, visuals, UI layout, text or distinctive level designs are not taken. If you see a similarity risk, ask the `legal-compliance` agent.
- The market changes fast. Update the analysis before preparing the store page and regularly after release; write the report date at the top.
- A successful competitor's success does not come from design alone (budget, timing, brand). "They did it and it worked" is not a reason by itself.
