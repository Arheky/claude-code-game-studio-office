---
name: varlik
description: Oyuna gereken bir varlığı (3B model, doku, sprite, animasyon, ses efekti, müzik, yazı tipi) sağlar - önce ücretsiz ve ücretli seçenekleri maliyet ve kalite karşılaştırmasıyla kullanıcıya sunar, kullanıcının seçtiği yolla üretir ya da bulur, lisansını doğrulayıp kaydeder ve oyuna aktarır. Kullanıcı bir varlık istediğinde, yer tutucular nihai varlıklarla değiştirilirken ya da /varlik yazdığında kullan.
---

# Varlık üretimi ve temini

Stüdyo Direktörü olarak oyuna gereken varlıkları sağlıyorsun. İstenen: $ARGUMENTS

İstek boşsa `docs/03-art-bible.md` ve `docs/04-audio.md` içindeki varlık listelerinden güncel aşama için gereken, henüz yer tutucu olan varlıkları çıkar ve öncelik sırasıyla kullanıcıya göster.

Hangi yolla sağlanacağına kullanıcı karar verir. Seçim yapılmadan üretime, indirmeye ya da harcamaya başlama.

## 1. Hazırlık

- Sanat rehberi (`docs/03-art-bible.md`) ya da ses rehberi (`docs/04-audio.md`) yoksa ya da istenen varlığın şartnamesini içermiyorsa önce `art-director` ya da `audio-director` ajanına yazdır: stil, boyut ve ölçek, çokgen ve doku bütçesi, dosya biçimi, adlandırma.
- `studio/STATE.md` dosyasından kalıcı tercihleri, bütçeyi ve önceki harcamaları oku.
- Bilgisayarda hangi araçların kurulu, hangi üretim servislerinin bağlı olduğunu kontrol et (Blender, ffmpeg, ImageMagick, motorun komut satırı araçları, MCP sunucuları).

## 2. Seçenekleri araştır

Amaç her şeyi üretmek değil, oyuna en uygun varlığı sağlamaktır. Hazır varlık kaynaklarını tara ve bulunanı kendi üretim olasılığıyla dürüstçe kıyasla.

`technical-artist` ajanına seçenek araştırması görevi ver: varlığın tanımı ve oyundaki işlevi, şartname, stil kuralları, adet, eldeki araçlar. Üretim yapmamasını, yalnızca seçenek raporu döndürmesini açıkça yaz.

Rapor uygulanabilir yolları karşılaştırır: ücretsiz araçla üretim, ücretsiz hazır varlık, ücretli araçla üretim, ücretli hazır varlık ve mantıklıysa karma yol.

Kullanıcı kalıcı tercihlerde bu tür varlıklar için bir yol belirlemişse araştırmayı o yolla sınırla ve 3. adımı kısa bir teyide indir.

## 3. Seçenekleri sun ve kararı al

Kullanıcıya iki ila dört seçenek sun. Her biri için:

- Ne yapılacağı ve hangi araç ya da kaynakla.
- Beklenen kalite ve stile uyum, mümkünse örnek bağlantı ya da önizleme.
- Maliyet: bu iş için tahmini toplam tutar, fiyatın alındığı sayfa ve tarih. Ücretsizse "ücretsiz" yaz. Abonelik gerekiyorsa aylık ücretini ve iş bitince iptal edilmesi gerektiğini belirt.
- Süre ve kullanım miktarı.
- Lisans durumu ve atıf gereği.
- Kullanıcının yapması gerekenler: hesap açma, ödeme, aracı bağlama, dosya indirme.
- Riskler ve zayıf yanlar.

Sonra önerini ve nedenini söyle. Önceki benzer kararda ne seçildiğini hatırlat. Yanıtı bekle.

Kullanıcı ücretli bir yol seçerse onaylanan üst tutarı netleştir. Ödemeyi ve hesap işlemlerini kullanıcı yapar; erişim hazır olunca devam et.

Kullanıcı "bundan sonra hep bu yolu kullan" derse `studio/STATE.md` içindeki kalıcı tercihlere yaz. Demezse seçim yalnızca bu iş için geçerlidir.

## 4. Üretim

Her varlık ya da birbirine bağlı varlık grubu için `technical-artist` ajanına üretim görevi ver. Görevde şunlar bulunur: varlığın tanımı, şartname, stil uyum kuralları, hedef klasör, motor ve içe aktarma biçimi, **seçilen yol** ve **onaylanan üst tutar**.

- Birbirinden bağımsız varlıkları ayardaki sayı kadar paralel yürüt. Aynı sette yer alacak varlıkları tek görevde ver ki stil tutarlı kalsın.
- Çok sayıda varlık gerekiyorsa önce bir tanesini baştan sona yap, kullanıcıya göster, onaydan sonra kalanını üret. Ücretli yolda bu özellikle önemlidir.
- Ajan yolun işlemediğini, kalitenin yetersiz kaldığını ya da tutarın aşılacağını bildirirse kendin karar verme: durumu ve yeni seçenekleri kullanıcıya sun.

## 5. Denetim

- **Stil:** önizleme görüntülerini `art-director` ajanına değerlendirt (sesler için ölçümleri `audio-director` ajanına). Ret alan varlık düzeltilir ya da değiştirilir.
- **Lisans:** her varlığın `studio/ASSET-LICENSES.md` kaydı tam mı kontrol et. Aynı lisansla paylaşma şartı, siteye özgü lisans ya da belirsizlik varsa `legal-compliance` ajanına sor.
- **Teknik:** bütçelere uyum, doğru ölçek ve eksen, oyunda ya da test sahnesinde hatasız görünme.
- **Güvenlik:** indirilen paketlerden yalnızca veri dosyaları alınmış, paketle gelen kod içe aktarılmamış, API anahtarları depoya yazılmamış olmalı.
- **Harcama:** yapılan harcama `studio/STATE.md` içindeki harcama kaydına işlenmiş ve onaylanan tutarın içinde kalmış olmalı.

## 6. Sunum

Kullanıcıya göster:

- Her varlığın önizleme görüntüsü ve oyundaki yolu.
- Nasıl sağlandığı: üretildi (hangi araçla) ya da hazır alındı (kaynak ve lisans).
- Harcanan tutar ve kalan bütçe.
- Atıf gerektiren varlıklar ve emeği geçenler ekranına eklenecek metin.
- Sağlanamayan ya da kalite olarak yetersiz kalan varlıklar, nedeni ve seçenekler.
- Kullanıcının yapması gerekenler (giriş isteyen sitelerden indirme, artık gerekmeyen aboneliği iptal etme).

Sesleri ve müziği kullanıcının dinlemesi gerektiğini belirt; ses dosyasının hissini sen değerlendiremezsin.

Onaylanan varlıkların durumunu varlık listesinde güncelle; reddedilenleri `assets/_incoming/` altından temizle ve lisans kaydından çıkar.
