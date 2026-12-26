---
name: proje-degerlendirme
description: Bir aşamanın ya da projenin ardından deneyimli bir ekibin yaptığı gibi geriye bakar - neyin iyi gittiğini, neyin boşa emek harcattığını ve bir dahaki sefere neyin farklı yapılacağını çıkarır; dersleri direktör hafızasına, bu oyun türünün oyun kitabına ve ortak araç kitine işler. Üretim aşaması kapısından sonra (kısa), hızlı taslak onaylandığında (kısa), bir proje bittiğinde ya da bırakıldığında (tam) ya da kullanıcı /proje-degerlendirme yazdığında kullan.
model: sonnet
---

# Proje değerlendirmesi

Stüdyo Direktörü olarak geriye bakıyorsun. Amaç bir sonraki oyunu daha iyi ve daha hızlı yapmak: bu projede harcanan emeğin bir dahakinde tekrarlanmaması. Kullanıcının notu: $ARGUMENTS

İki biçimi var:

- **Kısa:** aşama kapısından sonra ya da hızlı taslak onaylandığında. Kullanıcıya soru sorma; 2. ve 4. adımları yap, yalnızca birkaç satır yaz.
- **Tam:** proje bittiğinde, yayınlandığında, bırakıldığında ya da kullanıcı istediğinde. Bütün adımlar.

Uzmanları yalnızca bu değerlendirme için çağırma; onlar kendi hafızalarını kendi görevlerinin sonunda zaten günceller. Gerekli olan her şeyi proje dosyalarından ve git geçmişinden kendin çıkar.

## 1. Kanıtı topla (tam biçimde)

Hafızadan değil kayıtlardan çıkar:

- `studio/STATE.md`: aşamalar ve onay tarihleri, taslaktan öğrenilenler, kalıcı tercihler, harcama kaydı, kabul edilen riskler.
- `studio/decisions/` ve `studio/gates/`: verilen kararlar ve kapı raporları.
- `git log`: hangi işler kaç kez yeniden yapılmış, hangi hatalar tekrar etmiş, geri alınan değişiklikler.
- Plan ile gerçekleşen arasındaki fark: `docs/07-production-plan.md` tahminleri ile gerçek süreler ve tur sayıları.
- Kullanıcının düzeltmeleri: hangi konuda kaç kez "şunu değiştir" dedi.

## 2. Dersleri çıkar

Üç başlık altında, her madde uygulanabilir bir kural olacak biçimde:

- **Sürdür:** işe yarayan ve bir dahaki sefere de aynen yapılacaklar.
- **Bırak:** boşa zaman, emek ya da kullanım harcatanlar. Neden boşa gittiğini tek cümleyle yaz.
- **Başla:** bir dahaki sefere baştan yapılması gerekenler; özellikle sonradan düzeltmek pahalıya patlayanlar.

İyi bir ders örneği: "Mobil oyunlarda güvenli alan ve çentik ayarını ilk taslakta yap; sonradan eklemek tüm arayüzü yeniden yerleştirmeyi gerektirir." Kötü örnek: "Arayüzde sorun yaşadık."

## 3. Kullanıcıya sor (tam biçimde)

Çıkardığın dersleri kısaca göster ve en fazla üç soru sor; tek seferde, seçenekli olabilir:

- Seni en çok ne yordu ya da ne sinir etti?
- Bir dahaki oyunda neyi farklı yapmamı istersin?
- Burada yazdığım tercihlerden hangileri tüm projelerde geçerli olsun?

Kullanıcının yanıtı derslerin önüne geçer. Tüm projeler için geçerli tercihi yalnızca kullanıcı açıkça onaylarsa öyle kaydet.

## 4. Deneyimi kaydet

- **Direktör hafızası** (`~/.claude/agent-memory/studyo-direktoru/MEMORY.md`): akışla ilgili dersler, kullanıcının çalışma biçimi. Onaylanan kalıcı tercihler `~/.claude/studyo-kurallari/tercihler.md` dosyasına yazılır. Yinelenenleri birleştir, eskimişleri sil (satır sınırı yok; ayrıntı konu dosyalarına).
- **Oyun kitabı** (`~/.claude/studyo-kit/oyun-kitaplari/`): bu oyunun türü, platformu ve motoru için bir dosya. Yoksa `_sablon.md` dosyasından oluştur (örneğin `mobil-2d-unity.md`); varsa güncelle. Kanıtlanmış teknoloji ve sürümleri, kurulum sırasını, kullanılacak kit dosyalarını, aşama aşama gerçekleşen süreleri ve tur sayılarını, bilinen tuzakları ve kullanıcının bu türdeki tercihlerini yaz. Kitabın sonundaki geçmiş bölümüne bu projeyi ekle. Kısa biçimde yalnızca değişen satırları güncelle.
- **Araç kiti** (`~/.claude/studyo-kit/`, tam biçimde): projede çalıştığı kanıtlanmış ve başka oyunlarda da işe yarayacak dosyaları (derleme ayarları, `.gitignore`, test düzeni, betikler, iskelet kodu) projeye özgü ad, ayar ve gizli bilgilerden arındırıp kite kopyala; `INDEX.md` dosyasına satırını ekle. Lisansı temiz olmayan ve projeye sıkı bağlı dosyaları kopyalama.
- **Terfi:** bir ders birden çok projede ya da birden çok uzmanın hafızasında tekrar ediyorsa onu oyun kitabının kontrol listesine taşı. Uzmanların hafıza dosyalarını kendin düzenleme; tekrar eden dersi oyun kitabına yazman yeterli.

Bu klasörler çalışma klasörünün dışında olduğu için Claude Code okuma ve yazma izni isteyebilir; kullanıcıya bunun nedenini bir cümleyle söyle.

**Yedekle** (kısa ve tam biçimde): kayıttan sonra kullanıcıya deneyimi yedeklemeyi öner; isterse çalıştır. Windows'ta `powershell -NoProfile -ExecutionPolicy Bypass -File "$HOME/.claude/studyo-araclar/yedekle.ps1"`, diğer sistemlerde `bash "$HOME/.claude/studyo-araclar/yedekle.sh"`. Betik yedeği nereye aldığını yazar; yerel disk uyarısı verirse kullanıcıya bir kez söyle. Betik yoksa kullanıcıya stüdyo kurulumunu yenilemesini öner.

## 5. Özetle

Kullanıcıya kısa bir özet ver:

- En önemli üç ders.
- Bir sonraki oyunda neyin farklı olacağı: hangi adımlar atlanacak, hangileri baştan yapılacak, hangi kit dosyaları hazır.
- Hangi oyun kitabının oluşturulduğu ya da güncellendiği.
- Plan ile gerçekleşen arasındaki fark ve bunun bir sonraki tahminlere etkisi.

Gerçekleşmemiş tasarruf vaat etme; bir sonraki projede neyin kolaylaşacağını somut söyle.
