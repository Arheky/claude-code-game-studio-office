# Güvenlik kontrol listesi

Her madde için sonuç: karşılanıyor (kanıt), bulgu, uygulanamaz ya da incelenemedi (neden).

## Her proje

**Gizli bilgiler**

- [ ] Depoda ve git geçmişinde anahtar, parola, belirteç, özel anahtar ya da servis hesabı dosyası yok.
- [ ] İstemci derlemesinde arka uç yönetici anahtarı ya da gizli uç nokta yok.
- [ ] Gizli bilgiler ortam değişkeni ya da gizli bilgi kasasından geliyor; `.gitignore` bunları dışlıyor.
- [ ] İmzalama anahtarları depo dışında, yedekli ve erişimi sınırlı.

**Bağımlılıklar ve derleme**

- [ ] Kilit dosyası depoda; sürümler sabit.
- [ ] Bilinen açık taraması temiz ya da bulgular değerlendirilmiş.
- [ ] Her bağımlılık ve eklentinin kaynağı güvenilir, bakımı sürüyor.
- [ ] Yayın derlemesinde hata ayıklama kodu, hile menüsü, test uç noktası ve geliştirme adresi yok.
- [ ] CI gizli bilgileri dar kapsamlı; günlüklere yazdırılmıyor.

**İndirilen varlıklar ve araçlar**

- [ ] Oyundaki her dış kaynaklı varlığın `studio/ASSET-LICENSES.md` kaydı var ve lisansı ticari kullanıma uygun.
- [ ] Varlık paketleriyle gelen kod, editör eklentisi ya da betik denetlenmeden projeye alınmamış.
- [ ] Geliştirmede kullanılan araçlar resmi kaynaklarından kurulmuş.
- [ ] `assets/_incoming/` klasörü yayın derlemesine girmiyor.

**Girdi ve veri**

- [ ] Dışarıdan gelen her veri (dosya, ağ, yapılandırma, kullanıcı içeriği) biçim, tür, aralık ve boyut açısından doğrulanıyor.
- [ ] Güvenli olmayan nesne serileştirme kullanılmıyor.
- [ ] Dış veri kod olarak çalıştırılmıyor.
- [ ] Bozuk girdi çökme, donma ya da bellek tükenmesine yol açmıyor.

**Şifreleme ve iletişim**

- [ ] Kendi yazılmış şifreleme algoritması ya da protokolü yok.
- [ ] Tüm ağ trafiği TLS üzerinden; sertifika doğrulaması kapatılmamış.

**Gizlilik**

- [ ] Toplanan her veri türü belgelenmiş ve gerekli.
- [ ] İzin akışı veri toplamadan önce çalışıyor; izin yoksa veri gönderilmiyor.
- [ ] Günlükler, çökme raporları ve telemetri kişisel veri, belirteç ya da ödeme bilgisi içermiyor.
- [ ] Veri silme ve erişim talebi için yol var.
- [ ] Üçüncü taraf SDK'ların topladığı veriler incelenmiş ve beyanlarla uyumlu.

**Hazırlık**

- [ ] Tehdit modeli güncel.
- [ ] Olay müdahale planı yazılı; sunucu tarafında özellik kapatma anahtarları var.

## Tek oyunculu

- [ ] Kayıt yazımı atomik; bozulmaya karşı sağlama toplamı ve yedek var.
- [ ] Bozuk ya da kurcalanmış kayıt dosyasında oyun güvenli şekilde toparlanıyor.
- [ ] Kayıt ve mod dosyası ayrıştırıcıları aşırı büyük, iç içe ya da hatalı veriye dayanıklı.
- [ ] Modlar ya da kullanıcı içeriği keyfi kod çalıştıramıyor (ya da bu bilinçli ve oyuncuya açıkça bildirilen bir karar).
- [ ] Çevrimiçi sıralama ya da başarım varsa puan sunucuda doğrulanıyor.
- [ ] Kurcalama önleme önlemleri oranlı; dürüst oyuncunun deneyimini ve performansı bozmuyor.

## Çevrimiçi çok oyunculu

**Sunucu otoritesi**

- [ ] İstemci yalnızca niyet gönderiyor; sonuçları sunucu hesaplıyor.
- [ ] Hareket, hız, menzil, bekleme süresi, kaynak yeterliliği ve durum geçerliliği sunucuda denetleniyor.
- [ ] İstemciye görmemesi gereken bilgi gönderilmiyor.
- [ ] Her mesaj işleyicisi kimlik, yetki, biçim, boyut, aralık ve hız sınırı denetimi yapıyor.

**Hesap ve oturum**

- [ ] Parolalar güncel, yavaş bir özet algoritmasıyla saklanıyor.
- [ ] Belirteçler kısa ömürlü, iptal edilebilir ve güvenli depoda.
- [ ] Giriş, kayıt ve kurtarma uç noktalarında deneme sınırı var.
- [ ] Hesap kurtarma akışı hesabın ele geçirilmesine izin vermiyor.
- [ ] Her istekte nesne düzeyinde yetki denetimi var; başkasının kimliğiyle veri okunamıyor ya da değiştirilemiyor.

**Ekonomi**

- [ ] Değer taşıyan işlemler atomik ve tekrara dayanıklı.
- [ ] Eşzamanlı isteklerle çoğaltma denenmiş ve engellenmiş.
- [ ] Eksi miktar, taşma ve yuvarlama açıkları sınanmış.
- [ ] Zaman tabanlı ödüller sunucu saatine dayanıyor.

**Kötüye kullanım ve dayanıklılık**

- [ ] Bağlantı, mesaj boyutu ve istek hızı sınırları var.
- [ ] Oyuncu IP adresleri diğer oyunculara açılmıyor.
- [ ] Sohbet ve oyuncu adları temizleniyor; şikâyet ve engelleme çalışıyor.
- [ ] Hile tespiti için kayıt ve yaptırım yolu var.
- [ ] Yönetici araçları ayrı kimlik doğrulamalı, en az yetkili ve denetim kayıtlı.

**Sunucu**

- [ ] Servisler en az yetkiyle çalışıyor; gereksiz bağlantı noktası açık değil.
- [ ] Veritabanı dışarıya kapalı; sorgular parametreli.
- [ ] Yedekler şifreli ve geri yükleme denenmiş.
- [ ] İzleme ve alarm kurulu.

## Mobil ve uygulama içi satın alma

- [ ] Satın alma doğrulaması sunucuda, mağazanın resmi sunucu arayüzüyle yapılıyor.
- [ ] Her işlem kimliği tek kez işleniyor.
- [ ] İade ve geri ödeme bildirimleri işleniyor.
- [ ] Satın alımları geri yükleme çalışıyor.
- [ ] Oyun içi para ve satın alınan içerik sunucuda tutuluyor (ya da istemcide tutulmasının riski kullanıcı tarafından kabul edilmiş).
- [ ] Hassas veriler platformun güvenli deposunda.
- [ ] Uygulama paketi açıldığında gizli bilgi çıkmıyor.
- [ ] Cihaz bütünlüğü ve kök erişimi sinyalleri tek başına karar ölçütü değil.
- [ ] İstenen izinler en az düzeyde ve gerekçeli.
- [ ] Derin bağlantılar ve dış kaynaklı parametreler doğrulanıyor.
- [ ] Mağaza gizlilik beyanları gerçek veri toplamayla uyumlu.
- [ ] Çocuk kitlesi varsa reklam, analiz ve satın alma kısıtları uygulanmış.

## Web ve tarayıcı

- [ ] İstemci paketinde gizli anahtar yok.
- [ ] Her API uç noktasında kimlik doğrulama ve nesne düzeyinde yetki denetimi var.
- [ ] Kullanıcı kaynaklı tüm metinler kaçışlanarak gösteriliyor; içerik güvenlik politikası tanımlı.
- [ ] Çerezler HttpOnly, Secure ve uygun SameSite ile ayarlı.
- [ ] Durum değiştiren isteklerde siteler arası istek sahteciliği koruması var.
- [ ] CORS yalnızca gereken kaynaklara açık.
- [ ] WebSocket bağlantılarında kaynak denetimi, kimlik doğrulama, boyut ve hız sınırı var.
- [ ] Puan ve ilerleme gönderimi sunucuda doğrulanıyor ve hız sınırlı.
- [ ] HTTPS zorunlu; güvenlik başlıkları tanımlı; çerçeveye gömülme politikası bilinçli.
- [ ] Dışarıdan yüklenen betiklerde bütünlük denetimi var.
- [ ] Hata yanıtları iç ayrıntı (yığın izi, sorgu, yol) sızdırmıyor.
