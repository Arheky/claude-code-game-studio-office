# Aşamalar ve çıkış ölçütleri

Her aşama bir soruyu yanıtlar. Yanıt kanıtla "evet" olmadan sonraki aşamaya geçilmez. Küçük projelerde aşamalar kısalır ama 1. aşamadan itibaren atlanmaz.

## 0 Hızlı taslak

**Soru:** Bu fikir oynayınca işe yarıyor mu ve yön doğru mu?

**Nasıl çalışılır:** birkaç kısa soru, sonra doğrudan oynanabilir taslak; kullanıcı bakar, değişiklik ister, taslak yinelenir. Belge, test paketi, departman raporu ve çapraz denetim yoktur.

**Teslimler:** yer tutucu görsellerle oynanabilir çekirdek döngü; `studio/STATE.md` içinde "Taslaktan öğrenilenler" notları; çalıştırma komutunu içeren proje `CLAUDE.md`.

**Çıkış ölçütleri:**

- Taslak çalışıyor ve kullanıcı oynamış.
- Kullanıcı açıkça karar vermiş: stüdyo düzenine geç, başka yön dene, taslak olarak kalsın ya da bırak.

**Taslakta da geçerli kurallar:** gizli bilgi depoya yazılmaz, gerçek kullanıcı verisi ve gerçek ödeme kullanılmaz, taslak yayınlanmaz, lisansı belirsiz varlık kullanılmaz.

## 1 Ön yapım

**Soru:** Onaylanan yönü gerçek bir oyuna nasıl çevireceğiz?

**Teslimler:** `docs/00-vision.md`, `docs/01-gdd.md` (taslakta işe yarayandan yola çıkarak), `docs/02-tdd.md` (mimari), taslak kodu için karar (devam, kısmen ya da baştan yeniden yazım), `docs/05-security-threat-model.md`, `docs/06-test-plan.md`, `docs/07-production-plan.md`, sanat ve ses yönü, depo ve derleme düzeni, güncel proje `CLAUDE.md`.

**Çıkış ölçütleri:**

- Platform, gelir modeli, hedef kitle ve kapsam büyüklüğü belirlenmiş; güvenlik profili yazılı.
- Rakip analizi yapılmış (`docs/10-market-analysis.md`) ve kullanıcı bir strateji seçmiş; ya da kullanıcı analizi bilerek atlamış.
- Oyun tek cümleyle anlatılabiliyor ve sütunlar yazılı.
- Proje temiz ortamda tek komutla derleniyor ve çalışıyor.
- Test altyapısı kurulu, en az bir test koşuyor.
- Mimari, istemci ve sunucu arasındaki güven sınırını açıkça gösteriyor; güvenlik lideri mimariyi incelemiş.
- En büyük teknik riskler (ağ modeli, performans, platform) küçük denemelerle kanıtlanmış ya da plan değişmiş.
- Çok dillilik altyapısı kararı verilmiş.
- Gelir modeli ya da veri toplama varsa hukuk ve uyumluluk ön değerlendirmesi yapılmış.
- Taslakta beğenilen oynanış hissi korunmuş (kullanıcı yeniden oynayıp onaylamış).

## 2 Dikey kesit

**Soru:** Oyunun küçük bir parçasını yayın kalitesinde yapabiliyor muyuz?

**Teslimler:** nihai kaliteye yakın bir bölüm ya da oyun dilimi; tüm sistemlerin ilk sürümü (arayüz, ses, kayıt, varsa ağ ve arka uç); üretim hattı ve varlık standartları.

**Çıkış ölçütleri:**

- Dilim hedef cihazda performans bütçeleri içinde çalışıyor (ölçülmüş).
- Kayıt ve yükleme çalışıyor; kayıt biçimi sürümlü.
- Çevrimiçi öğeler varsa sunucu otoritesi ve temel doğrulamalar uygulanmış, güvenlik incelemesinden geçmiş.
- Bir birim içeriğin (bölüm, karakter, eşya) üretim maliyeti ölçülmüş ve yapım planı buna göre güncellenmiş.
- Varlıkların hangi yolla sağlanacağı (ücretsiz, ücretli, karma) dilim üzerinde denenmiş ve kullanıcı görsel ve işitsel yönü onaylamış.
- Açık S1 ya da S2 hata yok.

## 3 Üretim (Alfa)

**Soru:** Oyunun tamamı var mı?

**Teslimler:** tüm özellikler çalışır durumda, içeriğin büyük bölümü yerinde (yer tutucu olabilir), baştan sona oynanabilir oyun.

**Çıkış ölçütleri:**

- Özellik listesi tamam; bu noktadan sonra yeni özellik eklenmez.
- Oyun baştan sona kesintisiz oynanabiliyor.
- Gelir modeli varsa satın alma akışı sunucu doğrulamasıyla test ortamında çalışıyor.
- Telemetri planı uygulanmış ve izin akışına bağlı.
- Otomatik test paketi her derlemede koşuyor.
- Güvenlik denetimi yapılmış (`/guvenlik-denetimi`); Kritik ve Yüksek bulgular kapalı.

## 4 Beta

**Soru:** Oyun yayına hazır kalitede mi?

**Teslimler:** tüm içerik nihai, cilalanmış oyun; yerelleştirme; erişilebilirlik seçenekleri; mağaza sayfası taslağı; gizlilik ve kullanım belgeleri taslağı.

**Çıkış ölçütleri:**

- İçerik tamam; yalnızca hata düzeltmesi yapılıyor.
- Hedef cihaz listesinin tamamında test edilmiş; performans bütçeleri karşılanıyor.
- Kullanıcı dışında en az birkaç kişi oynamış ve geri bildirim işlenmiş.
- Çevrimiçi oyunda yük testi ve kötü ağ koşulları testi yapılmış.
- Eski sürüm kayıtları yeni sürümde açılıyor.
- Uyumluluk listesinde yayını engelleyen madde kalmamış.
- Rakip analizi güncellenmiş; mağaza sayfası konumlandırması ve fiyat güncel pazara göre gözden geçirilmiş.
- Açık S1 ya da S2 hata yok; S3 hatalar değerlendirilmiş.

## 5 Yayın adayı

**Soru:** Bu derlemeyi yayınlayabilir miyiz?

**Teslimler:** imzalı yayın derlemesi, mağaza gönderim paketi, yayın ve geri alma planı, olay müdahale planı.

**Çıkış ölçütleri:**

- `/yayin-kontrol` listesi eksiksiz geçmiş.
- Yayın derlemesi, test edilen derlemenin aynısı.
- Kullanıcı yayın kararını vermiş.

## 6 Yayın ve canlı operasyon

**Soru:** Oyun sahada sağlıklı mı?

**Sürekli işler:** çökme ve hata izleme, KPI takibi, oyuncu geri bildirimi, hata yamaları, güvenlik olaylarına müdahale, içerik ve etkinlik takvimi, bağımlılık ve SDK güncellemeleri.

**Güncelleme döngüsü** (her güncellemede, acil düzeltmeler dahil):

1. **Eşitlen.** İşe başlamadan önce yayındaki sürümle aynı noktadan başla: depodaki son değişiklikleri al, yayınlanan sürümün etiketini ve sürüm kodunu `studio/STATE.md` içindeki yayın kaydından doğrula. Yayını yapan kişinin geri bildirimini ve onun tarafında yapılmış değişiklikleri önce depoya al; aksi hâlde iki farklı sürüm oluşur.
2. **Kapsamı belirle.** Güncellemede ne olacağını kullanıcıyla netleştir; acil düzeltmeyi yeni özelliklerle karıştırma.
3. **Geliştir ve denetle.** Değişen her alan için zorunlu çapraz denetimler; gerileme testi; eski sürüm kayıtlarının yeni sürümde açıldığını sınayan test.
4. **Sürümü artır.** Sürüm kodu yayındaki koddan büyük olmalı (Google Play aynı ya da küçük kodu kabul etmez); sürüm adını ve sürüm notunu güncelle.
5. **Mağaza beyanlarını kontrol et.** Yeni bir SDK, izin, veri türü ya da satın alma eklendiyse Play Console beyanları (veri güvenliği, izinler, içerik derecelendirme) da güncellenmeli. Google Play'in yıllık hedef API şartı karşılanmıyorsa güncelleme yüklenemez.
6. **Yayın kontrolü.** `/yayin-kontrol`. Bu sürümü kimin yükleyeceği her seferinde sorulur: kullanıcı yüklüyorsa yayın burada yürütülür, başka biri yüklüyorsa teslim adımı uygulanır. Kademeli dağıtım öner.
7. **Kaydet.** Yayın kaydına yeni satırı ekle, geri bildirim gelince sonucu işle ve öğrenileni hafızaya birkaç satırla yaz.
