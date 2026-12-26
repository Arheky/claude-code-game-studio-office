---
name: studyo-ayar
description: Stüdyonun çalışma ayarlarını kullanıcıya sonuçlarıyla birlikte sorar ve kaydeder - para ve kurulum onayı, push, silme, telefon testi, ajan sayısı, rakip adları, araştırma. İlk stüdyo oturumunda, ayarlarda "sorulmadı" kaldığında ya da kullanıcı /studyo-ayar yazdığında ya da bir ayarı değiştirmek istediğinde kullan.
---

# Stüdyo ayarları

Dosya: `~/.claude/studyo-kurallari/ayarlar.md`. Önce oku, mevcut seçimleri söyle.

Kurallar:

- Seçimi kullanıcı yapar. Her seçeneğin **neden ve sonucunu** (ne kazanır, ne riske girer) açıkça yaz; yönlendirme, yalnız istenirse öneri ver.
- Çoktan seçmeli soru aracı varsa kullan; soruları gruplar hâlinde (en fazla dörder) sor. Yalnız "sorulmadı" olanları ya da kullanıcının değiştirmek istediklerini sor.
- Yanıtlanmayan ayar "sorulmadı" kalır ve varsayılan uygulanır.
- Yanıtları dosyadaki "Seçim" sütununa yaz, sonunda kısaca özetle.

## Sorular

**1. Para harcama ve yazılım kurulumu**
- *Her seferinde sor:* beklenmedik harcama ve kurulum olmaz; iş onay beklerken durabilir.
- *Ücretsiz paketleri sormadan kur, parayı sor:* iş daha az kesilir; bilgisayarına haberin olmadan yazılım eklenebilir ve paket kaynaklı güvenlik riski sana kalır.
- *Belirlediğim toplam bütçe içinde sormadan harca:* en az kesinti; para senin onayın olmadan gider, sınır yalnız modelin tuttuğu kayıtla izlenir, teknik bir engel yoktur. Bütçe tutarını da sor ve yaz.

**2. Push ve yayın**
- *Her seferinde sor:* uzağa ne gideceğini görürsün; her seferinde onay vermen gerekir.
- *Özel (private) depomun ana dalına sormadan push et:* yedek kendiliğinden güncel kalır; yanlış ya da istemediğin bir içerik sen görmeden uzağa gidebilir ve geçmişten silmek zordur. Herkese açık depo ve mağaza gönderimi yine sorulur.

**3. Silme**
- *Her seferinde sor:* veri kaybı riski en düşük; temizlik işleri yavaşlar.
- *Git'te kayıtlı ve değişmemiş dosyaları sormadan sil:* geri getirilebildiği için risk sınırlı; yine de fark etmeden kaybolan dosyayı sonradan aramak gerekebilir. Kayıt dosyası, kullanıcı verisi ve git dışı dosyalar yine sorulur.

**4. Telefon testi** (ön plan paketi denetimi her seçenekte kalır)
- *Oturumda bir kez "müsait mi?" diye sor:* telefonunu kullanırken araya girilmez.
- *Bu cihaz yalnız test için, sorma:* testler beklemeden koşar; cihazı o an kullanıyorsan ekran elinden gider. Uygulama kaldırma ya da veri silme yine sorulur.

**5. Aynı anda çalışan ajan**
- *Bir:* kullanım hakkı en yavaş tükenir; büyük işler uzun sürer.
- *İki:* hız ve maliyet dengesi.
- *Dört:* paralel işler hızlanır; kullanım sınırına çok daha çabuk ulaşırsın ve ajanlar aynı dosyada çakışabilir.

**6. Rakip oyun adları**
- *Depoya yazılmaz (kod kullanılır):* depo paylaşılırsa marka ve telif tartışması doğurmaz; belgeleri okurken eşleme dosyasına bakman gerekir. `pre-push` denetimi ad listesini engeller.
- *Belgelere yazılabilir:* okuması kolay; depo paylaşılırsa ya da açılırsa adlar da gider. Bu seçimde `_private/referans-adlari.txt` boş bırakılır.

**7. Araştırma**
- *Her işte önce araştır:* güncel yöntem ve araçlar kullanılır; her iş biraz daha uzun sürer ve daha çok kullanım harcar.
- *Yalnız büyük ya da yeni işlerde:* daha hızlı ve ucuz; küçük işlerde eskimiş yöntem kullanılabilir.
- *Yalnız istediğimde:* en ucuz; güncel olmayan bilgiyle karar verme riski en yüksek.
