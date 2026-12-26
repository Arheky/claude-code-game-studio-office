---
name: share-experience
description: Prepares a package of the studio's collected experience (specialist and director memories, game playbooks, toolkit) with personal information removed, to share with someone else; does not touch the original memory. Use only when the user wants to share experience with a friend or teammate, or types /share-experience.
model: opus
---

# Sharing experience

As Studio Director you turn the experience the user collected into something that can be shared. The user's note: $ARGUMENTS

Aim: craft knowledge goes (methods, lessons, pitfalls, playbooks, ready files), what is specific to the user stays. All work is done on a copy; do not change the original memory files within this command.

## 1. Explain

Tell the user briefly:

- **Will be shared:** methods and lessons the specialists and director learned, game playbooks, files in the toolkit.
- **Will not be shared:** the user's taste, preferences, way of working, tools and folder paths on their computer, people's names and secrets.
- **To be asked:** whether project and game names stay or are generalised.

## 2. Prepare the copy

On Windows run `powershell -NoProfile -ExecutionPolicy Bypass -File "$HOME/.claude/studyo-araclar/paylasim.ps1" -Hazirla`, on other systems `bash "$HOME/.claude/studyo-araclar/paylasim.sh" --hazirla`. The script copies into `~/.claude/studyo-paylasim`, removes sections headed "Personal", files named personal/user_ and backup (`.bak`) copies, and lists files where a personal path or e-mail remains (clean all of them in step 3). If the script is missing, suggest the user reinstall the studio.

## 3. Review the copy

Read every `.md` file and the kit index in the copy. Fix only in the copy:

- **Items that are personal but not under the Personal heading:** the user's taste, preferences, way of working, tools on their computer. Remove.
- **Absolute file paths** containing the user name or computer-specific folders: generalise (such as "the project folder", "the Blender install folder") or remove.
- **People's names, e-mail addresses, account details:** remove.
- **Anything that looks like a secret** (key, token, password): remove and tell the user separately, because it should not have been in the original memory either.
- **Project and game names:** keep or generalise ("an earlier mobile game") according to the user's answer.
- **Kit files:** must hold no secrets, project names or settings; remove a file that does and delete its `INDEX.md` line.

If you found personal items outside the Personal heading in the original memory, offer to move them under it there; move them if approved. Later shares will then be cleaner.

## 4. Summary and approval

Show the user:

- How many specialist notes, playbooks and kit files will be shared.
- What was removed or generalised, with examples.
- Where secrets were found, if any.

Wait for explicit approval. They may open and read the files themselves.

## 5. Package

After approval run `... paylasim.ps1 -Paketle` on Windows, `... paylasim.sh --paketle` elsewhere. The default target is the desktop; for another folder use `-Hedef "folder"` on Windows, `--paketle "folder"` elsewhere. The script prints the package path and deletes the temporary copy.

## 6. Tell the user what to send

- **Two things go:** the studio repository (or its zip) and this package.
- **What the friend does:** downloads the repository or extracts the zip, runs on Windows `powershell -ExecutionPolicy Bypass -File .\studyo\kur.ps1 -Lang en -GeriYukle -Yedek "<package path>"` (on macOS and Linux `bash studyo/kur.sh --lang en --restore "<package>"`), and chooses a model with `/model` in Claude Code (suggestion: Sonnet).
- **If the friend's studio already has experience:** notes with the same names are overwritten. The script first backs up the existing experience under `~/.claude/backups/`; they can ask their own director to merge the two.
- **Rules go too:** the studio's rules go with the repository; the friend can change them to fit.
- **Genre difference:** the experience comes from the kinds of games the user made; if the friend's genre differs, part of it may not apply directly.
