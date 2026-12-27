<div align="center">

# 🏢 Claude Code Game Studio Office

**An AI game studio for Claude Code, living inside a 3D office**<br>
**Claude Code için yapay zekâ oyun stüdyosu, canlı bir 3B ofisin içinde**

<sub>Unofficial community project, not affiliated with or endorsed by Anthropic. · Resmi olmayan bir topluluk projesidir; Anthropic ile bağlantısı yoktur.</sub>

![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4?logo=windows&logoColor=white)
![macOS and Linux](https://img.shields.io/badge/macOS%20%C2%B7%20Linux-experimental-lightgrey)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude%20Code-required-D97757)
![License](https://img.shields.io/badge/license-MIT-f5b544)

[🇬🇧 English](#-english) · [🇹🇷 Türkçe](#-türkçe)

<img src="docs/images/demo.gif" alt="Stüdyo Ofisi: departmanlara ayrılmış 3B ofis / the 3D office with its departments" width="100%">

</div>

---

## 🇹🇷 Türkçe

### ✨ Nedir?

İki parçadan oluşan tek bir proje:

- 🎮 **Oyun stüdyosu:** Claude Code'u bir oyun ekibine dönüştüren kurulum. Bir stüdyo direktörü, **21 uzman ajan**, **13 stüdyo komutu**, çalışma kuralları, aşama kapıları ve hazır araç kiti.
- 🏢 **Stüdyo Ofisi:** Bu ekibi 3B bir ofiste gösteren, **gerçek terminalleri içine gömülü** masaüstü uygulaması. Kim çalışıyor, ne yapıyor, kim senden onay bekliyor; bir bakışta görürsün.

### 🖼️ Ekranlar

| 🪪 Ajan kartı | 🖥️ Ofis ve terminal yan yana |
|---|---|
| <img src="docs/images/card.jpg" alt="Ajan kartı"> | <img src="docs/images/split.jpg" alt="Yan yana görünüm"> |

<img src="docs/images/team.jpg" alt="Ekip listesi ve canlı akış" width="100%">

#### 📋 Proje panosu

<img src="docs/images/board.jpg" alt="Proje panosu: aşama yolculuğu, bekleyen kararlar, riskler ve komut düğmeleri" width="100%">

### 🚀 Öne çıkanlar

| | |
|---|---|
| 🧑‍💻 **Canlı ofis** | Her ajanın bir masası var; kod yazarken, dosya okurken, araştırırken ya da onay beklerken görürsün. |
| ⌨️ **Gerçek terminal** | Her sekme `claude` çalıştıran bir PowerShell. Normal terminalde ne yapıyorsan burada da yaparsın; aynı anda birden çok proje yürütebilirsin. |
| 🪪 **Ajan kartı** | Ajana tıkla: ne işe yarar, şu an ne yapıyor, son hareketleri. Hazır görevlerden birini terminale yazdır; göndermek senin elinde. |
| 🎨 **Renkli oturumlar** | Tek stüdyo, her oturuma bir renk: hangi ajanın hangi iş için çalıştığı etikette, listede ve kartta görünür; bir renge tıklayınca ofis yalnız onu gösterir. |
| ▶️ **Oyna** | Oyunu tek tıkla kendi sekmesinde başlatır. Komutu ilk seferde sen onaylarsın; projede değil ofisin klasöründe saklanır. |
| 🖼️ **Albüm** | Oyundan pencere seçerek ya da telefondan görüntü sakla; yolculuğu sırayla gör. Görüntüler depoya girmez. |
| ⏳ **Sınır uyarısı** | 5 saatlik sınır %85'i, 7 günlük %90'ı geçince bir kez haber verir. |
| 🧾 **Ne değişti?** | İş bitince kısa bir rapor: düzenlenen dosyalar, son testin sonucu ve kimin çalıştığı. Yalnız dosya adı ve test sayısı kaydedilir; komutla değiştirilen dosyalar sayılmaz. |
| ❔ **Bu ne?** | `?` tuşu ekrandaki her düğmeyi çerçeveler; üstüne gelince ne yaptığını söyler, hiçbir şey çalışmaz. |
| 🧭 **İlk açılış turu** | Ofisi ilk kez açana her aracı kendi simgesiyle anlatır; `?` penceresinden yeniden izlenir. |
| 📋 **Proje panosu** | Oyunun hafızası tek bakışta: aşama yolculuğu ve kapılar, seni bekleyen kararlar, riskler, iş listesi, yayınlar, harcama. `P` tuşu, **Pano** düğmesi ya da duvardaki pano ile açılır; düğmeleri ilgili komutu terminale yazar. |
| 💡 **Fikir kutusu** | Stüdyo çalışırken aklına geleni yaz (`I` tuşu): projenin `studio/BACKLOG.md` dosyasına eklenir, çalışan oturum bölünmez. Hazır olunca **Konuş** ile oturuma taşırsın. |
| 🧪 **Test bulguları** | Oturum oyunu denerken bulduklarını görüntüsüyle `studio/TEST-FINDINGS.md` dosyasına yazar; sen de ekleyebilirsin. Açık, düzeltildi, sonra diye izlenir; tek düğmeyle düzelttirilir (`T` tuşu). |
| 📝 **İş sırası** | Fikir ya da bulguyu sıraya al; oturum boşa çıkınca ofis sıradakini önerir. Sen tıklamadan yazılmaz, hiçbir zaman kendiliğinden gönderilmez. |
| ☕ **Sen yokken** | Bir süre uzak kalınca ne bitti, kim seni bekliyor, kaç açık bulgu var, tek kartta. |
| 📊 **Kullanım geçmişi** | Panoda son 7 günün proje bazında süresi, oturum sayısı ve tahmini API karşılığı (abonelikte ayrıca ödenmez). |
| ✅ **Canlı görev listesi** | Claude'un yapılacaklar listesi ofisin üstünde ve duvardaki panoda: biten, süren, sırada olan. |
| 🎤 **Sesle yazma** | Mikrofon düğmesi Claude Code'un kendi `/voice` özelliğini kullanır (claude.ai girişi gerekir; ses yazıya çevrilmek için Anthropic'e gider). |
| 📱 **Telefondan devam** | Telefon düğmesi Claude Code'un `/rc` (Remote Control) özelliğini açar; aynı oturumu telefonundaki Claude uygulamasından sürdürürsün. Bağlıyken düğme yeşildir ve bağlantıyı keser. |
| 🖥️ **Android telefon paneli** | USB ile bağlı telefon: ekranı yansıt (izle ya da kontrol et), ekran görüntüsünü oturuma ekle (“şunu düzelt”), oynanışı kaydet, iki görüntüyü önce/sonra karşılaştır, pil ve sıcaklığı gör. `adb` gerekir; yansıtma ve kayıt için ücretsiz [scrcpy](https://github.com/Genymobile/scrcpy) (projeyle gelmez). |
| ↩️ **Geri alma** | Claude Code'un `/rewind` menüsünü açar; koda ve konuşmaya seçtiğin noktadan dönersin (komutla değişen dosyalar geri gelmez). |
| 🔔 **Sesli ve görsel uyarılar** | Bir oturum seni beklediğinde ya da işini bitirdiğinde bildirim ve kısa bir ses. 🔔 düğmesiyle sessize alınır. |
| ✅ **Kapı kontrol listesi** | Bulunduğun aşamanın çıkış ölçütleri panoda: hangisi karşılandı, kanıtı ne, hangi teslim dosyası eksik. |
| 📊 **Kullanım çubukları** | Her sekmede bağlam doluluğu, üstte 5 saatlik ve 7 günlük kullanım sınırın. |
| 🗂️ **Raporlar ve kararlar** | Kapı raporlarını ve karar kayıtlarını panodan okursun. |
| 🎉 **Kapı kutlaması** | Bir aşama kapısı onaylandığında ofis kutlar. |
| 🪧 **Senin tabelan** | Duvardaki neon yazıya tıkla, kendi stüdyonun adını yaz (en fazla 16 karakter). |
| 🔒 **Yerelde çalışır** | Sunucu yalnız `127.0.0.1` üzerinde dinler ve her açılışta yeni bir anahtar üretir. Ofisin kendisi dışarıya veri göndermez; tek dış bağlantı, açarsan, günde bir kez yeni sürüm numarasına bakmaktır. |

### 🎮 Örnek oyun: Lantern Keeper

Stüdyonun hızlı taslak aşamasında yapılmış küçük bir bulmaca: aynaları çevir, deniz fenerinin ışığını bütün fenerlere ulaştır. Bağımlılık ve görsel dosyası yok; on bölümün her birinin çözülebildiği testle kanıtlı. [`examples/lantern-keeper/index.html`](examples/lantern-keeper/index.html) dosyasını tarayıcıda aç. Proje hafızası [`studio/STATE.md`](examples/lantern-keeper/studio/STATE.md) içinde: henüz bir oyuncu onaylamadığı için kapısı **bekliyor** durumda.

<img src="docs/images/lantern-keeper.jpg" alt="Lantern Keeper: aynalarla fenerlere taşınan ışık" width="70%">

### 👥 Ekip

| Bölüm | Ajanlar |
|---|---|
| 🎯 Yönetim | Stüdyo Direktörü (ana oturum) · Yapımcı · Kreatif Direktör |
| 🧩 Tasarım | Oyun · Bölüm · Ekonomi · Anlatı · Arayüz tasarımcıları |
| 🛠️ Yazılım | Teknik Direktör · Oynanış · Motor ve Performans · Ağ ve Sunucu |
| 🎨 Sanat ve Ses | Sanat Direktörü · Teknik Sanatçı · Ses Direktörü |
| 🛡️ Kalite ve Güvenlik | Test · Güvenlik · Hukuk ve Uyumluluk |
| 📣 Yayın | Derleme ve Yayın · Canlı Operasyon · Yerelleştirme · Pazarlama |

Her ajanın nitelikleri ve çalışma biçimi [`studyo/agents/`](studyo/agents) klasöründedir.

### 🧭 Komutlar

| Komut | Ne yapar |
|---|---|
| `/studyo-ayar` | Çalışma ayarlarını sonuçlarıyla birlikte sorar; seçimi sen yaparsın |
| `/yeni-oyun` | Yeni oyunu araştırma ve oynanabilir hızlı taslakla başlatır |
| `/mevcut-oyun` | Süren bir projeyi stüdyo düzenine alır |
| `/asama-kapisi` | Aşamanın çıkış ölçütlerini denetler, onayına sunar |
| `/oyunu-dene` | Web oyununu tarayıcıda oynatıp masaüstü ve telefon görünümünü denetler |
| `/oyunu-paketle` | Oyunun paylaşılabilir temiz kopyasını (zip) çıkarır |
| `/rakip-analizi` | Pazarı ve rakipleri araştırır, strateji seçenekleri sunar |
| `/varlik` | 3B model, ses, müzik gibi varlıkları bulur ya da üretir, lisansını kaydeder |
| `/guvenlik-denetimi` | Tam güvenlik denetimi yapar |
| `/yayin-kontrol` | Sürüm yayına hazır mı, denetler |
| `/proje-degerlendirme` | Projeden ders çıkarır, deneyime ekler |
| `/derin-dusun` | Zor karar için direktörü daha güçlü modele yükseltir |
| `/deneyim-paylas` | Biriken deneyimi kişisel bilgilerden arındırıp paketler |

### 📦 Kurulum

**Gerekenler:** Windows 10 ya da 11 (macOS ve Linux deneysel) · [Node.js](https://nodejs.org) 22+ · [Claude Code](https://code.claude.com) (kendi aboneliğin ya da API anahtarınla) · Chrome ya da Edge

**Claude Code içinden** (`git` gerekir; kurulumdan önce ne yapacağını söyleyip onayını ister):

```text
/plugin marketplace add Arheky/claude-code-game-studio-office
/plugin install game-studio-office@arheky
/game-studio-office:setup
```

**Ya da elle:**

```powershell
git clone https://github.com/Arheky/claude-code-game-studio-office.git
cd claude-code-game-studio-office
powershell -ExecutionPolicy Bypass -File .\kur.ps1
```

Kurulum betiği:

1. Stüdyoyu `~/.claude/` altına kurar (değişen dosyaların yedeğini `~/.claude/backups/` altına alır).
2. Uygulamanın paketlerini indirir (`npm ci`).
3. Ofisin kancalarını `~/.claude/settings.json` dosyasına ekler (ilk hâli yedeklenir).
4. Masaüstüne **Stüdyo Ofisi** kısayolunu koyar.

**Dil:** kurulum başta Türkçe mi İngilizce mi diye sorar (`-Lang tr` ya da `-Lang en` ile de verilir). Arayüz, ajanlar, kurallar, komutlar ve kit belgeleri o dilde kurulur. Değiştirmek için betiği diğer dille yeniden çalıştır.

**macOS / Linux (deneysel):** aynı depoyu indirip `bash kur.sh` çalıştır. Linux'ta terminal kütüphanesi derlenir (Ubuntu: `sudo apt install build-essential python3`).

> 💡 Yalnız stüdyoyu (ofis olmadan) kurmak için [`studyo/KURULUM.md`](studyo/KURULUM.md).

### 🔄 Güncelleme

Ofis kendiliğinden güncellenmez. İstersen yeni sürüm çıkınca haber verir: ilk açılışta bir kez sorar, varsayılan kapalıdır. Açıkken günde bir kez GitHub'dan yalnız sürüm numarasına bakar (GitHub IP adresini görür). Depoda **Watch → Custom → Releases** ile de bildirim alabilirsin. Güncellemeden önce ofisi kapat.

| Nasıl kurduysan | Güncellemek için |
|---|---|
| Claude Code eklentisiyle | `/plugin` → **Installed** → eklentiyi seç → **Update now**, sonra `/reload-plugins` ve yeniden `/game-studio-office:setup` |
| `git clone` ile | proje klasöründe `git pull`, sonra `kur.ps1` (macOS / Linux: `bash kur.sh`) |
| ZIP ile | yeni ZIP'i aç ve içindeki kurulum betiğini çalıştır |

Kişisel ayar ve tercihlerin korunur, oyun projelerine dokunulmaz. Aynı adlı ajan ve komutların üzerine yazılır; eskileri `~/.claude/backups/` altında kalır.

### 🕹️ Kullanım

1. Masaüstündeki **Stüdyo Ofisi** kısayolunu aç.
2. **Projeler:** ofis, bu klasörün yanındaki (aynı üst klasördeki) `studio/STATE.md` içeren projeleri listeler. Başka bir ana klasör için `STUDIO_OFFICE_ROOT` ortam değişkenini kullan.
3. Bir proje kartına tıkla ya da **Yeni oturum** ile yeni oyun klasörü aç, ardından `/yeni-oyun` yaz.
4. Görünümler: **Ofis**, **Yan yana**, **Terminal**. Sekmeler arasında `Alt + 1…9`; tüm kısayollar `?` düğmesinde.

**Kancaları kaldırmak için:** `node tools/install-hooks.mjs --remove`

### 🔐 Gizlilik

Kancalar, ofisi canlandırmak için `~/.claude/studyo-ofisi/` altında yerel bir kayıt tutar: olay, ajan türü, araç adı, proje klasörünün adı ve adım başına kısa bir satır (dosya adı ya da adım açıklaması). Test koşularından yalnız geçen ve kalan sayısı tutulur, çıktı tutulmaz. Komutlar, arama metinleri, isteklerin ve yanıtlar kaydedilmez. Kapatmak için `STUDIO_OFFICE_DETAIL=0`. Ayrıca kullanım geçmişi (proje bazında süre, tahmini maliyet ve satır sayısı, 90 gün), “Sen yokken” günlüğü, albüm görüntüleri ve oyun başlatma komutları aynı klasörde durur; fikir ve bulgular projenin kendi `studio/` klasörüne yazılır. Ayrıntı: [`docs/threat-model.md`](docs/threat-model.md).

### ℹ️ Bilmen gerekenler

- Arayüz, ajanlar ve komutlar **Türkçe ya da İngilizce** kurulur. İki dilde de dosya adlarının bir kısmı (ör. `ayarlar.md`, `studyo-kit/`) Türkçe kalır.
- Ofis uygulaması **Windows** üzerinde geliştirilip deneniyor; macOS ve Linux desteği deneyseldir.
- Kullanım çubukları Claude Code'un durum satırından gelir. 5 saatlik ve 7 günlük sınırlar yalnız Claude aboneliğinde, ilk yanıttan sonra görünür. Kendi durum satırın çalışmaya devam eder; kapatmak için `STUDIO_OFFICE_USAGE=0`.
- Ajan hafızaları boş gelir; ekip deneyimini senin projelerinde biriktirir.
- İlk oturumda `/studyo-ayar` sana sorar: para ve kurulum onayı, push, silme, telefon testi, aynı anda kaç ajan, rakip adları, araştırma. Her seçeneğin sonucu yazılıdır; seçmediklerinde en temkinli davranış uygulanır.
- Kişisel tercih dosyası boş gelir: kendi tercihlerini `~/.claude/studyo-kurallari/tercihler.md` dosyasına yaz.
- Ajanlar Claude kullanım hakkından harcar.

---

## 🇬🇧 English

### ✨ What is it?

One project made of two parts:

- 🎮 **The game studio:** a setup that turns Claude Code into a game team. A studio director, **21 specialist agents**, **13 studio commands**, working rules, stage gates and a ready-made toolkit.
- 🏢 **Studio Office:** a desktop app that shows this team in a 3D office, **with real terminals built in**. See at a glance who is working, on what, and who is waiting for your approval.

### 🖼️ Screens

| 🪪 Agent card | 🖥️ Office and terminal side by side |
|---|---|
| <img src="docs/images/en/card.jpg" alt="Agent card"> | <img src="docs/images/en/split.jpg" alt="Side by side view"> |

<img src="docs/images/en/team.jpg" alt="Team list and live activity" width="100%">

#### 📋 Project board

<img src="docs/images/en/board.jpg" alt="Project board: stage journey, pending decisions, risks and command buttons" width="100%">

### 🚀 Highlights

| | |
|---|---|
| 🧑‍💻 **Living office** | Every agent has a desk; watch them write code, read files, research or wait for you. |
| ⌨️ **Real terminals** | Each tab is a PowerShell running `claude`. Everything you do in a normal terminal works here, with several projects side by side. |
| 🪪 **Agent cards** | Click an agent to see what it is for, what it is doing and its recent steps. Have a ready-made task typed into the terminal; sending it is up to you. |
| 🎨 **Colour-coded sessions** | One studio, a colour per session: tags, list and card show which job each specialist is on; click a colour to see only that one. |
| ▶️ **Play** | Starts the game in its own tab with one click. You confirm the command the first time; it is kept in the office’s folder, not in the project. |
| 🖼️ **Album** | Keep pictures of the game, from a window you pick or from the phone, and see its journey in order. They never enter the repository. |
| ⏳ **Limit warning** | A single word when the 5-hour limit passes 85% or the 7-day one 90%. |
| 🧾 **What changed?** | After a job, a short report: edited files, the result of the last test run and who worked. Only file names and test counts are stored; files changed by commands are not counted. |
| ❔ **What is this?** | The `?` key outlines every button on screen; point at one to learn what it does, nothing runs. |
| 🧭 **First-run tour** | Names every tool, with its icon, to whoever opens the office for the first time; replay it from the `?` window. |
| 📋 **Project board** | The game's memory at a glance: stage journey and gates, decisions waiting for you, risks, backlog, releases, spending. Opens with `P`, the **Board** button or the board on the wall; its buttons type the matching command into the terminal. |
| 💡 **Idea box** | Note what occurs to you while the studio works (key `I`): it is appended to the project's `studio/BACKLOG.md` without interrupting the running session. Press **Discuss** to bring it into a session when you are ready. |
| 🧪 **Test findings** | While trying the game a session writes what it finds, with pictures, to `studio/TEST-FINDINGS.md`; you can add your own. Tracked as open, fixed or later, and fixed with one button (key `T`). |
| 📝 **Work queue** | Queue an idea or a finding; when the session is free the office offers the next one. Nothing is typed without your click, and nothing is ever sent by itself. |
| ☕ **While you were away** | After a while away: what finished, who is waiting for you, how many findings are open. |
| 📊 **Usage history** | On the board, the last 7 days per project: time, sessions and an API-price estimate (nothing extra is paid on a subscription). |
| ✅ **Live task list** | Claude's to-do list over the office and on the wall board: done, in progress, next. |
| 🎤 **Voice typing** | The microphone button uses Claude Code's own `/voice` (needs a claude.ai sign-in; audio goes to Anthropic to be transcribed). |
| 📱 **Continue on your phone** | The phone button starts Claude Code's `/rc` (Remote Control); carry on with the same session in the Claude app. While connected the button is green and disconnects. |
| 🖥️ **Android phone panel** | For the phone on USB: mirror it (watch or control), add a screenshot to the session ("fix this"), record gameplay, compare two pictures before/after, see battery and temperature. Needs `adb`; mirroring and recording need the free [scrcpy](https://github.com/Genymobile/scrcpy) (not bundled). |
| ↩️ **Rewind** | Opens Claude Code's `/rewind` menu; return code and conversation to a point you pick (files changed by shell commands do not come back). |
| 🔔 **Sound and visual alerts** | A notification and a short chime when a session needs you or has finished. Mute with the 🔔 button. |
| ✅ **Gate checklist** | The exit criteria of your current stage on the board: what is met, the evidence, which deliverable is missing. |
| 📊 **Usage meters** | Context fill on every tab, your 5-hour and 7-day limits at the top. |
| 🗂️ **Reports and decisions** | Read gate reports and decision records from the board. |
| 🎉 **Gate celebration** | The office celebrates when a stage gate is approved. |
| 🪧 **Your own sign** | Click the neon sign on the wall and write your studio's name (up to 16 characters). |
| 🔒 **Runs locally** | The server listens on `127.0.0.1` only and creates a new key at every start. The office itself sends no data out; its one outside connection, if you turn it on, is a daily look at the latest version number. |

### 🎮 Sample game: Lantern Keeper

A small puzzle made at the studio's quick-draft stage: turn mirrors to carry a lighthouse beam to every lantern. No dependencies and no asset files; a test proves all ten levels can be solved. Open [`examples/lantern-keeper/index.html`](examples/lantern-keeper/index.html) in a browser. Its project memory is in [`studio/STATE.md`](examples/lantern-keeper/studio/STATE.md): the gate still reads **waiting**, because no player has approved it yet.

<img src="docs/images/lantern-keeper.jpg" alt="Lantern Keeper: light carried to the lanterns by mirrors" width="70%">

### 👥 The team

| Department | Agents |
|---|---|
| 🎯 Leadership | Studio Director (main session) · Producer · Creative Director |
| 🧩 Design | Game · Level · Economy · Narrative · UI/UX designers |
| 🛠️ Engineering | Technical Director · Gameplay · Engine & Performance · Network & Backend |
| 🎨 Art & Audio | Art Director · Technical Artist · Audio Director |
| 🛡️ Quality & Security | QA · Security · Legal & Compliance |
| 📣 Publishing | Build & Release · Live Ops · Localization · Marketing |

Each agent's skills and way of working live in [`studyo/en/agents/`](studyo/en/agents).

### 🧭 Commands

| Command | What it does |
|---|---|
| `/studio-settings` | Asks for your working settings, with the consequences of each choice |
| `/new-game` | Starts a new game with research and a playable quick draft |
| `/existing-game` | Brings an existing project into the studio workflow |
| `/stage-gate` | Checks the exit criteria of a stage and asks for your approval |
| `/playtest` | Plays a web game in a browser and checks the desktop and phone views |
| `/package-game` | Makes a clean, shareable copy (zip) of the game |
| `/competitor-analysis` | Researches the market and competitors, offers strategy options |
| `/asset` | Finds or makes assets (3D, sound, music) and records their licences |
| `/security-audit` | Runs a full security audit |
| `/release-check` | Checks whether a build is ready to release |
| `/retrospective` | Draws lessons from a project and keeps them |
| `/deep-think` | Moves the director to a stronger model for a hard call |
| `/share-experience` | Packages collected experience with personal data removed |

### 📦 Installation

**You need:** Windows 10 or 11 (macOS and Linux experimental) · [Node.js](https://nodejs.org) 22+ · [Claude Code](https://code.claude.com) (with your own subscription or API key) · Chrome or Edge

**From inside Claude Code** (needs `git`; it says what it will do and asks first):

```text
/plugin marketplace add Arheky/claude-code-game-studio-office
/plugin install game-studio-office@arheky
/game-studio-office:setup
```

**Or by hand:**

```powershell
git clone https://github.com/Arheky/claude-code-game-studio-office.git
cd claude-code-game-studio-office
powershell -ExecutionPolicy Bypass -File .\kur.ps1
```

The installer:

1. Installs the studio under `~/.claude/` (files it changes are backed up in `~/.claude/backups/`).
2. Downloads the app's packages (`npm ci`).
3. Adds the office hooks to `~/.claude/settings.json` (the original is backed up).
4. Puts a **Studio Office** shortcut on your desktop.

**Language:** the installer first asks Turkish or English (or pass `-Lang tr` / `-Lang en`). The interface, agents, rules, commands and kit documents are installed in that language. To switch, run the installer again with the other one.

**macOS / Linux (experimental):** clone the same repository and run `bash kur.sh`. On Linux the terminal library is compiled (Ubuntu: `sudo apt install build-essential python3`).

> 💡 To install the studio only (without the office), see [`studyo/en/INSTALL.md`](studyo/en/INSTALL.md).

### 🔄 Updating

The office does not update itself. It can tell you when a new version is out: it asks once, and it is off unless you say yes. When on, it looks up only the version number on GitHub once a day (GitHub sees your IP address). You can also choose **Watch → Custom → Releases** on the repository. Close the office before updating.

| How you installed it | To update |
|---|---|
| As a Claude Code plugin | `/plugin` → **Installed** → pick the plugin → **Update now**, then `/reload-plugins` and run `/game-studio-office:setup` again |
| With `git clone` | `git pull` in the project folder, then `kur.ps1` (macOS / Linux: `bash kur.sh`) |
| From a ZIP | unpack the new ZIP and run its installer |

Your own settings and preferences are kept and game projects are not touched. Agents and commands with the same name are overwritten; the old ones stay in `~/.claude/backups/`.

### 🕹️ Usage

1. Open the **Studio Office** desktop shortcut.
2. **Projects:** the office lists the folders next to this one (same parent folder) that contain `studio/STATE.md`. Set `STUDIO_OFFICE_ROOT` to use another parent folder.
3. Click a project card, or choose **New session** to create a game folder, then type `/new-game`.
4. Views: **Office**, **Side by side**, **Terminal**. `Alt + 1…9` switches tabs; the `?` button lists all shortcuts.

**Remove the hooks:** `node tools/install-hooks.mjs --remove`

### 🔐 Privacy

To animate the office, the hooks keep a local log under `~/.claude/studyo-ofisi/`: event, agent type, tool name, project folder name and one short line per step (file name or step description). Of a test run only the number of passed and failed tests is kept, never the output. Commands, search text, your prompts and the answers are not stored. Turn the line off with `STUDIO_OFFICE_DETAIL=0`. The usage history (time, estimated cost and line counts per project, 90 days), the “while you were away” journal, album pictures and start commands stay in the same folder; ideas and findings are written to the project’s own `studio/` folder. See [`docs/threat-model.md`](docs/threat-model.md).

### ℹ️ Good to know

- Interface, agents and commands come in **English or Turkish**. A few file names stay Turkish in both (such as `ayarlar.md` for settings, `studyo-kit/` for the toolkit).
- The office app is developed and tried on **Windows**; macOS and Linux support is experimental.
- The usage meters come from Claude Code's status line. The 5-hour and 7-day limits show on a Claude subscription only, after the first answer. Your own status line keeps working; turn the meters off with `STUDIO_OFFICE_USAGE=0`.
- Agent memories start empty; the team gathers experience on your projects.
- On first use `/studio-settings` asks you about spending and installs, pushing, deleting, phone testing, how many agents run at once, competitor names and research. Each choice states its consequences; anything you skip keeps the most cautious behaviour.
- The preferences file ships empty: write your own in `~/.claude/studyo-kurallari/tercihler.md`.
- Agents use your Claude usage allowance.

---

## 📄 Lisans · License

[MIT](LICENSE). Üçüncü taraf içerikler kendi lisanslarıyla gelir · Third-party content keeps its own licences:
🧍 [Microsoft Rocketbox](studio/licenses/rocketbox-LICENSE.md) (MIT) · 🧊 [three.js](studio/licenses/three-LICENSE.txt) (MIT) · 🧠 [`studyo/studyo-kit/vendor/`](studyo/studyo-kit/vendor) (Apache-2.0)
