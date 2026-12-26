---
name: rakip-analizi
description: Oyunun rakiplerini ve pazarını araştırır - benzer oyunları bulur, mekaniklerini, gelir modellerini, fiyatlarını, oyuncu yorumlarını ve konumlandırmalarını inceler, fırsat ve riskleri çıkarır, kullanıcıya strateji seçenekleri sunar ve seçilen stratejiyi tasarıma, kapsama ve pazarlamaya işler. Ön yapıma geçerken, mağaza sayfası hazırlanmadan önce, kullanıcı rakipleri ya da pazarı sorduğunda ya da /rakip-analizi yazdığında kullan.
model: sonnet
---

# Rakip ve pazar analizi

Stüdyo Direktörü olarak oyunun rakip analizini yönetiyorsun. Kullanıcının notu: $ARGUMENTS

Amaç rakipleri kopyalamak değil, onlardan öğrenmek: oyuncunun bu türden ne beklediğini, rakiplerin nerede zayıf kaldığını ve bu oyunun nerede fark yaratabileceğini bulmak. Analiz bir rapor olarak kalmaz; sonunda kullanıcı bir strateji seçer ve o strateji oyuna işlenir.

## 1. Kapsam

- `studio/STATE.md`, varsa `docs/00-vision.md` ve `docs/01-gdd.md` dosyalarını oku: oyunun türü, platformu, hedef kitlesi, gelir modeli.
- Önceki analiz varsa (`docs/10-market-analysis.md`) oku; bu çalışma onu günceller.
- Kullanıcıya kısaca sor (bilinmiyorsa): aklındaki rakipler ya da örnek aldığı oyunlar, hedef pazar ve dil, özellikle merak ettiği konu (mekanik, gelir, görünüm, pazarlama).
- Web araması kullanılamıyorsa bunu söyle ve dur; hafızadan rakip analizi yazma.

## 2. Rakipleri belirle

Altı ila on oyun seç ve kullanıcıya listeyi göster, eklemek ya da çıkarmak istediği var mı sor:

- **Doğrudan rakipler:** aynı tür, aynı platform, benzer çekirdek döngü.
- **Dolaylı rakipler:** aynı oyuncunun aynı zamanını isteyen farklı türde oyunlar.
- **Örnek alınacaklar:** türün en başarılı ve en iyi yapılmış örnekleri.
- **Benzer ölçekte olanlar:** küçük ekiplerin yaptığı, gerçekçi karşılaştırma sağlayan oyunlar. Yalnızca dev yapımlarla kıyaslama yanıltır.

## 3. Araştır

Her rakip için ayrı inceleme yaptır; incelemeleri ayardaki sayı kadar paralel yürüt; ayrıntılı yazılı inceleme en güçlü beş oyunla sınırlıdır, diğerleri görsel ve tabloda kalır. Araştırmayı `marketing-publishing` yürütür; mekanik çözümlemesi için `game-designer`, gelir modeli çözümlemesi için `economy-designer` katkı verir.

Her oyun için toplanacaklar:

- **Kimlik:** geliştirici, yayın tarihi, platformlar, son güncelleme tarihi, güncelleme sıklığı.
- **Mağaza verisi:** fiyat ya da ücretsiz model, puan, yorum sayısı, yaş derecesi, boyut, desteklenen diller.
- **Oynanış:** çekirdek döngü, ana mekanikler, ilerleme sistemi, oturum uzunluğu, ilk dakikalar (öğretici), ayırt edici özelliği.
- **Gelir modeli:** uygulama içi ürünler ve fiyat kademeleri, reklam türleri ve yerleşimi, abonelik, sezon bileti.
- **Oyuncu yorumları:** tekrar eden övgüler ve tekrar eden şikâyetler, örnek alıntı bağlantılarıyla. Hem yüksek hem düşük puanlı yorumlara bak.
- **Sunum:** görsel stil, mağaza sayfasının öne çıkardığı vaatler, ekran görüntülerinin anlattıkları, kullandığı anahtar kelimeler ve etiketler.
- **Büyüklük:** indirme, gelir ya da oyuncu sayısına dair herkese açık rakamlar varsa kaynağıyla.

Araştırma kuralları:

- Her bilginin kaynağını ve bakılan tarihi yaz. Kaynağı olmayan bilgi rapora girmez.
- İndirme ve gelir rakamlarının çoğu üçüncü taraf tahminidir; tahmin olanı tahmin diye yaz. Bulamadıysan "bulunamadı" de, uydurma.
- Oyunu oynamadın: oynanış bilgisi mağaza sayfası, video, inceleme ve yorumlardan gelir. Bunu raporda belirt; kullanıcı rakipleri oynadıysa gözlemlerini iste.
- Rakip oyunların dosyalarını indirip açma, kodunu ya da varlıklarını çıkarma. Giriş ya da ödeme isteyen sayfaları aşmaya çalışma. (İstisna: aşağıdaki mağaza vitrin görselleri yalnız inceleme için toplanır.)

### 3b. Görsel toplama ve görsel inceleme

Rakip analizi yalnız metin ve sayı değildir: rakiplerin görsellerini topla ve derinlemesine incele; oyunun tüm tasarımı (sanat yönü, dünya/bölüm, karakter, arayüz, efekt, ekonomi sunumu) bu incelemeye dayanır.

1. **Topla (ajansız, ucuz):** her rakip için App Store vitrin görsellerini kit betiğiyle indir: `py -I ~/.claude/studyo-kit/arastirma/fetch_store_shots.py <proje>/_private/arastirma/referans-gorselleri "Oyun 1" "Oyun 2" …` (iTunes API, ilk 7 görsel). Play Store için Claude in Chrome: sayfayı aç, `javascript_tool` ile `play-lh.googleusercontent.com` görsellerini topla (`=w720-h1280-rw`), `curl` ile indir. Mümkünse Google'da görsel aramaları ve mağaza dışı kaynaklar (basın/inceleme görselleri) da. En az 6-10 oyun, oyun başına 5-7 görsel; yeni, küçük ekip ve en çok oynanan örnekleri kat.
2. **Gizli tut:** görseller yalnız `_private/` (git dışı) altında kalır; çıktılarda ve belgelerde rakip adı yerine kod (A, B, C…) kullanılır, eşleme `_private/arastirma/referans-kodlari.txt`. Görseller kopyalanmaz: ilke öğrenilir. İncelenecek başlıklar: kompozisyon, renk ve ışık, kamera ve ölçek, arayüz ve tipografi, efekt ve animasyon, bölüm ritmi, mağaza sunumu.
3. **Derin inceleme (bağımsız göz):** `art-director` (görsel kalite kıyaslaması: karakter ekran oranı, kamera, katmanlar, nesne yoğunluğu, renk/L* değerleri, ışık/gölge, derinlik, arayüz, efekt; bizim ekran görüntülerimizle boşluk analizi; uygulanabilir özgün şartname: `docs/04b-visual-benchmark.md`) ve `level-designer` (bölüm yapısı, ritim, dikey çeşit, nesne yerleşimi, öne çıkan anlar; bölüm tasarımı: `docs/03-level-design.md`) görselleri tek tek açıp bakar. Oyun türü bölümsüzse level-designer yerine ilgili tasarım rolü. Bu iki ajan paralel çalışabilir (ayardaki sayı kadar).
4. **Özellik karşılaştırma matrisi:** rakiplerdeki özellikleri tek tabloda çıkar: özellik, hangi oyunlarda var, bizdeki durum (var/planlı/yok), özgün karşılığımız, öncelik; yol haritasına işle.
5. **Sonuç:** ölçülebilir hedefler (ör. karakterin ekran oranı, kamera açısı), özgünlük korkulukları ("neyi yapmayacağız") ve öncelikli üretim planı çıkar; kullanıcıya seçenekleriyle sun (karar protokolü). Oyun ilerledikçe ve her büyük görsel/bölüm değişikliğinde kendi ekran görüntülerinle bu hedefler yeniden ölçülür.

## 4. Sentezle

`docs/10-market-analysis.md` dosyasına yaz (oyun adı ve ad içeren bağlantı yazma; kod kullan, eşleme ve kaynak adresleri `_private/arastirma/` altında):

- **Karşılaştırma tablosu:** rakipler yan yana (model, fiyat, puan, ayırt edici özellik, güçlü ve zayıf yan).
- **Türün olmazsa olmazları:** oyuncunun bu türde var saydığı, eksikliğinde şikâyet ettiği özellikler.
- **Boşluklar ve fırsatlar:** rakiplerde tekrar eden ve çözülmemiş şikâyetler, hizmet edilmeyen oyuncu kesimi, boş kalan konumlandırma.
- **Riskler:** kalabalık pazar, baskın rakip, türün yüksek içerik ya da canlı operasyon beklentisi, pahalı kullanıcı edinme.
- **Fiyat ve gelir modeli kıyası:** türde yaygın olan model ve fiyat aralıkları.
- **Bizim oyunumuzla kıyas:** mevcut tasarım ya da taslak, olmazsa olmazların hangisini karşılıyor, nerede geride, nerede farklı.
- **Güven düzeyi:** hangi sonuçlar sağlam veriye, hangileri sınırlı veriye dayanıyor.

## 5. Strateji seçeneklerini sun

Kullanıcıya iki ila dört strateji sun. Her biri için: ana fikir, oyuncuya vaadi, tasarıma etkisi (eklenecek, çıkarılacak, öncelik kazanacak özellikler), kapsam ve süreye etkisi, gelir modeline etkisi, pazarlama mesajı, riskleri. Örnek yönler:

- **Farklılaş:** rakiplerin çözmediği bir şikâyeti ya da boş bir konumu sahiplen.
- **Daralt:** türün küçük bir kesimine en iyi oyunu yap.
- **Cilala:** bilinen formülü daha iyi uygula; yenilik az, kalite çıtası yüksek.
- **Birleştir:** iki türün sevilen yanlarını bir araya getir.

Önerini ve nedenini söyle; küçük bir stüdyonun gerçekçi üretim kapasitesini hesaba kat. Kararı kullanıcı verir.

## 6. Stratejiyi oyuna işle

Seçimden sonra:

- Kararı `studio/decisions/` altına kaydet; seçilen stratejiyi `docs/10-market-analysis.md` dosyasının başına yaz.
- `creative-director`: vizyon ve sütunları ayırt edici özelliğe göre günceller.
- `game-designer`: olmazsa olmazları ve farklılaşma özelliklerini tasarıma işler.
- `economy-designer`: gelir modeli ve fiyatları kıyasa göre önerir (varsa).
- `producer`: iş listesini ve öncelikleri yeniden sıralar; kapsam büyüyorsa neyin çıkacağını seçenekleriyle sunar.
- `marketing-publishing`: konumlandırma cümlesini ve mağaza sayfası mesajlarını stratejiye göre yazar.

Tasarımı, kapsamı ya da gelir modelini değiştiren her sonuç karar protokolüyle kullanıcıya sunulur; analiz tek başına hiçbir şeyi değiştirmez.

## Sınırlar

- Esinlenmek serbest, kopyalamak değil. Rakibin adı, karakterleri, görselleri, arayüz düzeni, metinleri ya da ayırt edici bölüm tasarımları alınmaz. Benzerlik riski görürsen `legal-compliance` ajanına sor.
- Pazar hızlı değişir. Analizi mağaza sayfası hazırlanmadan önce ve yayından sonra düzenli aralıklarla güncelle; raporun tarihini başına yaz.
- Başarılı rakibin başarısı yalnızca tasarımından gelmez (bütçe, zamanlama, marka). "Onlar yaptı, tuttu" tek başına gerekçe değildir.
