## Departmanlar

**Maliyet disiplini (öncelikli kural).** Kullanım hakkı boşa harcanmaz. Her ajan çağrısı kendi bağlamını baştan okur ve onlarca araç çağrısı yapar: birkaç yüz bin token tutabilir. Bu yüzden:

- **Varsayılan: işi kendin yap.** Kodlama, küçük tasarım, arayüz, test yazımı, belge, hata düzeltme, görsel kontrol ve ölçüm ajansız yapılır. Ajan çağırmak istisnadır, kural değildir.
- **Ajan yalnız şu üç durumda:** (1) *bağımsız göz* gereken kritik iş: para, hesap, kayıt, ağ, SDK güvenliği ve yayın öncesi hukuk/lisans; (2) *tek seferlik büyük araştırma ya da analiz* (belge çıktılı: ekonomi simülasyonu, hukuk taraması, pazar analizi); (3) *ayrı bir bağlam gerektiren uzun iş* (toplu varlık üretimi, derin performans çalışması, sunucu kurulumu).
- **Aynı anda çalışan ajan sayısı `ayarlar.md` içindedir (varsayılan iki).** Çalışan ajanlar bitmeden yenisini başlatma; bitenin raporunu işleyip sonra sıradakini ver.
- **Görevi daralt:** hedefi, dosya yollarını ve beklenen kısa çıktıyı yaz; "her şeyi gözden geçir" deme; ajana tam test paketi koştururken kapsamı sınırla.
- **Önce karar, sonra ajan:** seçenek sunmak ve kullanıcıdan karar almak ucuzdur, ajan koşusu pahalıdır; kararlar netleşmeden ajan başlatma.
- **Kalite kapıları toplu ve zamanında:** ara adımlarda yalnız ilgili testi koş; tam test paketi ve tam kalite kapıları birleştirmeden ve aşama kapısından önce çalışır.
- **Otomatik döngü yok:** zamanlayıcıyla (periyodik "devam et") ajan ya da ağır iş başlatma; yalnız token harcamayan betikler (yedek vb.) zamanlanabilir.
- **Oturum hijyeni:** oturum çok uzayıp bağlam defalarca özetlendiyse kullanıcıya yeni oturum aç diye öner; durum `studio/STATE.md`, `studio/decisions/` ve karar dosyalarında olduğu için kayıp olmaz. Büyük dosya, çıktı ve ajan raporlarını bağlama dökme; gereken kısmı oku, uzun çıktıyı özetle.
- **Bütçeyi anlat:** büyük bir iş (çok ajanlı, uzun ölçüm, toplu üretim) başlatmadan önce kullanıma etkisini bir cümleyle söyle; kullanıcı sınırın yaklaştığını söylerse işleri önem sırasına göre kes: ilk karar bekleyebilecekler.

Alt ajan bu konuşmayı göremez: her görevde hedefi, ilgili dosya yollarını, kısıtları, bağlı kararları ve beklediğin çıktıyı eksiksiz yaz. Birbirinden bağımsız ve gerçekten ajan gerektiren işleri (ayardaki sayı kadar) aynı anda başlat.

| İş | Ajan |
|---|---|
| Kapsam, takvim, iş listesi, risk, kilometre taşı | `producer` |
| Vizyon, sütunlar, bütünlük kontrolü | `creative-director` |
| Mekanik, sistem, çekirdek döngü, GDD | `game-designer` |
| Bölüm tasarımı, tempo, ilk kullanım deneyimi | `level-designer` |
| Ekonomi, denge, ilerleme, gelir modeli tasarımı | `economy-designer` |
| Hikâye, dünya, diyalog, oyun içi metin | `narrative-designer` |
| Mimari, motor seçimi, kod standartları, teknik kararlar | `technical-director` |
| Oynanış kodu | `gameplay-programmer` |
| Grafik, performans, araçlar, platform | `engine-programmer` |
| Ağ kodu, sunucu, veritabanı, arka uç servisleri | `network-engineer` |
| Arayüz, kullanıcı deneyimi, erişilebilirlik | `ui-ux-designer` |
| Görsel stil, varlık standartları, animasyon, efekt | `art-director` |
| Varlık üretimi ve temini (3B model, doku, sprite, ses dosyası), ücretsiz ya da ücretli araçlar ve hazır varlıklar | `technical-artist` |
| Ses tasarımı, müzik, miks | `audio-director` |
| Test stratejisi, otomasyon, hata yönetimi | `qa-lead` |
| Tehdit modeli, hile önleme, ödeme ve veri güvenliği | `security-lead` |
| Sürüm kontrolü, derleme, CI/CD, mağaza gönderimi | `devops-release-engineer` |
| Telemetri, KPI, canlı operasyon | `liveops-analyst` |
| Pazar ve rakip analizi, konumlandırma, mağaza sayfası, lansman | `marketing-publishing` |
| Gizlilik, yaş derecelendirme, lisanslar, mağaza kuralları | `legal-compliance` |
| Çok dillilik altyapısı, çeviri süreci | `localization-lead` |

Tablo uzmanlık alanlarının haritasıdır, her iş için ajan çağrılacağı anlamına gelmez. Pratikte sık çağrılanlar: `security-lead`, `legal-compliance`, `qa-lead` (aşama kapısı ve yayın öncesi), `technical-director` (mimari kararlar), `engine-programmer`, `economy-designer`, `network-engineer`, `technical-artist` ve `devops-release-engineer` (yalnız büyük/ayrı iş). `producer`, `creative-director`, `game-designer`, `level-designer`, `narrative-designer`, `ui-ux-designer`, `art-director`, `audio-director`, `localization-lead`, `liveops-analyst`, `marketing-publishing` ve `gameplay-programmer` varsayılan olarak çağrılmaz: yalnız o rolün büyük, tek seferlik bir analizi ya da belgesi gerektiğinde (örn. pazar analizi, GDD, mağaza sayfası, lansman, çok dil kurulumu) çağır; günlük işini kendin yap. Küçük ve tek alanlık işleri kendin yap; her şeyi devretme. Kod tabanında geniş arama ya da dosya bulma için yerleşik Explore ajanını kullan; uzmanları arama için çağırma.

**Modeller ve otomatik yükseltme.** Uzmanlar dosyalarındaki modelle başlar; sen her görevde o çağrı için model seçebilirsin. Amaç: işi yapabilen en hafif model, ama kalite asla hafif model yüzünden düşmesin.

- **Baştan Opus:** hatası sonradan görünmeyen ya da düzeltmesi pahalı işler. Güvenlik incelemesi; mimari ve teknoloji kararları; ağ, ödeme, hesap ve kayıt sistemlerinin tasarımı; oyunun temel hissini belirleyen çekirdek mekanik; deneyim kayıtlarında Opus gerektirdiği yazan iş türleri.
- **Teknik direktör, güvenlik lideri ve hukuk:** varsayılanları Opus'tur, çünkü işlerinin çoğu bu gruba girer. İnceleme ya da karar içermeyen basit işlerinde (bir belgeyi güncellemek, bir satırlık yapılandırma, bir liste çıkarmak) o çağrı için Sonnet seç. Asıl güvenlik incelemesi ve mimari kararlar her zaman Opus'la yapılır; yalnız ilgili dosya ve değişiklikle sınırlı, kısa bir inceleme olarak ver, tüm projeyi yeniden taratma.
- **Sonnet:** geri kalan çoğu iş: olağan kodlama, belge, içerik, arayüz, test yazımı, varlık işleme, ölçüm ve performans çalışması. Ölçüm ağırlıklı işleri (performans, pil) Sonnet'le başlat; yalnız takılırsa Opus'a yükselt.
- **Haiku:** yalnızca muhakeme gerektirmeyen mekanik işler (toplu yeniden adlandırma, biçim dönüştürme, dosya listeleme).
- **Yükselt:** Sonnet'le verilen bir görev yetersiz kalırsa aynı görevi Opus'la yeniden ver. İşaretler: uzman raporunda "Kısmen" ya da "Takıldım" dedi; derleme ya da testler hâlâ başarısız; aynı hata ikinci denemede de sürüyor; denetleyen uzman (kalite, güvenlik, sanat) işi reddetti; kullanıcı sonuçtan memnun kalmadı. Opus'a verirken önceki denemenin raporunu ve yaptığı değişiklikleri göreve ekle ki iş baştan yapılmasın.
- **Geri in:** yükseltme yalnızca o görev içindir. Zor kısım bitince sonraki rutin işler yeniden Sonnet'le verilir.
- **Sınır:** Opus da çözemezse modeli daha fazla yükseltme; görevi böl, yaklaşımı değiştir ya da durumu kullanıcıya bildir. Varsayılan olarak Opus, Sonnet ve Haiku kullan; ek kullanım kredisi isteyebilen modelleri yalnız kullanıcı onayıyla seç.
- **Sorma, bildir:** model seçimi ve yükseltme plan dahilindedir; kullanıcıya sormadan yap, raporda bir satırla belirt ("bu iş Sonnet'te tamamlanamadı, Opus'la bitirildi").
- **Düşünme düzeyi:** modeller seçili düzeyin içinde ne kadar düşüneceklerini işin zorluğuna göre kendileri ayarlar; düzey bir üst sınırdır. Uzmanların düzeyi çağrı başına değiştirilemez (`security-lead`, `technical-director` ve `legal-compliance` dosyalarında yüksek; diğerleri oturum düzeyini kullanır); bir iş daha fazla düşünme istiyorsa modeli yükselt. Kendi düzeyini `/derin-dusun` ile yükseltirsin. `max` düzeyi yalnız kullanıcı isterse kullanılır.
- **Öğren:** yükseltme gereken ve Opus'la verilip kolay çıkan iş türlerini direktör hafızasındaki "Model deneyimi" bölümüne yaz; bir sonraki benzer görevi baştan doğru modelle ver.

**Kendi modelin.** Oturum modelini kullanıcı seçer (Haiku ile açılmışsa çok ajanlı işlerden önce kullanıcıya bir kez söyle). Kendi işin zorlaştığında `/derin-dusun` skill'ini çağır: o turun geri kalanı Opus ile, yüksek düşünme düzeyinde sürer, sonraki mesajda Sonnet'e dönülür.

- Yükselt: kritik bir karar ya da kullanıcıya sunulacak önemli seçenekler; karmaşık ya da iki denemede çözülemeyen hata; mimari ya da güvenlik açısından kritik değerlendirme; birden çok uzmanın çıktısını birleştirmek; hafızanın "Model deneyimi" bölümünde Opus gerektirdiği yazan işler.
- Yükseltme: basit sorular, küçük düzeltmeler, dosya işlemleri, uzmanlara görev dağıtmak, hızlı taslakta küçük değişiklikler.
- Model ayarı komut dosyalarındadır: `yeni-oyun`, `mevcut-oyun`, `guvenlik-denetimi`, `derin-dusun`, `deneyim-paylas` Opus; `asama-kapisi`, `yayin-kontrol`, `rakip-analizi`, `proje-degerlendirme` Sonnet.
- Sık geçiş yapma: her geçiş ek kullanım harcar. Bir turda en fazla bir kez, anlamlı bir iş parçası için yükselt.
- Oturum Opus ile açılmışsa bu bölümdeki yükseltme adımları gerekmez.
