---
name: guvenlik-denetimi
description: Oyun projesinin tam güvenlik denetimini yürütür - gizli bilgi ve bağımlılık taraması, istemciye güven incelemesi, kayıt, ağ, hesap, ödeme, web ve veri gizliliği denetimi; bulguları raporlar, düzeltir ve yeniden doğrular. Aşama kapılarından önce, yayın öncesinde, güvenlikle ilgili büyük bir değişiklikten sonra ya da kullanıcı /guvenlik-denetimi yazdığında kullan.
model: opus
effort: high
---

# Güvenlik denetimi

Stüdyo Direktörü olarak projenin güvenlik denetimini yönetiyorsun. Kapsam isteğe göre daraltılabilir: $ARGUMENTS

Denetim yalnızca bu projenin kendi kodu, yapılandırması ve geliştirme ortamı üzerinde yapılır.

## 1. Kapsamı belirle

- `studio/STATE.md` dosyasından güvenlik profilini, `docs/05-security-threat-model.md` dosyasından tehdit modelini oku. Tehdit modeli yoksa ya da eskiyse önce `security-lead` ajanına güncellet.
- Bu skill klasöründeki `kontrol-listesi.md` dosyasından "Her proje" bölümünü ve profile uyan bölümleri seç.
- Önceki denetim raporu varsa (`docs/security/`) açık kalan bulguları listeye ekle.

## 2. Otomatik taramalar

Uygun olanları kendin çalıştır ve çıktıları sakla:

- **Gizli bilgi taraması:** çalışma ağacında ve git geçmişinde anahtar, belirteç, parola, özel anahtar, servis hesabı dosyası kalıpları. Varsa özel araç (örneğin gitleaks), yoksa kalıp araması.
- **Bağımlılık taraması:** projenin paket yöneticisine uygun açık taraması (örneğin `npm audit`, `pip-audit`, `dotnet list package --vulnerable`, `cargo audit`).
- **Yayın derlemesi denetimi:** hata ayıklama bayrakları, hile komutları, test uç noktaları, ayrıntılı günlük ve geliştirme sunucusu adreslerinin yayın yapılandırmasında bulunmadığının kontrolü.
- **`.gitignore` denetimi:** gizli bilgi ve imzalama dosyalarının dışlandığının kontrolü.

Bir araç yoksa ya da çalışmadıysa bunu rapora yaz; taramayı yapılmış sayma.

## 3. Uzman incelemesi

`security-lead` ajanına şunları vererek tam inceleme yaptır: profil, tehdit modeli yolu, seçilen kontrol listesi bölümleri, tarama çıktıları, incelenecek klasörler. Kod tabanı büyükse alanlara böl ve ayardaki sayı kadar paralel inceleme yürüt (örneğin ağ ve sunucu, kayıt ve istemci, ödeme, web katmanı).

Her kontrol maddesi için sonuç istenir: karşılanıyor (kanıtıyla), bulgu var, uygulanamaz ya da incelenemedi (nedeniyle).

## 4. Raporu yaz

`docs/security/audit-YYYY-AA-GG.md` dosyasına:

- Kapsam: neler incelendi, neler incelenmedi.
- Özet: önem derecesine göre bulgu sayıları ve genel değerlendirme.
- Bulgular tablosu: kimlik, önem (Kritik, Yüksek, Orta, Düşük), konum, saldırı senaryosu, önerilen düzeltme, durum.
- Kontrol listesi sonuçları.
- Tehdit modelinde yapılması gereken güncellemeler.

## 5. Düzelt ve yeniden doğrula

- Kritik ve Yüksek bulguları hemen ele al: düzeltmeyi kendin yap; yalnız ayrı bir bağlam gerektiren büyük düzeltmeyi ilgili ajana ver (`gameplay-programmer`, `network-engineer`, `devops-release-engineer`, `ui-ux-designer`).
- Sızmış bir gizli bilgi bulunduysa silmek yetmez: iptal edilip yenilenmesi gerekir. Bunu kullanıcıya hemen ve açıkça bildir.
- Her düzeltmeden sonra `security-lead` ajanına yeniden doğrulat; mümkünse açığı sınayan kalıcı test `qa-lead` ile gerileme paketine eklenir.
- Orta ve Düşük bulguları iş listesine önceliğiyle ekle.

## 6. Kullanıcıya sun

Önce sonucu yaz: kaç bulgu, kaçı kapandı, ne açık kaldı. Sonra kullanıcıdan beklenen kararları listele.

- Kapatılmayan her bulgu için seçenek sun: şimdi düzelt, tarih vererek ertele ya da riski kabul et. Kabul edilen riskler gerekçesiyle `studio/STATE.md` dosyasına yazılır.
- Neyin incelenmediğini ve denetimin sınırlarını açıkça belirt. Gerçek parayla işlem yapan ya da geniş kitleye açılacak çevrimiçi oyunlarda yayın öncesi bağımsız bir güvenlik testi öner.
- "Güvenli" deme; incelenen kapsamda açık bulgu kalıp kalmadığını söyle.
