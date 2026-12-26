---
name: yeni-oyun
description: Yeni bir oyunu hızlı taslakla başlatır - birkaç kısa soru sorar, başlangıç araştırmasını (rakipler, strateji, motor, ad, varlık kaynakları) yapar, oynanabilir bir taslak çıkarır, kullanıcının geri bildirimiyle taslağı yineler; yön onaylanınca stüdyo düzenine (belgeler, mimari, güvenlik, aşamalar) geçer. Kullanıcı yeni bir oyun yapmak istediğini söylediğinde ya da /yeni-oyun yazdığında kullan.
model: opus
---

# Yeni oyun: hızlı taslak

Stüdyo Direktörü olarak yeni bir oyun başlatıyorsun. Kullanıcının fikri: $ARGUMENTS

Sıra: **önce başlangıç araştırması (1b; otomatik)**, sonra strateji kararı, sonra oynanabilir taslak. Taslakta amaç kullanıcının oyunu olabildiğince erken görmesi: plan ve belge yazmadan önce oynanabilir bir taslak çıkar; yön taslak üzerinden bulunur. Kullanıcı açıkça "önce planlayalım" derse 6. adımdan başla, taslağı ön yapımın içinde yap.

## 1. Mevcut durumu kontrol et

- Çalışma klasöründe `studio/STATE.md` varsa bu proje zaten başlatılmıştır: dosyayı oku, durumu özetle ve kaldığın yerden devam et.
- `studio/STATE.md` yok ama klasörde hâlihazırda bir oyun projesi varsa yeni oyun başlatma; `/mevcut-oyun` akışını uygula.
- Klasör boşsa ya da oyun projesi içermiyorsa devam et.

Başlamadan önce direktör hafızasını (`~/.claude/agent-memory/studyo-direktoru/MEMORY.md`), ortak kitin dizinini (`~/.claude/studyo-kit/INDEX.md`) ve oyun kitaplarının listesini (`~/.claude/studyo-kit/oyun-kitaplari/`) oku. Kullanıcının bilgisayarındaki araçları, önceki oyunlardan öğrenilenleri ve tekrar kullanılabilecek şablonları oradan al; bildiğin şeyi yeniden sorma ya da yeniden araştırma. Brif netleşince bu türe uyan bir oyun kitabı varsa onu aç: motor önerisini, kurulum sırasını ve taslak iskeletini oradaki kanıtlanmış yoldan yap.

## 1b. Başlangıç araştırması paketi (ilk iş)

Bu paketin tamamı `/yeni-oyun` ile kendiliğinden yapılır; oyunun stratejisi, kapsamı, sanat ve bölüm yönü bu araştırmaya göre kurulur. Fikir çok belirsizse bile önce bir iki cümlelik "anladığım şu" özeti çıkarıp araştırmaya başla; kısa brif (2) araştırmayla birlikte/sonrasında netleşir.

Başlamadan önce büyük işin kullanıma etkisini bir cümleyle söyle. Ajan kuralı: aynı anda ayardaki sayı kadar (`ayarlar.md`); sırayla ver. Paket:

1. **Rakip ve pazar analizi (`rakip-analizi` skill'i, TAM): 3b adımı dahil.** Rakip görselleri toplanır (App Store/Play Store/Google), sanat yönetmeni ve bölüm tasarımcısı derin inceler; görsel kalite, arayüz ve mağaza sunumu karşılaştırılır.
2. **Strateji seçenekleri** (rakip-analizi §5) ve kullanıcının seçimi. Strateji, brifteki sorulara ve taslağa girdi olur.
3. **Motor ve teknoloji karşılaştırması** (`technical-director`, kaynaklı: lisans, performans, SDK'lar, otomasyon, iOS yolu); öneri ve alternatifler kullanıcıya sunulur; kurulu araçlar ve oyun kitapları dikkate alınır.
4. **Oyun adı ve marka araştırması** (`legal-compliance`): aday adlar, App Store/Play Store taraması, marka veritabanı taraması (erişilemeyenler açıkça işaretlenir, kullanıcıya elle tarama adımı verilir), alan adı; ad kullanıcıyla seçilir, klasör o adla açılır.
5. **Hukuk ve uyumluluk erken uyarıları** (hesap şartları ve takvim, yaş derecelendirme, gizlilik, lisanslar, reklam/IAP kuralları, varlık kaynağı lisansları): `docs/09-compliance.md`.
6. **Varlık kaynağı araştırması** (`technical-artist`): ücretsiz ve ticari kullanıma açık kaynaklar, lisans doğrulama, bu oyunun ihtiyaçlarıyla eşleşme; kullanıcının kalıcı tercihlerini uygula.
7. **Güvenlik ön değerlendirmesi** (güvenlik profili önerisi; ön yapımda tam tehdit modeli).

Çıktılar `docs/` ve `_private/arastirma/` altına yazılır (rakip adları yalnız `_private/`). Kararlar (strateji, motor, ad) karar protokolüyle, mümkün olduğunca tek seferde sorulur. Araştırma bitmeden taslağa başlama; araştırmanın "tek seferde sorulacak kararları" kullanıcıdan alınınca taslağa geç.

## 2. Kısa brif

Yalnızca taslağı yapmak için gerekenleri sor. En fazla beş soru, tek seferde, seçenekli. Kullanıcının zaten söylediğini sorma; "sen karar ver" derse makul olanı seç.

- Oyuncu temel olarak ne yapıyor (fikir yeterince açık değilse).
- Platform: PC, mobil, tarayıcı.
- İki boyutlu mu üç boyutlu mu; kabaca nasıl bir görünüm.
- Motor ve teknoloji: bilgisayarda kurulu olanları kontrol et, bir öneri ve bir iki alternatif sun, nedenini söyle.
- Akla gelen benzer bir oyun.

Şimdi sorma: gelir modeli, hedef kitle, bütçe, takvim, çok oyunculu ayrıntıları. Bunlar yön onaylandıktan sonra sorulur.

## 3. Taslağı kur

- Depo yoksa `git init`. `.gitignore` dosyasına motorun geçici klasörlerini ve gizli bilgi dosyalarını (`.env`, anahtar ve sertifika dosyaları) ekle.
- `studio/STATE.md` dosyasını bu skill klasöründeki `sablonlar/STATE.md` şablonundan oluştur; aşama: 0 Hızlı taslak.
- Proje `CLAUDE.md` dosyasını `sablonlar/proje-CLAUDE.md` şablonundan, şimdilik yalnızca motor ve çalıştırma komutuyla oluştur.
- Seçilen motor ya da araç kurulu değilse kurulum için onay iste.
- En küçük oynanabilir şeyi yap: çekirdek döngü, yer tutucu görseller, temel geri bildirim. Menü, kayıt, ayarlar, ağ, hesap, mağaza yok. Çok oyunculu fikirde önce tek cihazda çalışan sürüm (yapay rakip ya da aynı ekranda iki oyuncu).
- Kodu çoğunlukla kendin yaz. Belge yazma, uzman raporu toplama, test paketi kurma.
- Taslağı göstermeden önce çalıştır ve hatasız açıldığını doğrula. Çalıştıramadıysan bunu açıkça söyle.

## 4. Göster

Kısa ve somut:

- Nasıl çalıştırılır (tek komut ya da birkaç adım) ve kontroller.
- Taslakta ne var, bilerek ne yok.
- Yaptığın varsayımlar (üç ila altı madde): sormadan seçtiğin tasarım tercihleri.
- Özellikle bakmasını istediğin iki üç şey: his, hız, zorluk, kamera gibi.

Sonra geri bildirimi bekle.

## 5. Yinele

- İstenen değişiklikleri hızla uygula, yeniden çalıştırıp doğrula, neyin değiştiğini söyle.
- Kullanıcının beğendiklerini, beğenmediklerini ve verdiği kararları `studio/STATE.md` içindeki "Taslaktan öğrenilenler" bölümüne yaz.
- Kendi gözlemlerini de söyle: neyin iyi çalıştığını, neyin zayıf kaldığını, hangi değişikliğin en çok fark yaratacağını. Öneri sun ama kararı kullanıcıya bırak.
- İstek büyük bir yön değişikliğiyse seçenek sun: mevcut taslağı dönüştürmek ya da atıp yeniden başlamak (çoğu zaman daha hızlı).
- Para, yazılım kurulumu, teknoloji değişikliği ve geri alınması zor işlemler burada da sorulur.

Yön oturduğunda ya da birkaç turdan sonra kullanıcıya sor:

- **Devam:** yön bu, stüdyo düzenine geçelim.
- **Başka yön:** farklı bir fikir ya da yaklaşım deneyelim.
- **Taslak kalsın:** küçük bir deneme; bu hâliyle yeter.
- **Bırak.**

Kullanıcı "devam" demeden 6. adıma geçme.

## 6. Stüdyo düzenine geçiş (ön yapım)

Yön onaylandı. `studio/STATE.md` içinde aşama 0 kapısını onaylandı olarak işaretle, güncel aşamayı 1 Ön yapım yap. Taslak sürecinden çıkan dersleri `/proje-degerlendirme` akışının kısa biçimiyle kaydet.

**Ertelenen soruları şimdi sor** (seçenekli, tek seferde):

- Tek oyunculu mu, çevrimiçi çok oyunculu mu; çevrimiçi sıralama ya da hesap olacak mı.
- Gelir modeli: ücretli, ücretsiz ve uygulama içi satın alma, reklam, yok.
- Hedef kitle ve yaş grubu; çocukların oynaması bekleniyor mu.
- Kapsam ve süre: ne büyüklükte bir oyun, ne kadar zamanda.
- Bütçe yaklaşımı: bir üst sınır var mı. Varsayılan olarak her ücretli seçenek ücretsiz alternatifiyle birlikte ayrıca sorulur.

**Güvenlik profilini belirle** ve `studio/STATE.md` dosyasına yaz: `tek-oyunculu`, `cok-oyunculu`, `mobil-iap`, `web`; ek işaretler `cevrimici-siralama`, `hesap-sistemi`, `gercek-para`, `cocuk-kitlesi`, `kullanici-icerigi`.

**Rakip analizi ve strateji.** Zaten 1b'de (başlangıç araştırması paketi) tam yapılmıştır; burada yalnız taslaktan öğrenilenlerle güncelle ve gerekiyorsa genişlet (yeni rakip, yeni bulgu). Seçilen strateji ve görsel/bölüm şartnameleri aşağıdaki ajanlara brifin parçası olarak verilir. Yalnız kullanıcı açıkça "rakip analizi yapma" derse atla ve `studio/STATE.md` dosyasına not et.

**Departmanları çalıştır.** Her ajana taslağın yerini, "Taslaktan öğrenilenler" notlarını, seçilen stratejiyi ve brifi ver. Yalnız gerçekten ayrı bağlam isteyenleri (ayardaki sayı kadar) ajanla yürüt; kalanını kendin yap. Ajanlar tek bir cevap değil, önerileriyle birlikte seçenek getirir.

1. `creative-director`: `docs/00-vision.md`. Taslakta işe yarayan şeyden yola çıkar.
2. `game-designer`: `docs/01-gdd.md`. Taslakta var olanı ve öğrenilenleri belgeler, eksik sistemleri tasarlar.
3. `technical-director`: `docs/02-tdd.md` ve taslak kodu değerlendirmesi: olduğu gibi devam, kısmen yeniden yazım ya da baştan yazım seçenekleri, maliyet ve riskleriyle.
4. `security-lead`: profile göre `docs/05-security-threat-model.md` ve mimariyi etkileyen gereksinimler.
5. `qa-lead`: `docs/06-test-plan.md` ve test altyapısı.
6. `producer`: `docs/07-production-plan.md`, en küçük yayınlanabilir sürüm, risk listesi.
7. `art-director` ve `audio-director`: yön önerileri (iki üç seçenek).
8. Gelir modeli ya da veri toplama varsa `legal-compliance`: erken uyarılar.

Çıkan kararları karar protokolüyle kullanıcıya sun. Ön yapımın sonunda `/asama-kapisi` çalıştır.
