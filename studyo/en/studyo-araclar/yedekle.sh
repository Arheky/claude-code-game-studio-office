#!/usr/bin/env bash
# Game Studio - experience backup (macOS, Linux, WSL)
# Backs up memories, toolkit, skills, specialist definitions and CLAUDE.md.
# Usage: bash yedekle.sh [--hedef "/path"]   (default ~/OyunStudyosuYedek)
set -euo pipefail

CLAUDE="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
AYAR="$CLAUDE/studyo-yedek-hedef.txt"
YEREL=0

if [ "${1:-}" = "--hedef" ] && [ -n "${2:-}" ]; then
  mkdir -p "$2"
  HEDEF="$(cd "$2" && pwd)"
  printf '%s' "$HEDEF" > "$AYAR"
elif [ -f "$AYAR" ]; then
  HEDEF="$(cat "$AYAR")"
else
  HEDEF="$HOME/OyunStudyosuYedek"
  YEREL=1
fi
mkdir -p "$HEDEF"

cd "$CLAUDE"
parcalar=()
for d in agent-memory studyo-kit studyo-araclar studyo-kurallari agents skills CLAUDE.md projects/*/memory; do
  [ -e "$d" ] && parcalar+=("$d")
done
if [ "${#parcalar[@]}" -eq 0 ]; then
  echo "Nothing to back up: no memory folders found."
  exit 0
fi

DOSYA="$HEDEF/studyo-yedek-$(date +%Y%m%d-%H%M%S).tar.gz"
tar -czf "$DOSYA" --exclude=skills/synced "${parcalar[@]}"

toplam=$(ls -1 "$HEDEF"/studyo-yedek-*.tar.gz 2>/dev/null | wc -l | tr -d ' ')
if [ "$toplam" -gt 30 ]; then
  ls -1 "$HEDEF"/studyo-yedek-*.tar.gz | sort | head -n $((toplam - 30)) | while IFS= read -r f; do rm -f "$f"; done
fi

echo "Backup saved: $DOSYA"
if [ "$YEREL" = 1 ]; then
  echo "WARNING: the backup is on this computer's own disk; reformatting would delete it too."
  echo "Copy this folder to the cloud or an external disk, or choose another one with --hedef: $HEDEF"
fi
