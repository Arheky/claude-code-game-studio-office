#!/usr/bin/env bash
# Oyun Studyosu setup (macOS / Linux). Usage: bash kur.sh [--lang tr|en] [--geri-yukle|--restore <zip or tar.gz>]
set -euo pipefail
src="$(cd "$(dirname "$0")" && pwd)"
dst="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
restore=""
lang=""
while [ $# -gt 0 ]; do
	case "$1" in
		--lang) lang="${2:-}"; shift 2 ;;
		--geri-yukle|--restore)
			restore="${2:-}"
			[ -f "$restore" ] || { echo "Yedek dosyasi bulunamadi / Backup not found: $restore"; exit 1; }
			shift 2 ;;
		*) echo "Bilinmeyen secenek / Unknown option: $1"; exit 1 ;;
	esac
done
lang_file="$dst/studyo-ofisi/lang"
installed=""
if [ -f "$dst/CLAUDE.md" ] && grep -q "OYUN-STUDYOSU:BASLA" "$dst/CLAUDE.md"; then installed=1; fi
before=""
if [ -f "$lang_file" ]; then before="$(tr -d '[:space:]' < "$lang_file")"; elif [ -n "$installed" ]; then before="tr"; fi
if [ -z "$lang" ]; then lang="$before"; fi
if [ -z "$lang" ]; then
	read -r -p "Dil / Language: [1] Turkce  [2] English " answer || answer=""
	case "$answer" in 2|en*) lang="en" ;; *) lang="tr" ;; esac
fi
case "$lang" in tr|en) ;; *) echo "--lang tr|en"; exit 1 ;; esac
say() { if [ "$lang" = en ]; then echo "$2"; else echo "$1"; fi; }
[ -d "$src/agents" ] || { echo "agents klasoru yok: betigi paketin icinden calistirin."; exit 1; }
backup="$dst/backups/oyun-studyosu-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$dst" "$backup"
for p in CLAUDE.md studyo-kurallari agents skills studyo-kit studyo-araclar agent-memory; do
	if [ -e "$dst/$p" ]; then cp -R "$dst/$p" "$backup/"; fi
done
for d in studyo-kurallari agents skills studyo-kit studyo-araclar; do
	mkdir -p "$dst/$d"
	# English: its own command folders; everything else is the base set with the translated files on top
	if ! { [ "$lang" = en ] && [ "$d" = skills ]; }; then cp -R "$src/$d/." "$dst/$d/"; fi
	if [ "$lang" = en ] && [ -d "$src/en/$d" ]; then cp -R "$src/en/$d/." "$dst/$d/"; fi
done
# language changed: take the other language's commands away (they are in the backup)
if [ -n "$installed" ] && [ "$before" != "$lang" ]; then
	if [ "$before" = en ]; then old="$src/en/skills"; else old="$src/skills"; fi
	for s in "$old"/*/; do rm -rf "$dst/skills/$(basename "$s")"; done
fi
# the user's own settings and preferences survive an update
for f in ayarlar.md tercihler.md; do
	keep="$backup/studyo-kurallari/$f"
	[ -f "$keep" ] || continue
	# an untouched template is replaced, so it follows the chosen language
	if cmp -s <(tr -d '\r' < "$keep") <(tr -d '\r' < "$src/studyo-kurallari/$f") || cmp -s <(tr -d '\r' < "$keep") <(tr -d '\r' < "$src/en/studyo-kurallari/$f"); then continue; fi
	cp "$keep" "$dst/studyo-kurallari/$f"
done
# replace only the studio's own block in CLAUDE.md; everything else the user wrote stays
own=""
if [ -f "$dst/CLAUDE.md" ]; then
	if grep -q "OYUN-STUDYOSU:BASLA" "$dst/CLAUDE.md" && ! grep -q "OYUN-STUDYOSU:BITIR" "$dst/CLAUDE.md"; then
		echo "CLAUDE.md icinde BITIR isareti yok; duzeltip tekrar calistirin."; exit 1
	fi
	own="$(awk '/<!-- OYUN-STUDYOSU:BASLA -->/ {skip=1} !skip {print} /<!-- OYUN-STUDYOSU:BITIR -->/ {skip=0}' "$dst/CLAUDE.md")"
fi
{
	if [ -n "$own" ]; then printf '%s\n\n' "$own"; fi
	echo '<!-- OYUN-STUDYOSU:BASLA -->'
	if [ "$lang" = en ]; then cat "$src/en/CLAUDE.md"; else cat "$src/CLAUDE.md"; fi
	echo '<!-- OYUN-STUDYOSU:BITIR -->'
} > "$dst/CLAUDE.md.new"
mv "$dst/CLAUDE.md.new" "$dst/CLAUDE.md"
if [ -n "$restore" ]; then
	# a shared package may only bring experience: memories and game playbooks, no rules or scripts
	tmp="$(mktemp -d)"
	case "$restore" in
		*.zip) unzip -q "$restore" -d "$tmp" ;;
		*) tar -xzf "$restore" -C "$tmp" ;;
	esac
	for d in agent-memory studyo-kit/oyun-kitaplari; do
		if [ -d "$tmp/$d" ] && [ ! -L "$tmp/$d" ]; then mkdir -p "$dst/$d"; cp -R "$tmp/$d/." "$dst/$d/"; fi
	done
	rm -rf "$tmp"
fi
mkdir -p "$(dirname "$lang_file")"
echo "$lang" > "$lang_file"
say "Kurulum tamam. Onceki dosyalarin yedegi: $backup" "Setup complete. Backup of earlier files: $backup"
say "Claude Code'u yeniden baslatin, /model ile modelinizi secin (oneri: Sonnet). Once /studyo-ayar, sonra bir oyun klasorunde /yeni-oyun yazin." "Restart Claude Code and pick your model with /model (suggestion: Sonnet). First /studio-settings, then /new-game in a game folder."
