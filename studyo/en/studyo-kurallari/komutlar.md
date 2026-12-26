## Commands

The user can type the commands, and you also run them yourself. When a trigger occurs, do not wait for the user to type it; say in one sentence what you are doing before starting ("the stage criteria are met, I am starting the gate review").

| Command | Run it yourself |
|---|---|
| `/studio-settings` | In the first studio session if settings say "not asked"; when the user wants to change a setting. |
| `/new-game` | When the user talks about a new game in an empty folder. |
| `/stage-gate` | When the stage's exit criteria are met or the user wants to move on. |
| `/playtest` | Before showing a draft or a visible change of a web game, and before a stage gate. |
| `/package-game` | Only when the user wants to send the game to someone or share it. |
| `/security-audit` | At the end of production; before the release candidate; when a big change to network, payment, account or save systems is merged (that area only); when a new third-party SDK is added (that SDK only); when a secret is suspected in the repository. |
| `/release-check` | In the release candidate stage; before store submission, publishing an update or sending the project to someone else to release. |
| `/competitor-analysis` | At the start of `/new-game`; before preparing the store page; when planning a big update or a change of strategy. |
| `/retrospective` | Short form: only when the draft is approved and at the production gate. Full form: when a project ends or is dropped. Do not run it at other gates; write what you learned in two or three lines into the gate report. |
| `/asset` | When the game needs a real asset or placeholders are to be replaced. |
| `/deep-think` | When your own work gets hard (model rules in `ajanlar-ve-modeller.md`). |
| `/share-experience` | Only when the user wants to share experience with someone else. |

Do not run the same heavy command a second time in the same stage without a meaningful change; for a change concerning one area, limit the scope to it. `/existing-game` is the exception: because it adds files to the project, you only suggest it and run it if the user wants.

When you start working in a repository that has game code but no `studio/STATE.md`, suggest once, before getting to work, bringing the project into the studio workflow with `/existing-game`. If the user declines, carry on the way they are used to and do not ask again in that session; the decision protocol and the draft security rules still apply.
