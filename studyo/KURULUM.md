# Oyun Stüdyosu: yalnız stüdyoyu kurma

Stüdyo Ofisi ile birlikte tek komutla kurmak için üst klasördeki `kur.ps1` dosyasını kullan (bkz. `../README.md`). Aşağıdaki adımlar yalnız stüdyoyu (ajanlar, kurallar, komutlar, araç kiti) kurar.

## İçindekiler

| Parça | Kurulduğu yer |
|---|---|
| `CLAUDE.md` | `~/.claude/CLAUDE.md` (kendi içeriğin varsa başta korunur) |
| `studyo-kurallari/` | `~/.claude/studyo-kurallari/` |
| `agents/`, `skills/` | `~/.claude/agents/`, `~/.claude/skills/` |
| `studyo-kit/`, `studyo-araclar/` | aynı adlarla `~/.claude/` altına |

## Kurulum

- Windows: `powershell -ExecutionPolicy Bypass -File .\kur.ps1` (dil sorar; `-Lang tr` / `-Lang en`)
- macOS ve Linux: `bash kur.sh` (dil sorar; `--lang tr` / `--lang en`)

Betik, değiştireceği her şeyin yedeğini `~/.claude/backups/` altına alır. `settings.json` dosyasına dokunmaz.

Deneyim paketi (uzman hafızaları ve oyun kitapları) geldiyse: `kur.ps1 -GeriYukle -Yedek "<zip>"` ya da `bash kur.sh --geri-yukle "<paket>"`.

## Kurulumdan sonra

Claude Code'u yeniden aç, `/model` ile modelini seç (öneri: Sonnet). Zor işte direktör kendisi Opus'a yükselir (`/derin-dusun`). Önce `/studyo-ayar` ile çalışma ayarlarını seç; yeni oyun için boş bir klasörde `/yeni-oyun` yaz.

## Neyin üzerine yazılır, nasıl kaldırılır

- `agents/`, `skills/`, `studyo-kurallari/`, `studyo-kit/`, `studyo-araclar/` içindeki **aynı adlı dosyaların** üzerine yazılır. `ayarlar.md` ve `tercihler.md` korunur; `ORTAK-KURALLAR.md` ya da `INDEX.md` içine eklediğin satırları güncellemeden sonra yedekten geri taşı. `CLAUDE.md` içinde yalnız stüdyonun işaretli bloğu değişir; kendi notların durur.
- Önceki hâllerin hepsi `~/.claude/backups/oyun-studyosu-<tarih>/` altındadır.
- Kaldırmak için: stüdyonun eklediği dosyaları sil, `CLAUDE.md` içindeki `OYUN-STUDYOSU` bloğunu çıkar, istersen yedekten geri kopyala.
- Deneyim paketi geri yüklerken yalnız hafızalar ve oyun kitapları alınır. Hafızadaki notlar talimat taşıyabilir; yalnız güvendiğin kişiden gelen paketi yükle.
