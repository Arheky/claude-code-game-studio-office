<div align="center">

# 🏢 Claude Code Game Studio · Studio Office

**An AI game studio for Claude Code, living inside a 3D office**<br>
**Claude Code için yapay zekâ oyun stüdyosu, canlı bir 3B ofisin içinde**

<sub>Unofficial community project, not affiliated with or endorsed by Anthropic. · Resmi olmayan bir topluluk projesidir; Anthropic ile bağlantısı yoktur.</sub>

![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4?logo=windows&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude%20Code-required-D97757)
![License](https://img.shields.io/badge/license-MIT-f5b544)

[🇬🇧 English](#-english) · [🇹🇷 Türkçe](#-türkçe)

<img src="docs/images/office.jpg" alt="Stüdyo Ofisi: departmanlara ayrılmış 3B ofis / the 3D office with its departments" width="100%">

</div>

---

## 🇹🇷 Türkçe

### ✨ Nedir?

İki parçadan oluşan tek bir proje:

- 🎮 **Oyun stüdyosu:** Claude Code'u bir oyun ekibine dönüştüren kurulum. Bir stüdyo direktörü, **21 uzman ajan**, **11 stüdyo komutu**, çalışma kuralları, aşama kapıları ve hazır araç kiti.
- 🏢 **Stüdyo Ofisi:** Bu ekibi 3B bir ofiste gösteren, **gerçek terminalleri içine gömülü** masaüstü uygulaması. Kim çalışıyor, ne yapıyor, kim senden onay bekliyor; bir bakışta görürsün.

### 🖼️ Ekranlar

| 🪪 Ajan kartı | 🖥️ Ofis ve terminal yan yana |
|---|---|
| <img src="docs/images/card.jpg" alt="Ajan kartı"> | <img src="docs/images/split.jpg" alt="Yan yana görünüm"> |

<img src="docs/images/team.jpg" alt="Ekip listesi ve canlı akış" width="100%">

### 🚀 Öne çıkanlar

| | |
|---|---|
| 🧑‍💻 **Canlı ofis** | Her ajanın bir masası var; kod yazarken, dosya okurken, araştırırken ya da onay beklerken görürsün. |
| ⌨️ **Gerçek terminal** | Her sekme `claude` çalıştıran bir PowerShell. Normal terminalde ne yapıyorsan burada da yaparsın; aynı anda birden çok proje yürütebilirsin. |
| 🪪 **Ajan kartı** | Ajana tıkla: ne işe yarar, şu an ne yapıyor, son hareketleri. Hazır görevlerden birini terminale yazdır; göndermek senin elinde. |
| 🔔 **Bildirimler** | Bir oturum seni beklediğinde ya da işini bitirdiğinde haber verir. |
| 🪧 **Senin tabelan** | Duvardaki neon yazıya tıkla, kendi stüdyonun adını yaz (en fazla 16 karakter). |
| 🔒 **Yerelde çalışır** | Sunucu yalnız `127.0.0.1` üzerinde dinler ve her açılışta yeni bir anahtar üretir. Ofisin kendisi dışarıya veri göndermez. |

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
| `/rakip-analizi` | Pazarı ve rakipleri araştırır, strateji seçenekleri sunar |
| `/varlik` | 3B model, ses, müzik gibi varlıkları bulur ya da üretir, lisansını kaydeder |
| `/guvenlik-denetimi` | Tam güvenlik denetimi yapar |
| `/yayin-kontrol` | Sürüm yayına hazır mı, denetler |
| `/proje-degerlendirme` | Projeden ders çıkarır, deneyime ekler |
| `/derin-dusun` | Zor karar için direktörü daha güçlü modele yükseltir |
| `/deneyim-paylas` | Biriken deneyimi kişisel bilgilerden arındırıp paketler |

### 📦 Kurulum

**Gerekenler:** Windows 10 ya da 11 · [Node.js](https://nodejs.org) 22+ · [Claude Code](https://code.claude.com) (kendi aboneliğin ya da API anahtarınla) · Chrome ya da Edge

```powershell
git clone https://github.com/Arheky/claude-code-game-studio.git
cd claude-code-game-studio
powershell -ExecutionPolicy Bypass -File .\kur.ps1
```

Kurulum betiği:

1. Stüdyoyu `~/.claude/` altına kurar (değişen dosyaların yedeğini `~/.claude/backups/` altına alır).
2. Uygulamanın paketlerini indirir (`npm ci`).
3. Ofisin kancalarını `~/.claude/settings.json` dosyasına ekler (ilk hâli yedeklenir).
4. Masaüstüne **Stüdyo Ofisi** kısayolunu koyar.

**Dil:** kurulum başta Türkçe mi İngilizce mi diye sorar (`-Lang tr` ya da `-Lang en` ile de verilir). Arayüz, ajanlar, kurallar, komutlar ve kit belgeleri o dilde kurulur. Değiştirmek için betiği diğer dille yeniden çalıştır.

> 💡 Yalnız stüdyoyu (ofis olmadan, macOS ve Linux dahil) kurmak için [`studyo/KURULUM.md`](studyo/KURULUM.md).

### 🕹️ Kullanım

1. Masaüstündeki **Stüdyo Ofisi** kısayolunu aç.
2. **Projeler:** ofis, bu klasörün yanındaki (aynı üst klasördeki) `studio/STATE.md` içeren projeleri listeler. Başka bir ana klasör için `STUDIO_OFFICE_ROOT` ortam değişkenini kullan.
3. Bir proje kartına tıkla ya da **Yeni oturum** ile yeni oyun klasörü aç, ardından `/yeni-oyun` yaz.
4. Görünümler: **Ofis**, **Yan yana**, **Terminal**. Sekmeler arasında `Alt + 1…9`; tüm kısayollar `?` düğmesinde.

**Kancaları kaldırmak için:** `node tools/install-hooks.mjs --remove`

### 🔐 Gizlilik

Kancalar, ofisi canlandırmak için `~/.claude/studyo-ofisi/` altında yerel bir kayıt tutar: olay, ajan türü, araç adı, proje klasörünün adı ve adım başına kısa bir satır (dosya adı ya da adım açıklaması). Komutlar, arama metinleri, isteklerin ve yanıtlar kaydedilmez. Kapatmak için `STUDIO_OFFICE_DETAIL=0`. Ayrıntı: [`docs/threat-model.md`](docs/threat-model.md).

### ℹ️ Bilmen gerekenler

- Arayüz, ajanlar ve komutlar **Türkçe ya da İngilizce** kurulur. İki dilde de dosya adlarının bir kısmı (ör. `ayarlar.md`, `studyo-kit/`) Türkçe kalır.
- Ofis uygulaması **Windows** içindir.
- Ajan hafızaları boş gelir; ekip deneyimini senin projelerinde biriktirir.
- İlk oturumda `/studyo-ayar` sana sorar: para ve kurulum onayı, push, silme, telefon testi, aynı anda kaç ajan, rakip adları, araştırma. Her seçeneğin sonucu yazılıdır; seçmediklerinde en temkinli davranış uygulanır.
- Kişisel tercih dosyası boş gelir: kendi tercihlerini `~/.claude/studyo-kurallari/tercihler.md` dosyasına yaz.
- Ajanlar Claude kullanım hakkından harcar.

---

## 🇬🇧 English

### ✨ What is it?

One project made of two parts:

- 🎮 **The game studio:** a setup that turns Claude Code into a game team. A studio director, **21 specialist agents**, **11 studio commands**, working rules, stage gates and a ready-made toolkit.
- 🏢 **Studio Office:** a desktop app that shows this team in a 3D office, **with real terminals built in**. See at a glance who is working, on what, and who is waiting for your approval.

### 🖼️ Screens

| 🪪 Agent card | 🖥️ Office and terminal side by side |
|---|---|
| <img src="docs/images/en/card.jpg" alt="Agent card"> | <img src="docs/images/en/split.jpg" alt="Side by side view"> |

<img src="docs/images/en/team.jpg" alt="Team list and live activity" width="100%">

### 🚀 Highlights

| | |
|---|---|
| 🧑‍💻 **Living office** | Every agent has a desk; watch them write code, read files, research or wait for you. |
| ⌨️ **Real terminals** | Each tab is a PowerShell running `claude`. Everything you do in a normal terminal works here, with several projects side by side. |
| 🪪 **Agent cards** | Click an agent to see what it is for, what it is doing and its recent steps. Have a ready-made task typed into the terminal; sending it is up to you. |
| 🔔 **Notifications** | Tells you when a session needs you or has finished. |
| 🪧 **Your own sign** | Click the neon sign on the wall and write your studio's name (up to 16 characters). |
| 🔒 **Runs locally** | The server listens on `127.0.0.1` only and creates a new key at every start. The office itself sends no data out. |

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
| `/competitor-analysis` | Researches the market and competitors, offers strategy options |
| `/asset` | Finds or makes assets (3D, sound, music) and records their licences |
| `/security-audit` | Runs a full security audit |
| `/release-check` | Checks whether a build is ready to release |
| `/retrospective` | Draws lessons from a project and keeps them |
| `/deep-think` | Moves the director to a stronger model for a hard call |
| `/share-experience` | Packages collected experience with personal data removed |

### 📦 Installation

**You need:** Windows 10 or 11 · [Node.js](https://nodejs.org) 22+ · [Claude Code](https://code.claude.com) (with your own subscription or API key) · Chrome or Edge

```powershell
git clone https://github.com/Arheky/claude-code-game-studio.git
cd claude-code-game-studio
powershell -ExecutionPolicy Bypass -File .\kur.ps1
```

The installer:

1. Installs the studio under `~/.claude/` (files it changes are backed up in `~/.claude/backups/`).
2. Downloads the app's packages (`npm ci`).
3. Adds the office hooks to `~/.claude/settings.json` (the original is backed up).
4. Puts a **Studio Office** shortcut on your desktop.

**Language:** the installer first asks Turkish or English (or pass `-Lang tr` / `-Lang en`). The interface, agents, rules, commands and kit documents are installed in that language. To switch, run the installer again with the other one.

> 💡 To install the studio only (without the office, also on macOS and Linux), see [`studyo/en/INSTALL.md`](studyo/en/INSTALL.md).

### 🕹️ Usage

1. Open the **Studio Office** desktop shortcut.
2. **Projects:** the office lists the folders next to this one (same parent folder) that contain `studio/STATE.md`. Set `STUDIO_OFFICE_ROOT` to use another parent folder.
3. Click a project card, or choose **New session** to create a game folder, then type `/new-game`.
4. Views: **Office**, **Side by side**, **Terminal**. `Alt + 1…9` switches tabs; the `?` button lists all shortcuts.

**Remove the hooks:** `node tools/install-hooks.mjs --remove`

### 🔐 Privacy

To animate the office, the hooks keep a local log under `~/.claude/studyo-ofisi/`: event, agent type, tool name, project folder name and one short line per step (file name or step description). Commands, search text, your prompts and the answers are not stored. Turn the line off with `STUDIO_OFFICE_DETAIL=0`. See [`docs/threat-model.md`](docs/threat-model.md).

### ℹ️ Good to know

- Interface, agents and commands come in **English or Turkish**. A few file names stay Turkish in both (such as `ayarlar.md` for settings, `studyo-kit/` for the toolkit).
- The office app is **Windows** only.
- Agent memories start empty; the team gathers experience on your projects.
- On first use `/studio-settings` asks you about spending and installs, pushing, deleting, phone testing, how many agents run at once, competitor names and research. Each choice states its consequences; anything you skip keeps the most cautious behaviour.
- The preferences file ships empty: write your own in `~/.claude/studyo-kurallari/tercihler.md`.
- Agents use your Claude usage allowance.

---

## 📄 Lisans · License

[MIT](LICENSE). Üçüncü taraf içerikler kendi lisanslarıyla gelir · Third-party content keeps its own licences:
🧍 [Microsoft Rocketbox](studio/licenses/rocketbox-LICENSE.md) (MIT) · 🧊 [three.js](studio/licenses/three-LICENSE.txt) (MIT) · 🧠 [`studyo/studyo-kit/vendor/`](studyo/studyo-kit/vendor) (Apache-2.0)
