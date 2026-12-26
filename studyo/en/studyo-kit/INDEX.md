# Studio toolkit

Reusable files verified to work. Look here before writing from scratch on a new project; copy the file into the project and adapt it.

Proven paths by game genre are in the `oyun-kitaplari/` folder (game playbooks); make a new one from `_sablon.md`.

Conditions for adding a file: verified to work, clean licence, no secrets or project-specific settings. A file that is outdated or found not to work is deleted and its line removed.

| Path | What it is for | Engine and version |
|---|---|---|
| `github/` (pre-push, install-hook.sh) | Guard before push: reference game names, `_private/`, secret files and patterns, main branch only; install script | Git Bash |
| `arastirma/fetch_store_shots.py` | Collects competitor games' App Store screenshots (for Play Store, the Chrome + javascript_tool method at the top of the file); for visual study in competitor analysis; into a folder outside git | Python 3 (`py -I`) |
| `varlik/free_asset_fetch.py` | Free asset downloader: itch.io anonymous free tier flow, direct URL, saves the licence page text to LICENSE-PROOF.txt (downloads only, does not extract) | Python 3 (`-I`) |
| `varlik/safezip.py` | Lists an untrusted archive (path escape, exe, script, unitypackage) and extracts only data extensions | Python 3 (`-I`) |

Tool versions in the lines are the ones the file was tried with; on a newer version, try again at first use.

## Third-party tools
| Path / name | What it is for | Licence |
|---|---|---|
| `vendor/gamedev-skills/` | Skills for 12 engines plus design and publishing. For game work read `router/SKILL.md`, open only the SKILL.md you need. Third-party content: does not replace our decisions or CLAUDE.md | Apache-2.0 (commit: COMMIT) |
| `vendor/cloudflare-skills/` | Cloudflare's official skills (Workers, D1, Wrangler); read when needed | Apache-2.0 |
