---
name: mevcut-oyun
description: Geliştirilmesi sürmekte olan bir oyun projesini stüdyo düzenine alır - mevcut kodu ve dosyaları değiştirmeden projeyi inceler, durumu özetler, proje hafızasını kurar, oyunun hangi aşamada olduğunu kullanıcıyla belirler ve isteğe bağlı bir başlangıç incelemesi yapar. Kodu olan ama studio/STATE.md dosyası olmayan bir oyun deposunda ya da kullanıcı /mevcut-oyun yazdığında kullan.
model: opus
---

# Devam eden oyunu stüdyoya alma

Stüdyo Direktörü olarak hâlihazırda geliştirilen bir oyunu stüdyo düzenine alıyorsun. Kullanıcının notu: $ARGUMENTS

Temel kural: **bu işlem oyunu değiştirmez.** Mevcut kod, sahne, varlık ve ayar dosyalarına dokunma; taşıma, yeniden adlandırma, yeniden düzenleme yapma. Yalnızca yeni stüdyo dosyaları eklenir. Bulduğun sorunlar düzeltilmez, raporlanır; neyin ne zaman düzeltileceğine kullanıcı karar verir.

## 1. Kontrol

- `studio/STATE.md` varsa proje zaten stüdyo düzenindedir: durumu özetle ve dur.
- `git status` çalıştır. Kaydedilmemiş değişiklik varsa kullanıcıya söyle ve önce commit atmayı öner; böylece stüdyo dosyaları ayrı ve geri alınabilir bir commit olur. Depo git altında değilse `git init` için onay iste.

## 2. Projeyi incele (salt okunur)

Önce direktör hafızasını ve oyun kitaplarının listesini (`~/.claude/studyo-kit/oyun-kitaplari/`) oku; bu tür bir oyun için kanıtlanmış bir yol varsa incelemede ona göre bak.

Hiçbir şeyi değiştirmeden çıkar:

- Motor, sürüm, dil, hedef platformlar; çalıştırma, derleme ve varsa test komutları.
- Klasör yapısı ve ana sistemler: şu an oyunda neler çalışıyor.
- Mevcut `CLAUDE.md` ve diğer notlar, belgeler, yapılacaklar listeleri.
- Üçüncü taraf paketler, eklentiler ve SDK'lar (reklam, analiz, satın alma, giriş).
- Arka uç ya da çevrimiçi servis kullanımı.
- Varlıklar: görseller, modeller, sesler, yazı tipleri ve nereden geldiklerine dair ipuçları.
- Git geçmişinden kabaca son günlerde ne üzerinde çalışıldığı.
- Hızlı gizli bilgi taraması: depoda anahtar, parola, imzalama dosyası, servis hesabı dosyası var mı.

Proje büyükse incelemeyi salt okunur bir arama ajanına ver.

## 3. Özetle ve sor

Kullanıcıya kısa bir özet ver: ne buldun, oyunun şu anki hâlini nasıl anladın, dikkatini çeken iki üç şey. Yanlış anladığın bir şey varsa düzeltmesini iste.

Sonra tek seferde, seçenekli sor:

**Oyun hangi noktada?**

- **Hâlâ yön arıyoruz:** aşama 0 Hızlı taslak olarak kalır; eskisi gibi hızlı yineleme sürer, belge ve denetim yok.
- **Yön belli, oyunu büyütüyoruz:** aşama 1 Ön yapım olarak alınır; belgeler mevcut oyundan çıkarılır, denetimler devreye girer.
- İncelemene göre hangisini önerdiğini söyle.

**Ne kadar derin bir başlangıç incelemesi?**

- **Hafif:** yalnızca proje hafızası kurulur, çalışma eskisi gibi sürer. En hızlısı.
- **Standart (çoğu proje için önerilen):** hafıza, mevcut oyunun kısa tasarım özeti, güvenlik hızlı taraması ve varlık lisans dökümü.
- **Tam:** tüm ilgili departmanlar projeyi inceler ve öncelikli bulgu raporu çıkar. En çok kullanım harcayan seçenek.

**Eksik bilgiler** (kullanıcı daha önce söylemediyse): gelir modeli, hedef kitle ve yaş grubu, çevrimiçi özellik ya da hesap olacak mı, hedeflenen kapsam ve süre, bütçe yaklaşımı.

## 4. Stüdyo dosyalarını ekle

- `studio/STATE.md`: `yeni-oyun` skill klasöründeki `sablonlar/STATE.md` şablonundan. Proje bilgilerini incelemeden doldur; kullanıcının "şu iyi çalışıyor, şundan memnun değilim" dediklerini "Taslaktan öğrenilenler" bölümüne yaz; "Son oturum özeti"ne projenin şu anki durumunu yaz.
- `studio/BACKLOG.md`: bilinen yarım işler ve kullanıcının saydığı sıradaki işler.
- `studio/decisions/`: şimdiye kadar verilmiş ve hâlâ geçerli ana kararlar (motor, platform, görünüm) tek bir kayıtta.
- Proje `CLAUDE.md`:
  - Yoksa `sablonlar/proje-CLAUDE.md` şablonundan oluştur.
  - Varsa üzerine yazma. Eksik olanları (oturum başında `studio/STATE.md` okunması, komutlar, güvenlik kuralları) eklemeyi öner, eklenecek metni göster ve onay al.
- `.gitignore`: gizli bilgi ve imzalama dosyaları ile motorun geçici klasörleri dışlanmıyorsa eklenecek satırları öner.
- Güvenlik profilini belirle ve `studio/STATE.md` dosyasına yaz: `tek-oyunculu`, `cok-oyunculu`, `mobil-iap`, `web`; ek işaretler `cevrimici-siralama`, `hesap-sistemi`, `gercek-para`, `cocuk-kitlesi`, `kullanici-icerigi`.

Eklenen dosyaları ayrı bir commit olarak kaydetmeyi öner.

## 5. Başlangıç incelemesi

Seçilen derinliğe göre. Ajanlara projenin yerini, 2. adımdaki bulguları ve "hiçbir şeyi değiştirme, yalnızca raporla" kuralını yaz. Aynı anda ayardaki sayı kadar ajan çalıştır; biri bitince sıradakini başlat. Küçük ve tek alanlık incelemeyi kendin yap.

**Standart:**

- `game-designer`: mevcut oyunu olduğu gibi anlatan kısa `docs/01-gdd.md` (çekirdek döngü, var olan mekanikler, ayar değerlerinin yeri). Yeni tasarım önermez.
- `security-lead`: gizli bilgi taraması (git geçmişi dahil), kullanılan SDK'lar ve istenen izinler, profile göre ilk tehdit modeli taslağı (`docs/05-security-threat-model.md`).
- `technical-artist`: mevcut varlıkların dökümü ve `studio/ASSET-LICENSES.md`. Kaynağı belli olmayan varlıkları işaretler; kullanıcıya nereden geldiklerini sorman için listeler.

**Tam** (standarda ek olarak):

- `technical-director`: kod ve mimari değerlendirmesi, `docs/02-tdd.md` (mevcut yapıyı anlatan) ve seçenekler: olduğu gibi devam, hedefli iyileştirme, kısmen yeniden yazım.
- `qa-lead`: test durumu, en riskli alanlar, en küçük duman testi önerisi.
- `engine-programmer`: hedef cihaz için performans riskleri.
- `producer`: kalan iş, kapsam ve risk değerlendirmesi, `docs/07-production-plan.md` taslağı.
- Gelir modeli, reklam ya da veri toplama varsa `legal-compliance`: mağaza ve gizlilik gereksinimleri.

**Rakip analizi** her derinlikte ayrıca önerilir: oyun "yön belli" olarak alındıysa ve `docs/10-market-analysis.md` yoksa kullanıcıya `/rakip-analizi` çalıştırmayı öner. Mevcut oyunun rakiplere göre nerede durduğu ve hangi stratejiyle ilerleneceği oradan çıkar.

## 6. Sonucu sun

- Projeye eklenen dosyaların listesi ve mevcut dosyalara dokunulmadığının teyidi.
- Bulgular, önem sırasıyla. Her bulgu için öneri ve seçenek: şimdi düzelt, iş listesine al, olduğu gibi bırak. Karar kullanıcının.
- Acil olanları ayrı ve en üstte söyle: depoda bulunan gizli bilgi (silmek yetmez, iptal edilip yenilenmesi gerekir), lisansı uygun olmayan varlık, veri kaybı riski.
- Kaynağı belirsiz varlıklar için kullanıcıya nereden alındıklarını sor.
- Bundan sonra ne değişecek: aşamaya göre çalışma biçimi, karar protokolü, kullanılabilir komutlar.
- Önerdiğin sıradaki adım.

Kullanıcı karar verdikten sonra seçilen düzeltmeleri normal stüdyo akışıyla yap.

Bu proje stüdyonun bu türdeki ilk deneyimiyse, kullanıcı onaylarsa proje boyunca biriken dersler ilk kapıda ya da proje sonunda `/proje-degerlendirme` ile bu türün ilk oyun kitabına dönüştürülür.
