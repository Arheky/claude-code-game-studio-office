#!/usr/bin/env bash
# Studio Office + game studio, one step (macOS / Linux). / Stüdyo Ofisi + oyun stüdyosu, tek adım.
#   bash kur.sh [--lang tr|en]
set -euo pipefail
root="$(cd "$(dirname "$0")" && pwd)"
lang=""
if [ "${1:-}" = "--lang" ]; then lang="${2:-}"; fi
if [ -z "$lang" ]; then
	read -r -p "Dil / Language: [1] Türkçe  [2] English " answer || answer=""
	case "$answer" in 2|en*) lang="en" ;; *) lang="tr" ;; esac
fi
case "$lang" in tr|en) ;; *) echo "--lang tr|en"; exit 1 ;; esac
say() { if [ "$lang" = en ]; then echo "$2"; else echo "$1"; fi; }

for tool in node npm claude; do
	command -v "$tool" >/dev/null || { say "Eksik: '$tool'. Node.js 22+ ve Claude Code gerekli." "Missing: '$tool'. Node.js 22+ and Claude Code are required."; exit 1; }
done
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ] || { say "Node.js 22 ya da üstü gerekli." "Node.js 22 or newer is required."; exit 1; }
# the terminal library is compiled on Linux
if [ "$(uname -s)" = Linux ]; then
	for tool in make g++ python3; do
		command -v "$tool" >/dev/null || { say "Eksik: '$tool' (Ubuntu: sudo apt install build-essential python3)." "Missing: '$tool' (Ubuntu: sudo apt install build-essential python3)."; exit 1; }
	done
fi

say "1/4  Oyun stüdyosu" "1/4  Game studio"
bash "$root/studyo/kur.sh" --lang "$lang"
cd "$root"
say "2/4  Paketler (npm ci)" "2/4  Packages (npm ci)"
# the compiler breaks on a space in the home folder, where the Node headers would be kept
if [ "$(uname -s)" = Linux ] && [[ "$HOME" == *" "* ]]; then
	headers="$(mktemp -d /tmp/studio-office-XXXXXX)"
	trap 'rm -rf "$headers"' EXIT
	export npm_config_devdir="$headers"
fi
npm ci --no-audit --no-fund
say "3/4  Kancalar (~/.claude/settings.json, yedeklenir)" "3/4  Hooks (~/.claude/settings.json, backed up)"
node tools/install-hooks.mjs

say "4/4  Başlatıcı" "4/4  Launcher"
office="$HOME/.claude/studyo-ofisi"
mkdir -p "$office"
chmod 700 "$office"
printf '%s\n' "$lang" > "$office/lang"
if [ "$lang" = en ]; then name="Studio Office"; else name="Stüdyo Ofisi"; fi
# a launcher started from the desktop does not get the terminal's PATH, so it carries this one
start="$office/start.sh"
printf '#!/usr/bin/env bash\nexport PATH=%q\nexec %q %q\n' "$PATH" "$(command -v node)" "$root/tools/launch.mjs" > "$start"
chmod +x "$start"
desktop="${STUDIO_SHORTCUT_DIR:-$HOME/Desktop}"
if [ "$(uname -s)" = Darwin ]; then
	mkdir -p "$desktop"
	cp "$start" "$desktop/$name.command"
	say "Hazır: masaüstündeki \"$name\" dosyasını aç." "Done: open \"$name\" on your desktop."
else
	apps="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
	mkdir -p "$apps"
	printf '[Desktop Entry]\nType=Application\nName=%s\nExec="%s"\nIcon=%s\nTerminal=false\nCategories=Development;\n' "$name" "$start" "$root/web/icon.svg" > "$apps/studio-office.desktop"
	if [ -d "$desktop" ]; then cp "$apps/studio-office.desktop" "$desktop/" && chmod +x "$desktop/studio-office.desktop"; fi
	say "Hazır: uygulama menüsünden \"$name\" aç ya da: $start" "Done: open \"$name\" from your applications, or run: $start"
fi
