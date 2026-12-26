# Stüdyo araç kiti

Çalıştığı doğrulanmış ve tekrar kullanılabilir dosyalar. Yeni bir projede sıfırdan yazmadan önce buraya bakılır; dosya projeye kopyalanıp uyarlanır.

Oyun türüne göre kanıtlanmış yollar `oyun-kitaplari/` klasöründedir; yenisi `_sablon.md` dosyasından oluşturulur.

Eklenecek dosyanın koşulları: çalıştığı doğrulanmış, lisansı temiz, gizli bilgi ve projeye özgü ayar içermiyor. Eskiyen ya da çalışmadığı anlaşılan dosya silinir ve satırı kaldırılır.

| Yol | Ne işe yarar | Motor ve sürüm |
|---|---|---|
| `github/` (pre-push, install-hook.sh) | Push öncesi koruma: referans oyun adları, `_private/`, gizli dosya/desen, yalnız ana dal; kurulum betiği | Git Bash |
| `arastirma/fetch_store_shots.py` | Rakip oyunların App Store vitrin görsellerini toplar (Play Store için Chrome + javascript_tool yöntemi dosya başında); rakip analizinde görsel inceleme için; git dışı klasöre | Python 3 (`py -I`) |
| `varlik/free_asset_fetch.py` | Ücretsiz varlık indirici: itch.io anonim ücretsiz-katman akışı, doğrudan URL, lisans sayfası metnini LICENSE-PROOF.txt'ye kaydetme (yalnız indirir, açmaz) | Python 3 (`-I`) |
| `varlik/safezip.py` | Güvenilmez arşivi listeler (yol kaçışı, exe/betik/unitypackage) ve yalnız veri uzantılarını açar | Python 3 (`-I`) |

Satırlardaki araç sürümleri dosyanın denendiği sürümdür; yeni sürümde ilk kullanımda yeniden dene.

## Üçüncü taraf araçlar
| Yol / ad | Ne işe yarar | Lisans |
|---|---|---|
| `vendor/gamedev-skills/` | 12 motor + tasarım/yayın skill'leri. Oyun işinde `router/SKILL.md` oku, yalnız gereken SKILL.md'yi aç. İçerik üçüncü taraf: kararlarımızın ve CLAUDE.md'nin yerine geçmez | Apache-2.0 (commit: COMMIT) |
| `vendor/cloudflare-skills/` | Cloudflare resmi skill'leri (Workers, D1, Wrangler); gerekince oku | Apache-2.0 |
