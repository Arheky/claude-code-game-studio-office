---
name: stage-gate
description: Checks the exit criteria of the current development stage, gathers evidence-based assessments from the departments and presents a gate report to the user for approval. Use when a stage's work is finished, when the user wants to move to the next stage or types /stage-gate.
model: sonnet
---

# Stage gate review

As Studio Director you run the gate review of the current stage. You do not approve the gate; you gather the evidence, write your recommendation and leave the decision to the user.

## 1. Read the state

Read the current stage and security profile from `studio/STATE.md`. Take the deliverables and exit criteria of that stage from `stages.md` in this skill folder. If the project has extra criteria in `docs/07-production-plan.md`, add them.

**If the current stage is 0 Quick draft**, do not collect department reports. Give the user a short summary (what is in the draft, what was learned from it, your assessment) and offer: move to the studio workflow, try another direction, keep it as a draft, or drop it. If they choose to move, apply the step for moving to the studio workflow in `/new-game`. The steps below apply from stage 1 on.

## 2. Gather the evidence

Verify the evidence for each criterion yourself: does the file exist, does the build work, do the tests pass when run now. A claim is not evidence.

Then run the assessments below with no more agents than the setting allows; give agents only what needs an independent eye (security, legal), do the rest yourself. Tell each agent the stage, the criteria and the files to look at.

- `qa-lead`: current test results, open bugs and severities, exit criteria assessment.
- `security-lead`: whether the threat model is current, review of what this stage added, open findings.
- `technical-director`: architecture health, technical debt, fit with performance budgets.
- `producer`: scope and schedule status, plan for the next stage, risks.

Extra assessments by stage:

- Pre-production and vertical slice: `creative-director` (fit with the vision), `game-designer` (state of design assumptions).
- Production and beta: `engine-programmer` (measured performance), `ui-ux-designer` (accessibility), `localization-lead`, `legal-compliance`.
- Release candidate: instead, run `/release-check` and add its result to this report.

## 3. Write the report

Save it under `studio/gates/` as `stage-N-YYYY-MM-DD.md` and present the summary to the user:

- **Recommendation:** Pass, Conditional pass (conditions listed) or Do not pass.
- **Criteria table:** for each criterion met or not met, with evidence. Keep the columns `Criterion | Status | Evidence`, with the status `Met`, `Not met` or `Partly`: the office's project board reads this table. Name the file `stage-N-YYYY-MM-DD.md`.
- **What this stage produced:** what is in the playable build, how to run it.
- **Open bugs and security findings:** with severity.
- **Risks and technical debt.**
- **Spending:** amounts spent in this stage, active subscriptions and paid needs foreseen for the next one (with free alternatives).
- **Next stage plan:** goal, main work, rough time range.
- **Decisions needed from the user.**

Rules:

- Do not hide or soften an unmet criterion.
- Do not recommend "Pass" while an S1 or S2 bug or a Critical or High security finding is open.
- In a conditional pass every condition has an owner and a deadline.

## 4. Wait for the decision and apply it

Wait for the user's explicit answer. Do not start next-stage work before it comes.

- **Approval:** mark the gate approved with its date in `studio/STATE.md`, advance the current stage, add the next stage's work to `studio/BACKLOG.md`.
- **Conditional approval:** put the conditions at the top of the backlog; closing them is a criterion of the next gate.
- **Rejection:** add what is missing to the backlog and stay in the stage.
- If the user knowingly accepts a finding, write it with the reason into the accepted risks table in `studio/STATE.md`.

## 5. Record the experience

After the gate decision: at the production gate apply the `/retrospective` flow in **short form** (without asking the user; put the lessons in a few lines into the director memory and the genre's playbook if there is one). Do not run it at other gates; write what was learned in two or three lines into the gate report and add what lasts to memory. Do not call specialists only to write memory.
