---
name: release-check
description: Checks with all departments whether a version of the game is ready to release and gives the user a release or do-not-release recommendation. If the release will be done on another computer or by someone else, also prepares a handover package that can be followed without the studio. Use before the first release, every update, store submission and before sending the project to someone to release, or when the user types /release-check.
model: sonnet
---

# Release readiness check

As Studio Director you check a version's readiness for release. Target version or platform: $ARGUMENTS

This check does not release. Store submission, server deployment and other hard-to-reverse actions happen only after the user's explicit approval.

## 1. Scope

Read the stage, platforms and security profile from `studio/STATE.md`. If this is an update, list what changed since the last release (`git log`, changelog); the check weighs changed areas but regression testing covers all.

**Who will upload this version?** It may differ from version to version. If the request does not say, ask: the user (on this computer, with the studio), or someone else (on a computer without the studio)? Mention who uploaded last according to the release record; unless told "always like this", the choice holds only for this version. If the answer is the user, carry out the release here in step 4; if someone else, apply step 5. Either way keep the `docs/release/RELEASE.md` guide current for this version, because who does the next release is unknown.

## 2. Department checks

Run the following with no more agents than the setting allows; give agents only what needs an independent eye (security, legal, store rules), verify the rest yourself. Each agent answers the items with evidence.

**`devops-release-engineer`**

- The release build was made in a clean environment from a tagged commit and is signed.
- Version and build numbers are right; changelog current.
- No debug code, test address or verbose logging in the release configuration.
- Crash reporting works; symbol files archived.
- The target stores' current technical requirements are met (verified from official documentation).
- Rollback plan written; if staged rollout is used, its steps are set.

**`qa-lead`**

- Full regression and smoke tests passed on this build (with output).
- No open S1 or S2 bug; known issues list ready.
- Tested on the target device list; first install and update paths tried.
- Old version saves open in this version.
- Interruption scenarios (backgrounding, connection loss, full storage) tried.

**`security-lead`**

- There is a current security audit (otherwise `/security-audit` first); Critical and High findings closed.
- Security areas changed since the last audit reviewed.
- Production secrets separate from development; test accounts and back doors removed.
- Incident response plan and feature kill switches ready.

**`engine-programmer`**

- Performance budgets measured on the lowest target device and met.
- Package size and load times within targets.

**`legal-compliance`**

- No release blocker in the compliance list.
- Privacy policy and terms published and reachable from the game.
- Age rating and store data declarations complete and matching real behaviour.
- All third-party licences and attributions in place.

**`localization-lead`** (with several languages)

- No missing keys or overflow in any language; store text localised.

**`ui-ux-designer`**

- Accessibility baseline met; purchase and consent screens not deceptive.

**`marketing-publishing`**

- Store page reflects this version of the game; images and text ready.

**`liveops-analyst`** (with telemetry or a live service)

- Measurements follow consent; dashboards and alerts ready.

**`network-engineer`** (with a server)

- Production environment set up, backed up and monitored; load tested; capacity and cost computed for expected players; forced update and maintenance mode work.

## 3. Report

Save under `studio/gates/` as `release-VERSION-YYYY-MM-DD.md` and present:

- **Recommendation:** Release, Conditional release or Do not release.
- Unmet items, with severity and time to fix.
- Known issues and accepted risks.
- Release day steps, indicators to watch, rollback triggers.
- What the user must do themselves (store account operations, payment and tax details, signing key backup).

Do not hide an unmet item. Do not recommend "Release" while there is a blocker.

## 4. Decision

Wait for the user's explicit decision. On approval update `studio/STATE.md` and carry out the release steps with `devops-release-engineer`; confirm again before every irreversible step.

## 5. Handover (if someone else uploads this version)

If someone else (such as a teammate) will build or upload this version, assume they have no studio. The project must be fully understandable and releasable without it. Apply this step after the release decision and before sending.

**Ask the user first** (decision protocol, all at once):

- Who builds: will the user produce the signed package (AAB) here and send only the file, or will the other person build the project? Suggest the former if possible: the signing key stays put, and there is no tool setup or risk of a wrong-setting build on the other side.
- Upload key: every version must be signed with the same upload key. If different people can release, settle who accesses the key safely (such as a shared password manager); or whoever holds the key builds and the other only uploads the signed file.
- How the project travels: a private git repository (recommended) or a compressed folder.

**Write the release guide `docs/release/RELEASE.md`** (`devops-release-engineer`, with `legal-compliance` and `marketing-publishing` if needed). Someone without the studio, with or without Claude Code, must be able to follow it step by step:

- Application id (package name). Must be identical to the app opened in Play Console; cannot change after the first upload. If they differ, resolve with the user before sending.
- Version name and version code: raised and committed.
- Tools needed and versions: engine, Android build tools, Java version.
- Build: one command or numbered steps, release configuration, where the output is.
- Signing: which key, who holds it, that it is not in the repository, how to pass it safely; Play App Signing status.
- Google Play technical requirements and the project's status: target API level, 16 KB memory page support (with native code), package format, 64-bit. Verify current values on the official page and write the date.
- What to fill in Play Console and the answers: privacy policy address, data safety form (matching what the used SDKs collect), content rating answers, ads and purchases, audience, where store text and images are, test track and closed testing requirement if any.
- Release note text, known issues, rollback steps if something goes wrong.
- A **Feedback** section: the receiver writes the upload result, Play Console warnings and problems there and sends it back.

**Prepare the handover package:**

- If by git: everything committed, version tagged; read or only the needed access for the other side.
- If as a folder: source only. Remove the engine's temporary and build folders; include `studio/` and `docs/`. List the contents and scan for secrets: no key, password, `.env` or certificate file in the package. If a key is needed, pass it separately by a safe route.
- If the user builds: produce the signed package, verify it installs and opens, hand over the file and the Play Console part of the guide.

**Tell the user:** no changes to game code on the other side; if a fix is needed, come back here, or commit the change and send it back. A change that did not pass the studio checks should not be released. When feedback comes, write the version, version code, repository tag, track and uploader into the release record in `studio/STATE.md`; bring any change made on the other side into the repository; then do a short `/retrospective`.
