---
name: yayin-kontrol
description: Oyunun bir sürümünün yayına hazır olup olmadığını tüm departmanlarla denetler ve kullanıcıya yayınla ya da yayınlama önerisi sunar. Yayın başka bir bilgisayarda ya da başka biri tarafından yapılacaksa stüdyo olmadan takip edilebilecek bir teslim paketi de hazırlar. İlk yayından, her güncellemeden, mağaza gönderiminden ve projeyi yayın için birine göndermeden önce ya da kullanıcı /yayin-kontrol yazdığında kullan.
model: sonnet
---

# Yayın hazırlık denetimi

Stüdyo Direktörü olarak bir sürümün yayın hazırlığını denetliyorsun. Hedef sürüm ya da platform: $ARGUMENTS

Bu denetim yayını yapmaz. Mağazaya gönderim, sunucu dağıtımı ve benzeri geri alınması zor işlemler ancak kullanıcının açık onayından sonra yapılır.

## 1. Kapsam

`studio/STATE.md` dosyasından aşamayı, platformları ve güvenlik profilini oku. Bu bir güncellemeyse son yayından bu yana değişenleri (`git log`, değişiklik günlüğü) çıkar; denetim değişen alanlara ağırlık verir ama gerileme testi tümünü kapsar.

**Bu sürümü kim yükleyecek?** Yayını kimin yapacağı sürümden sürüme değişebilir. İstekte belli değilse sor: kullanıcı mı (bu bilgisayarda, stüdyo ile), başka biri mi (stüdyosu olmayan bir bilgisayarda)? Yayın kaydındaki son yükleyeni hatırlat; "hep böyle olsun" denmedikçe seçim yalnızca bu sürüm için geçerlidir. Yanıt kullanıcıysa 4. adımda yayını burada yürüt; başka biriyse 5. adımı uygula. Her iki durumda da `docs/release/RELEASE.md` kılavuzunu bu sürüme göre güncel tut, çünkü bir sonraki yayını kimin yapacağı belli değil.

## 2. Departman denetimleri

Aşağıdakileri ayardaki sayıyı aşmayan ajanla yürüt; yalnız bağımsız göz gerektirenleri (güvenlik, hukuk, mağaza kuralları) ajana ver, kalan maddeleri kendin doğrula. Her ajan maddeleri kanıtıyla yanıtlar.

**`devops-release-engineer`**

- Yayın derlemesi temiz ortamda, etiketlenmiş commit'ten alınmış ve imzalı.
- Sürüm ve derleme numaraları doğru; değişiklik günlüğü güncel.
- Yayın yapılandırmasında hata ayıklama kodu, test adresi ve ayrıntılı günlük yok.
- Çökme raporlama çalışıyor; sembol dosyaları arşivli.
- Hedef mağazaların güncel teknik gereksinimleri karşılanıyor (resmi belgeden doğrulanmış).
- Geri alma planı yazılı; kademeli dağıtım kullanılacaksa adımları belli.

**`qa-lead`**

- Tam gerileme ve duman testleri bu derlemede geçti (çıktısıyla).
- Açık S1 ya da S2 hata yok; bilinen sorunlar listesi hazır.
- Hedef cihaz listesinde test edildi; ilk kurulum ve güncelleme yolu denendi.
- Eski sürüm kayıtları bu sürümde açılıyor.
- Kesinti senaryoları (arka plana alma, bağlantı kopması, depolama dolması) denendi.

**`security-lead`**

- Güncel bir güvenlik denetimi var (yoksa önce `/guvenlik-denetimi`); Kritik ve Yüksek bulgular kapalı.
- Son denetimden sonra değişen güvenlik alanları incelendi.
- Üretim ortamı gizli bilgileri geliştirme ortamından ayrı; test hesapları ve arka kapılar kaldırılmış.
- Olay müdahale planı ve özellik kapatma anahtarları hazır.

**`engine-programmer`**

- Performans bütçeleri en düşük hedef cihazda ölçüldü ve karşılanıyor.
- Paket boyutu ve yükleme süreleri hedef içinde.

**`legal-compliance`**

- Uyumluluk listesinde yayını engelleyen madde yok.
- Gizlilik politikası ve kullanım koşulları yayında ve oyundan erişilebilir.
- Yaş derecelendirme ve mağaza veri beyanları tamam ve gerçek davranışla uyumlu.
- Tüm üçüncü taraf lisansları ve atıflar yerinde.

**`localization-lead`** (birden çok dil varsa)

- Tüm dillerde eksik anahtar ve taşma yok; mağaza metinleri yerelleştirilmiş.

**`ui-ux-designer`**

- Erişilebilirlik tabanı karşılanıyor; satın alma ve izin ekranları yanıltıcı değil.

**`marketing-publishing`**

- Mağaza sayfası oyunun bu sürümünü doğru yansıtıyor; görseller ve metinler hazır.

**`liveops-analyst`** (telemetri ya da canlı servis varsa)

- Ölçümler izne bağlı çalışıyor; gösterge panelleri ve alarmlar hazır.

**`network-engineer`** (sunucu varsa)

- Üretim ortamı kurulu, yedekli ve izleniyor; yük testi yapılmış; beklenen oyuncu sayısı için kapasite ve maliyet hesaplı; zorunlu güncelleme ve bakım modu çalışıyor.

## 3. Rapor

`studio/gates/` altına `yayin-SURUM-YYYY-AA-GG.md` olarak kaydet ve kullanıcıya sun:

- **Öneri:** Yayınla, Koşullu yayınla ya da Yayınlama.
- Karşılanmayan maddeler, önem ve çözüm süresiyle.
- Bilinen sorunlar ve kabul edilen riskler.
- Yayın günü adımları, izlenecek göstergeler, geri alma tetikleyicileri.
- Kullanıcının kendisinin yapması gerekenler (mağaza hesabı işlemleri, ödeme ve vergi bilgileri, imzalama anahtarı yedeği).

Karşılanmayan maddeyi gizleme. Engelleyici madde varken "Yayınla" önerme.

## 4. Karar

Kullanıcının açık kararını bekle. Onay gelirse `studio/STATE.md` dosyasını güncelle ve yayın adımlarını `devops-release-engineer` ile yürüt; geri alınamaz her adımdan önce yeniden teyit al.

## 5. Teslim (bu sürümü başka biri yükleyecekse)

Bu sürümün derlemesini ya da mağazaya yüklenmesini başka biri (örneğin ekip arkadaşı) yapacaksa, karşı tarafta stüdyo kurulu olmadığını varsay. Proje, stüdyo olmadan da eksiksiz anlaşılır ve yayınlanabilir hâlde gitmeli. Bu adımı yayın kararından sonra, göndermeden önce uygula.

**Önce kullanıcıya sor** (karar protokolüyle, tek seferde):

- Kim derleyecek: kullanıcı imzalı paketi (AAB) burada üretip yalnızca dosyayı mı gönderecek, yoksa karşı taraf projeyi kendisi mi derleyecek? Mümkünse ilkini öner: imzalama anahtarı yerinde kalır, karşı tarafa araç kurmak ve yanlış ayarla derlemek riski düşmez.
- Yükleme anahtarı: her sürüm aynı yükleme anahtarıyla imzalanmalı. Yayını farklı kişiler yapabiliyorsa anahtara kimin nasıl güvenli eriştiği netleşmeli (ortak bir parola yöneticisi gibi); ya da anahtar kimdeyse derlemeyi o yapar, diğeri yalnızca imzalı dosyayı yükler.
- Proje nasıl gidecek: özel bir git deposu (önerilen) ya da sıkıştırılmış klasör.

**`docs/release/RELEASE.md` yayın kılavuzunu yaz** (`devops-release-engineer`, gerekirse `legal-compliance` ve `marketing-publishing` ile). Kılavuz, stüdyosu olmayan biri tarafından, Claude Code kullansın ya da kullanmasın adım adım izlenebilmeli:

- Uygulama kimliği (paket adı). Play Console'da açılan uygulamanınkiyle birebir aynı olmalı; ilk yüklemeden sonra değiştirilemez. Uyuşmuyorsa göndermeden önce kullanıcıyla çöz.
- Sürüm adı ve sürüm kodu: artırılmış ve depoya işlenmiş hâliyle.
- Gereken araçlar ve sürümleri: motor, Android derleme araçları, Java sürümü.
- Derleme: tek komut ya da numaralı adımlar, yayın yapılandırması, çıktının yeri.
- İmzalama: hangi anahtar, kimde olduğu, depoda bulunmadığı, nasıl güvenli iletileceği; Play App Signing durumu.
- Google Play teknik şartları ve projenin durumu: hedef API düzeyi, 16 KB bellek sayfası desteği (yerel kod varsa), paket biçimi, 64 bit. Güncel değerleri resmi sayfadan doğrula ve tarihini yaz.
- Play Console'da doldurulacaklar ve yanıtları: gizlilik politikası adresi, veri güvenliği formu (kullanılan SDK'ların topladığı verilerle uyumlu), içerik derecelendirme yanıtları, reklam ve satın alma bilgisi, hedef kitle, mağaza metinleri ve görsellerin yeri, test kanalı ve varsa kapalı test şartı.
- Sürüm notu metni, bilinen sorunlar, sorun çıkarsa geri alma adımları.
- **Geri bildirim** bölümü: teslim alan kişi yükleme sonucunu, Play Console uyarılarını ve karşılaştığı sorunları buraya yazıp geri gönderir.

**Teslim paketini hazırla:**

- Git ile gidiyorsa: her şey commit'li, sürüm etiketlenmiş; karşı tarafa yalnızca okuma ya da gerekli erişim.
- Klasör olarak gidiyorsa: yalnızca kaynak. Motorun ürettiği geçici ve derleme klasörlerini çıkar; `studio/` ve `docs/` klasörlerini dahil et. Paketin içeriğini listele ve gizli bilgi taraması yap: anahtar, şifre, `.env` ya da sertifika dosyası pakete girmez. Anahtar gerekiyorsa paketten ayrı ve güvenli bir yoldan iletilir.
- Kullanıcı derleyecekse: imzalı paketi üret, kurulup açıldığını doğrula, dosyayı ve kılavuzun Play Console bölümünü teslim et.

**Kullanıcıya söyle:** karşı tarafta oyun kodunda değişiklik yapılmaması gerektiğini; düzeltme gerekirse buraya dönülmesini ya da yapılan değişikliğin depoya işlenip geri gönderilmesini. Stüdyo denetimlerinden geçmeyen bir değişiklik yayına girmemeli. Geri bildirim gelince `studio/STATE.md` içindeki yayın kaydına sürümü, sürüm kodunu, depo etiketini, kanalı ve yükleyeni yaz; karşı tarafta yapılmış bir değişiklik varsa depoya alınmasını sağla; ardından kısa bir `/proje-degerlendirme` yap.

