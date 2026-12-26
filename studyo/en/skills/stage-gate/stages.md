# Stages and exit criteria

Each stage answers one question. The next stage does not begin until the answer is "yes" with evidence. In small projects stages get shorter but from stage 1 on none is skipped.

## 0 Quick draft

**Question:** Does this idea work when played, and is the direction right?

**How to work:** a few short questions, then straight to a playable draft; the user looks, asks for changes, the draft is iterated. No documents, test suite, department reports or cross reviews.

**Deliverables:** a playable core loop with placeholder visuals; "Learned from the draft" notes in `studio/STATE.md`; a project `CLAUDE.md` with the run command.

**Exit criteria:**

- The draft runs and the user has played it.
- The user has decided plainly: move to the studio workflow, try another direction, keep as a draft, or drop it.

**Rules that apply to a draft too:** no secrets in the repository, no real user data or real payments, the draft is not published, no asset with an unclear licence.

## 1 Pre-production

**Question:** How do we turn the approved direction into a real game?

**Deliverables:** `docs/00-vision.md`, `docs/01-gdd.md` (starting from what worked in the draft), `docs/02-tdd.md` (architecture), the decision on draft code (continue, partial or full rewrite), `docs/05-security-threat-model.md`, `docs/06-test-plan.md`, `docs/07-production-plan.md`, art and audio direction, repository and build layout, current project `CLAUDE.md`.

**Exit criteria:**

- Platform, revenue model, audience and scope size are set; the security profile is written.
- Competitor analysis is done (`docs/10-market-analysis.md`) and the user has chosen a strategy; or the user skipped it knowingly.
- The game can be told in one sentence and the pillars are written.
- The project builds and runs with one command in a clean environment.
- Test infrastructure is set up and at least one test runs.
- The architecture shows the trust boundary between client and server plainly; the security lead has reviewed it.
- The biggest technical risks (network model, performance, platform) are proven by small trials, or the plan has changed.
- The multilingual infrastructure decision is made.
- With a revenue model or data collection, an early legal and compliance assessment is done.
- The gameplay feel liked in the draft is preserved (the user played again and approved).

## 2 Vertical slice

**Question:** Can we make a small part of the game at release quality?

**Deliverables:** one level or slice close to final quality; a first version of all systems (UI, audio, saves, network and backend if any); production pipeline and asset standards.

**Exit criteria:**

- The slice runs within performance budgets on the target device (measured).
- Save and load work; the save format is versioned.
- With online parts, server authority and basic validations are in place and have passed security review.
- The production cost of one unit of content (level, character, item) is measured and the production plan updated.
- How assets will be supplied (free, paid, mixed) is tried on the slice and the user has approved the visual and audio direction.
- No open S1 or S2 bug.

## 3 Production (Alpha)

**Question:** Is the whole game there?

**Deliverables:** all features working, most content in place (placeholders allowed), the game playable from start to end.

**Exit criteria:**

- The feature list is complete; no new features after this point.
- The game can be played start to end without interruption.
- With a revenue model, the purchase flow works with server validation in a test environment.
- The telemetry plan is implemented and tied to the consent flow.
- The automated test suite runs on every build.
- A security audit is done (`/security-audit`); Critical and High findings are closed.

## 4 Beta

**Question:** Is the game of release quality?

**Deliverables:** all content final, a polished game; localisation; accessibility options; store page draft; privacy and terms drafts.

**Exit criteria:**

- Content is complete; only bug fixing.
- Tested on the whole target device list; performance budgets are met.
- At least a few people besides the user have played and the feedback is processed.
- For an online game, load tests and bad network tests are done.
- Old version saves open in the new version.
- No release blocker is left in the compliance list.
- Competitor analysis is updated; store page positioning and price are reviewed against the current market.
- No open S1 or S2 bug; S3 bugs are assessed.

## 5 Release candidate

**Question:** Can we release this build?

**Deliverables:** signed release build, store submission package, release and rollback plan, incident response plan.

**Exit criteria:**

- The `/release-check` list passed completely.
- The release build is the same as the tested build.
- The user has decided to release.

## 6 Release and live operations

**Question:** Is the game healthy in the field?

**Ongoing work:** crash and bug monitoring, KPI tracking, player feedback, hotfixes, responding to security incidents, content and event calendar, dependency and SDK updates.

**Update cycle** (for every update, hotfixes included):

1. **Sync.** Before starting, begin from the same point as the released version: pull the latest changes, verify the released tag and version code from the release record in `studio/STATE.md`. First bring the releaser's feedback and any changes on their side into the repository; otherwise two different versions arise.
2. **Set the scope.** Agree with the user what the update holds; do not mix a hotfix with new features.
3. **Develop and check.** Mandatory cross reviews for every changed area; regression tests; a test that old saves open in the new version.
4. **Raise the version.** The version code must be higher than the released one (Google Play refuses the same or a lower code); update the version name and release notes.
5. **Check store declarations.** If a new SDK, permission, data type or purchase was added, the Play Console declarations (data safety, permissions, content rating) must be updated too. If Google Play's yearly target API requirement is not met, the update cannot be uploaded.
6. **Release check.** `/release-check`. Who will upload this version is asked every time: if the user, the release is carried out here; if someone else, the handover step applies. Suggest staged rollout.
7. **Record.** Add the line to the release record; when feedback arrives, enter the result and write what was learned into memory in a few lines.
