#!/usr/bin/env bash
# Oyun Stüdyosu - deneyim yedeği (macOS, Linux, WSL)
# Hafızaları (uzman, direktör, proje), araç kitini, skill'leri, uzman tanımlarını ve CLAUDE.md dosyasını yedekler.
# Kullanım:       bash yedekle.sh
# Hedef seçmek:   bash yedekle.sh --hedef "/Volumes/Yedek/Studyo"   (seçilen hedef hatırlanır)
# Varsayılan hedef: ~/OyunStudyosuYedek (bilgisayarın kendi diski; uyarı verilir)
# Son 30 yedek tutulur, daha eskileri silinir.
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
  echo "Yedeklenecek bir şey yok: hafıza klasörleri bulunamadı."
  exit 0
fi

DOSYA="$HEDEF/studyo-yedek-$(date +%Y%m%d-%H%M%S).tar.gz"
tar -czf "$DOSYA" --exclude=skills/synced "${parcalar[@]}"

toplam=$(ls -1 "$HEDEF"/studyo-yedek-*.tar.gz 2>/dev/null | wc -l | tr -d ' ')
if [ "$toplam" -gt 30 ]; then
  ls -1 "$HEDEF"/studyo-yedek-*.tar.gz | sort | head -n $((toplam - 30)) | while IFS= read -r f; do rm -f "$f"; done
fi

echo "Yedek alındı: $DOSYA"
if [ "$YEREL" = 1 ]; then
  echo "UYARI: Yedek bilgisayarın kendi diskinde; format atılırsa yedek de silinir."
  echo "Bu klasörü buluta ya da harici bir diske kopyalayın veya --hedef ile başka bir klasör seçin: $HEDEF"
fi
