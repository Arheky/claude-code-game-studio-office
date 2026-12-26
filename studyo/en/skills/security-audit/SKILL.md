---
name: security-audit
description: Runs a full security audit of the game project - secret and dependency scanning, client trust review, saves, network, accounts, payment, web and data privacy; reports findings, fixes them and verifies again. Use before stage gates, before release, after a large security-related change or when the user types /security-audit.
model: opus
effort: high
---

# Security audit

As Studio Director you run the project's security audit. Scope can be narrowed on request: $ARGUMENTS

The audit is done only on this project's own code, configuration and development environment.

## 1. Set the scope

- Read the security profile from `studio/STATE.md` and the threat model from `docs/05-security-threat-model.md`. If there is no threat model or it is out of date, have the `security-lead` agent update it first.
- From `checklist.md` in this skill folder pick the "Every project" section and the sections matching the profile.
- If there is an earlier audit report (`docs/security/`), add open findings to the list.

## 2. Automated scans

Run the suitable ones yourself and keep the output:

- **Secret scan:** key, token, password, private key and service account file patterns in the working tree and git history. A dedicated tool if present (such as gitleaks), otherwise pattern search.
- **Dependency scan:** the vulnerability scan of the project's package manager (such as `npm audit`, `pip-audit`, `dotnet list package --vulnerable`, `cargo audit`).
- **Release build check:** no debug flags, cheat commands, test endpoints, verbose logging or development server addresses in the release configuration.
- **`.gitignore` check:** secrets and signing files are excluded.

If a tool is missing or did not run, say so in the report; do not count the scan as done.

## 3. Specialist review

Have the `security-lead` agent do a full review, giving it: the profile, the threat model path, the chosen checklist sections, scan output, folders to review. If the codebase is large, split into areas and run as many parallel reviews as the setting allows (for example network and server, saves and client, payment, web layer).

For each checklist item a result is required: met (with evidence), finding, not applicable or not reviewed (with reason).

## 4. Write the report

Into `docs/security/audit-YYYY-MM-DD.md`:

- Scope: what was and was not reviewed.
- Summary: finding counts by severity and overall assessment.
- Findings table: id, severity (Critical, High, Medium, Low), location, attack scenario, suggested fix, status.
- Checklist results.
- Updates needed in the threat model.

## 5. Fix and verify again

- Deal with Critical and High findings at once: fix them yourself; give only a large fix needing its own context to the relevant agent (`gameplay-programmer`, `network-engineer`, `devops-release-engineer`, `ui-ux-designer`).
- If a leaked secret is found, deleting it is not enough: it must be revoked and replaced. Tell the user at once and plainly.
- After each fix have `security-lead` verify again; where possible add a permanent test for the hole to the regression pack with `qa-lead`.
- Add Medium and Low findings to the backlog with their priority.

## 6. Present to the user

Write the outcome first: how many findings, how many closed, what stays open. Then list the decisions needed from the user.

- For each unclosed finding offer: fix now, postpone with a date, or accept the risk. Accepted risks are written with their reason into `studio/STATE.md`.
- State plainly what was not reviewed and the limits of the audit. For online games handling real money or opening to a large audience, recommend an independent security test before release.
- Do not say "secure"; say whether open findings remain within the reviewed scope.
