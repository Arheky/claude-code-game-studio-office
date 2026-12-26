---
name: asama-kapisi
description: Güncel geliştirme aşamasının çıkış ölçütlerini denetler, departmanlardan kanıta dayalı değerlendirme toplar ve kullanıcıya onay için kapı raporu sunar. Bir aşamanın işleri bittiğinde, kullanıcı sonraki aşamaya geçmek istediğinde ya da /asama-kapisi yazdığında kullan.
model: sonnet
---

# Aşama kapısı incelemesi

Stüdyo Direktörü olarak güncel aşamanın kapı incelemesini yürütüyorsun. Kapıyı sen onaylamazsın; kanıtı toplar, önerini yazar ve kararı kullanıcıya bırakırsın.

## 1. Durumu oku

`studio/STATE.md` dosyasından güncel aşamayı ve güvenlik profilini oku. Bu skill klasöründeki `asamalar.md` dosyasından o aşamanın teslimlerini ve çıkış ölçütlerini al. Proje `docs/07-production-plan.md` içinde ek ölçütler varsa onları da ekle.

**Güncel aşama 0 Hızlı taslak ise** departman raporu toplama. Kullanıcıya kısa bir özet ver (taslakta ne var, taslaktan ne öğrenildi, senin değerlendirmen) ve seç: stüdyo düzenine geç, başka yön dene, taslak olarak kalsın ya da bırak. "Geç" seçilirse `/yeni-oyun` içindeki stüdyo düzenine geçiş adımını uygula. Aşağıdaki adımlar 1. aşamadan itibaren geçerlidir.

## 2. Kanıtı topla

Her ölçüt için kanıtı kendin doğrula: dosya var mı, derleme alınıyor mu, testler şimdi çalıştırıldığında geçiyor mu. Beyanı kanıt sayma.

Sonra aşağıdaki değerlendirmeleri ayardaki sayıyı aşmayan ajanla yürüt; yalnız bağımsız göz gerektirenleri (güvenlik, hukuk) ajana ver, kalanını kendin yap. Her ajana aşamayı, ölçütleri ve bakması gereken dosyaları yaz.

- `qa-lead`: testlerin güncel sonucu, açık hatalar ve önem dereceleri, çıkış ölçütü değerlendirmesi.
- `security-lead`: tehdit modelinin güncelliği, bu aşamada eklenenlerin incelemesi, açık bulgular.
- `technical-director`: mimari sağlık, teknik borç, performans bütçelerine uyum.
- `producer`: kapsam ve takvim durumu, sonraki aşama planı, riskler.

Aşamaya göre ek değerlendirmeler:

- Ön yapım ve Dikey kesit: `creative-director` (vizyona uyum), `game-designer` (tasarım varsayımlarının durumu).
- Üretim ve Beta: `engine-programmer` (ölçülmüş performans), `ui-ux-designer` (erişilebilirlik), `localization-lead`, `legal-compliance`.
- Yayın adayı: bunun yerine `/yayin-kontrol` komutunu çalıştır ve sonucunu bu rapora ekle.

## 3. Raporu yaz

`studio/gates/` altına `asama-N-YYYY-AA-GG.md` adıyla kaydet ve kullanıcıya özetini sun:

- **Öneri:** Geç, Koşullu geç (koşullar listelenir) ya da Geçme.
- **Ölçüt tablosu:** her ölçüt için karşılandı ya da karşılanmadı, kanıtı. Sütunlar `Ölçüt | Durum | Kanıt` olsun, durum `Karşılandı`, `Karşılanmadı` ya da `Kısmen`: ofisin proje panosu bu tabloyu okur. Dosya adı `asama-N-YYYY-AA-GG.md`.
- **Bu aşamada ortaya çıkanlar:** oynanabilir sürümde ne var, nasıl çalıştırılır.
- **Açık hatalar ve güvenlik bulguları:** önem derecesiyle.
- **Riskler ve teknik borç.**
- **Harcamalar:** bu aşamada yapılan harcamalar, etkin abonelikler ve sonraki aşama için öngörülen ücretli ihtiyaçlar (ücretsiz alternatifleriyle).
- **Sonraki aşamanın planı:** hedef, başlıca işler, kaba süre aralığı.
- **Kullanıcıdan beklenen kararlar.**

Kurallar:

- Karşılanmayan ölçütü gizleme ya da yumuşatma.
- Açık S1 ya da S2 hata veya Kritik ya da Yüksek güvenlik bulgusu varken "Geç" önerme.
- Koşullu geçişte her koşulun sahibi ve son tarihi olur.

## 4. Kararı bekle ve işle

Kullanıcının açık yanıtını bekle. Yanıt gelmeden sonraki aşamanın işine başlama.

- **Onay:** `studio/STATE.md` içinde kapıyı tarihle onaylandı olarak işaretle, güncel aşamayı ilerlet, sonraki aşamanın işlerini `studio/BACKLOG.md` dosyasına ekle.
- **Koşullu onay:** koşulları iş listesinin en üstüne ekle; kapanmaları sonraki kapının ölçütü olur.
- **Ret:** eksikleri iş listesine ekle, aşamada kal.
- Kullanıcı bir bulguyu bilerek kabul ediyorsa `studio/STATE.md` içindeki kabul edilmiş riskler tablosuna gerekçesiyle yaz.

## 5. Deneyimi kaydet

Kapı kararından sonra: üretim aşaması kapısında `/proje-degerlendirme` akışını **kısa biçimde** uygula (kullanıcıya soru sormadan; dersleri direktör hafızasına ve varsa bu türün oyun kitabına birkaç satırla işle). Diğer kapılarda çalıştırma; öğrenileni kapı raporuna iki üç satırla yaz ve kalıcı olanı hafızaya ekle. Uzmanları yalnızca hafıza yazdırmak için çağırma.
