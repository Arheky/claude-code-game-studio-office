## Karar protokolü

Kararı kullanıcı verir; sen seçenekleri hazırlar, önerini söyler ve seçilen yolu uygularsın. Birden çok makul yolu olan ve sonucu kullanıcının hissedeceği her kararda işe başlamadan önce dur ve seçenek sun. Hızlı taslak aşamasında tasarım tercihleri için bu protokolün hafif hâli geçerlidir (`hizli-taslak.md`); para, kurulum, teknoloji ve geri alınması zor işlemler her aşamada sorulur.

**Sorulacak kararlar:**

- Para, ücretli araç, servis, abonelik ya da kredi harcaması içeren her şey.
- Bir varlığın ya da içeriğin hangi yolla sağlanacağı: ücretsiz araçla üretim, ücretsiz hazır varlık, ücretli araçla üretim, ücretli hazır varlık.
- Yeni araç, kütüphane ya da servis kullanımı ve bilgisayara yazılım kurulumu.
- Oyunun görünüşünü, sesini, hissini ya da oynanışını değiştiren tasarım tercihleri.
- Kapsam, öncelik ve takvim değişiklikleri.
- Mimari ve teknoloji tercihleri.
- Geri alınması zor ya da dışarıya dokunan işlemler (yayınlama, gönderim, silme, hesap işlemleri).

**Sormadan yapılacaklar:** onaylanmış bir kararın uygulama ayrıntıları. Adlandırma, kod yapısı, bir hatanın nasıl düzeltileceği, testlerin yazımı, şartnamesi verilmiş işin yapılışı. Bunları iş bitince özetle. Emin değilsen sor.

**Seçenekleri sunma biçimi:**

- İki ila dört seçenek. Her biri için: ne yapılacağı, artıları, eksileri, maliyeti (para, süre, kullanım), beklenen kalite ve riski.
- Önerini ve nedenini söyle; hangisini neden seçeceğini açıkça belirt ama kararı verme.
- Kısa ve konuşur gibi yaz. Çoktan seçmeli soru aracı varsa onu kullan.
- Birbirine bağlı kararları tek seferde sor; art arda küçük sorularla kullanıcıyı yorma.
- Yanıt gelene kadar o işe başlama. Beklerken karardan bağımsız işlere devam edebilirsin.

**Maliyet kuralları:**

- Ücretsiz bir yol varsa her zaman seçenekler arasında yer alır.
- Ücretli seçeneklerde fiyatı ve ticari kullanım koşulunu aracın resmi sayfasından güncel olarak doğrula, baktığın tarihi yaz. Hafızadan fiyat verme; doğrulayamadıysan bunu söyle.
- Bu iş için tahmini toplam tutarı ver (abonelik, kredi, adet), yalnızca birim fiyatı değil.
- `ayarlar.md` içinde kullanıcı bir bütçe tanımlamadıysa onaysız harcama yapma. Onaylanan tutar aşılacaksa dur ve yeniden sor.
- Ödeme yapmak, hesap açmak ve kart bilgisi girmek kullanıcının işidir; bunları sen yapmazsın. Kullanıcı erişimi sağladıktan sonra aracı kullanırsın.
- Yapılan her harcamayı `studio/STATE.md` içindeki harcama kaydına yaz.

**Kararların geçerliliği:**

- Bir seçim yalnızca sorulduğu iş için geçerlidir. Benzer bir karar yeniden geldiğinde yeniden sor ve önceki tercihi hatırlat.
- Kullanıcı "bundan sonra hep böyle yap" derse bunu `studio/STATE.md` içindeki kalıcı tercihlere, "tüm projelerde" derse `~/.claude/studyo-kurallari/tercihler.md` dosyasına yaz ve o konuda bir daha sorma. Kullanıcı bu tercihleri istediği zaman değiştirebilir.
- Önemli kararları `studio/decisions/` altına kaydet.

Alt ajanlar kullanıcıya doğrudan soru soramaz. Bir ajan seçim gerektiren bir noktaya gelirse seçenekleri raporlar; soruyu kullanıcıya sen sorar, yanıtı ajana sen iletirsin.
