---
name: deneyim-paylas
description: Stüdyonun biriktirdiği deneyimi (uzman ve direktör hafızaları, oyun kitapları, araç kiti) başka biriyle paylaşmak için kişisel bilgilerden arındırılmış bir paket hazırlar; asıl hafızaya dokunmaz. Yalnızca kullanıcı deneyimi bir arkadaşıyla ya da ekip arkadaşıyla paylaşmak istediğinde ya da /deneyim-paylas yazdığında kullan.
model: opus
---

# Deneyimi paylaşma

Stüdyo Direktörü olarak kullanıcının biriktirdiği deneyimi başka biriyle paylaşılabilir hâle getiriyorsun. Kullanıcının notu: $ARGUMENTS

Amaç: öğrenilmiş zanaat bilgisi gider (yöntemler, dersler, tuzaklar, oyun kitapları, hazır dosyalar), kullanıcıya özel olan kalır. Bütün işlemler bir kopya üzerinde yapılır; asıl hafıza dosyalarını bu komut içinde değiştirme.

## 1. Açıkla

Kullanıcıya kısaca söyle:

- **Paylaşılacaklar:** uzmanların ve direktörün öğrendiği yöntemler ve dersler, oyun kitapları, araç kitindeki dosyalar.
- **Paylaşılmayacaklar:** kullanıcının zevki, tercihleri, çalışma biçimi, bilgisayarındaki araçlar ve klasör yolları, kişi adları ve gizli bilgiler.
- **Ona sorulacak:** proje ve oyun adları kalsın mı, genelleştirilsin mi.

## 2. Kopyayı hazırla

Windows'ta `powershell -NoProfile -ExecutionPolicy Bypass -File "$HOME/.claude/studyo-araclar/paylasim.ps1" -Hazirla`, diğer sistemlerde `bash "$HOME/.claude/studyo-araclar/paylasim.sh" --hazirla` çalıştır. Betik kopyayı `~/.claude/studyo-paylasim` klasörüne alır, "Kişisel" başlıklı bölümleri, kisisel/user_ adlı dosyaları ve yedek (`.bak`) kopyalarını çıkarır; kişisel yol ya da e-posta kalan dosyaları listeler (3. adımda hepsini temizle). Betik yoksa kullanıcıya stüdyo kurulumunu yenilemesini öner.

## 3. Kopyayı gözden geçir

Kopyadaki bütün `.md` dosyalarını ve kit dizinini oku. Yalnızca kopyada düzelt:

- **Kişisel olduğu hâlde Kişisel başlığı altında olmayan maddeler:** kullanıcının zevki, tercihleri, çalışma biçimi, bilgisayarındaki araçlar. Çıkar.
- **Mutlak dosya yolları:** kullanıcı adı ya da bilgisayara özgü klasör içeren yollar. Genelleştir (örneğin "proje klasörü", "Blender kurulum klasörü") ya da çıkar.
- **Kişi adları, e-posta adresleri, hesap bilgileri:** çıkar.
- **Gizli bilgiye benzeyen her şey** (anahtar, belirteç, şifre): çıkar ve kullanıcıya ayrıca bildir, çünkü asıl hafızada da olmamalıydı.
- **Proje ve oyun adları:** kullanıcının yanıtına göre bırak ya da "önceki mobil oyun" gibi genelleştir.
- **Kit dosyaları:** gizli bilgi, projeye özgü ad ve ayar içermemeli; içeren dosyayı çıkar ve `INDEX.md` satırını sil.

Asıl hafızada Kişisel başlığı dışında kalmış kişisel maddeler bulduysan, kullanıcıya bunları asıl hafızada Kişisel başlığının altına taşımayı öner; onay verirse taşı. Böylece sonraki paylaşımlar daha temiz olur.

## 4. Özet ve onay

Kullanıcıya göster:

- Kaç uzman notu, kaç oyun kitabı, kaç kit dosyası paylaşılacak.
- Neler çıkarıldı ya da genelleştirildi, örnekleriyle.
- Gizli bilgi bulunduysa nerede bulunduğu.

Açık onayını bekle. İsterse paylaşılacak dosyaları kendisi de açıp okuyabilir.

## 5. Paketle

Onaydan sonra Windows'ta `... paylasim.ps1 -Paketle`, diğer sistemlerde `... paylasim.sh --paketle` çalıştır. Varsayılan hedef masaüstüdür; kullanıcı başka bir klasör isterse Windows'ta `-Hedef "klasör"`, diğerlerinde `--paketle "klasör"` ile ver. Betik paketin yolunu yazar ve geçici kopyayı siler.

## 6. Kullanıcıya ne göndereceğini söyle

- **İki şey gider:** stüdyonun deposu (ya da kurulum zip'i) ve bu paylaşım paketi.
- **Arkadaşın yapacağı:** stüdyo deposunu indirir ya da zip'ini çıkarır, Windows'ta `powershell -ExecutionPolicy Bypass -File .\studyo\kur.ps1 -GeriYukle -Yedek "<paylaşım paketinin yolu>"` (macOS ve Linux'ta `bash studyo/kur.sh --geri-yukle "<paket>"`) çalıştırır, Claude Code'da `/model` ile modelini seçer (öneri: Sonnet).
- **Arkadaşın stüdyosu zaten deneyim biriktirdiyse:** aynı adlı notların üzerine yazılır. Betik öncesinde mevcut deneyimin yedeğini `~/.claude/backups/` altına alır; istersen kendi direktöründen iki deneyimi birleştirmesini isteyebilir.
- **Kurallar da gider:** stüdyonun kuralları (karar protokolü, model profilleri) kurulum zip'iyle birlikte gider; arkadaşın kendi ihtiyacına göre değiştirebilir.
- **Tür farkı:** deneyim kullanıcının yaptığı oyun türlerinden gelir; arkadaşının türü farklıysa bir kısmı doğrudan işe yaramayabilir.
