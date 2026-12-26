---
name: studio-settings
description: Asks the user the studio's working settings with their consequences and saves them - approval for money and installs, push, deleting, phone testing, agent count, competitor names, research. Use in the first studio session, when settings still say "not asked", or when the user types /studio-settings or wants to change a setting.
---

# Studio settings

File: `~/.claude/studyo-kurallari/ayarlar.md`. Read it first and tell the current choices.

Rules:

- The user makes the choice. Write each option's **why and consequence** (what is gained, what is risked) plainly; do not steer, recommend only if asked.
- Use the multiple choice question tool if there is one; ask in groups (at most four). Ask only those "not asked" or the ones the user wants to change.
- An unanswered setting stays "not asked" and the default applies.
- Write answers into the "Choice" column of the file and sum up briefly at the end.

## Questions

**1. Spending money and installing software**
- *Ask every time:* no unexpected spending or installs; work may stop waiting for approval.
- *Install free packages without asking, ask about money:* fewer interruptions; software can be added to your computer without you knowing, and the security risk from packages is yours.
- *Spend without asking within a total budget I set:* least interruption; money goes without your approval and the limit is tracked only by the record the model keeps, with no technical barrier. Ask for the budget amount and write it.

**2. Push and release**
- *Ask every time:* you see what goes remote; you approve every time.
- *Push to the main branch of my private repository without asking:* the backup stays current by itself; wrong or unwanted content can reach the remote before you see it, and removing it from history is hard. Public repositories and store submission are still asked.

**3. Deleting**
- *Ask every time:* lowest risk of data loss; clean-up work slows.
- *Delete files that are committed in git and unchanged without asking:* limited risk because they can be brought back; you may still have to hunt later for a file that vanished unnoticed. Save files, user data and files outside git are still asked.

**4. Phone testing** (the foreground package check stays with every option)
- *Ask "is it free?" once per session:* you are not interrupted while using your phone.
- *This device is for testing only, do not ask:* tests run without waiting; if you are using the device at that moment, the screen is taken from you. Uninstalling apps or deleting data is still asked.

**5. Agents running at once**
- *One:* usage allowance is spent slowest; large work takes long.
- *Two:* balance of speed and cost.
- *Four:* parallel work is faster; you hit the usage limit much sooner and agents may collide in the same file.

**6. Competitor game names**
- *Not written into the repository (codes are used):* sharing the repository raises no trademark or copyright dispute; you must look at the mapping file when reading documents. The `pre-push` check blocks the name list.
- *May be written into documents:* easy to read; if the repository is shared or opened, the names go too. With this choice `_private/referans-adlari.txt` is left empty.

**7. Research**
- *Research first for every job:* current methods and tools are used; every job takes a bit longer and uses more.
- *Only for large or new work:* faster and cheaper; small jobs may use an outdated method.
- *Only when I ask:* cheapest; highest risk of deciding on out-of-date information.
