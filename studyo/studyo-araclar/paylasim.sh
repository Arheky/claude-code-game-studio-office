#!/usr/bin/env bash
# Oyun Stüdyosu - deneyimi paylaşıma hazırlama (macOS, Linux, WSL)
# Adım 1: bash paylasim.sh --hazirla
#   Hafızaların ve araç kitinin bir kopyasını oluşturur; "Kişisel" başlığı altındaki bölümleri
#   ve kisisel*.md dosyalarını kopyadan çıkarır. Asıl hafızaya dokunulmaz.
# Adım 2 (kopya gözden geçirildikten sonra): bash paylasim.sh --paketle [klasör]
#   Kopyayı tarihli bir arşiv yapar (varsayılan: ~/Desktop) ve geçici kopyayı siler.
set -euo pipefail

CLAUDE="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
TMP="$CLAUDE/studyo-paylasim"

strip_personal() { # dosya
  awk '
    /^#+[ \t]/ {
      match($0, /^#+/); lvl = RLENGTH
      if (skip > 0 && lvl <= skip) skip = 0
      if (skip == 0 && tolower($0) ~ /^#+[ \t]+(ki(s|ş|Ş)isel|personal)/) { skip = lvl; next }
    }
    skip == 0 { print }
  ' "$1" > "$1.tmp" && mv "$1.tmp" "$1"
}

case "${1:-}" in
  --hazirla)
    rm -rf "$TMP"; mkdir -p "$TMP"
    n=0
    for d in agent-memory studyo-kit; do
      if [ -d "$CLAUDE/$d" ]; then cp -R "$CLAUDE/$d" "$TMP/"; n=$((n + 1)); fi
    done
    if [ "$n" = 0 ]; then echo "Paylaşılacak deneyim bulunamadı."; exit 0; fi
    find "$TMP" -type f \( -iname 'kisisel*' -o -iname 'kişisel*' -o -iname 'personal*' -o -iname 'personal*' -o -iname 'user_*' -o -name '*.bak*' \) -exec rm -f {} +
    find "$TMP" -type f -name '*.md' | while IFS= read -r f; do strip_personal "$f"; done
    echo "Paylaşım kopyası hazır: $TMP"
    kalan="$(cd "$TMP" && grep -rIilE "Users[\\/]+$(basename "$HOME")|[A-Za-z0-9._+-]+@(gmail|hotmail|outlook|yahoo)\." . --exclude-dir=vendor || true)"
    if [ -n "$kalan" ]; then echo "UYARI: şu dosyalarda kişisel yol ya da e-posta var; paketlemeden önce temizleyin:"; echo "$kalan"; fi
    echo "Kişisel bölümler ve kişisel dosyalar çıkarıldı. Kalan içeriği gözden geçirin, sonra --paketle ile paketleyin."
    ;;
  --paketle)
    [ -d "$TMP" ] || { echo "Önce --hazirla çalıştırın." >&2; exit 1; }
    HEDEF="${2:-$HOME/Desktop}"
    mkdir -p "$HEDEF"
    cd "$TMP"
    if command -v zip >/dev/null 2>&1; then
      DOSYA="$HEDEF/studyo-deneyim-paylasim-$(date +%Y%m%d).zip"
      rm -f "$DOSYA"; zip -qr "$DOSYA" .
    else
      DOSYA="$HEDEF/studyo-deneyim-paylasim-$(date +%Y%m%d).tar.gz"
      tar -czf "$DOSYA" .
    fi
    cd "$CLAUDE"; rm -rf "$TMP"
    echo "Paylaşım paketi hazır: $DOSYA"
    ;;
  *)
    echo "Kullanım: önce --hazirla, gözden geçirdikten sonra --paketle [klasör]"
    ;;
esac
