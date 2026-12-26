import { L } from './i18n.js';
// What each desk is for, how to call that agent, and ready task openings. The text is only typed into the
// prompt, never sent: keep it on one line and free of digits, so it can do nothing by itself.
const AGENTS = { main: '', explore: 'Explore', web: 'general-purpose', helper: 'general-purpose' };

export const mention = id => { const a = AGENTS[id] ?? id; return a ? `@agent-${a} ` : ''; };

const TR = {
  main: ['İşi planlar, ekibe dağıtır ve sonucu sana getirir.', [
    ['Durumu özetle', 'Projenin durumunu özetle: nerede kaldık ve sırada ne var?'],
    ['Devam et', 'Kaldığımız yerden devam et.'],
    ['Yeni fikir', 'Yeni bir fikrim var, seçenekleriyle birlikte değerlendir: ']]],
  producer: ['Kapsam, iş listesi, takvim ve risk.', [
    ['Sırayı çıkar', 'İş listesini öncelik sırasına koy ve sıradaki üç işi öner.'],
    ['Riskler', 'Projedeki güncel riskleri ve önlemlerini çıkar.'],
    ['Kapsam etkisi', 'Şu isteğin kapsama etkisini değerlendir: ']]],
  'creative-director': ['Vizyon, ton ve bütünlük.', [
    ['Vizyona uyuyor mu', 'Şu fikir vizyona uyuyor mu, neyi güçlendirir: '],
    ['Bütünlük taraması', 'Tasarım, sanat, ses ve hikâye arasındaki tutarsızlıkları bul.'],
    ['Sütunlar', 'Tasarım sütunlarını gözden geçir ve keskinleştir.']]],
  'game-designer': ['Çekirdek döngü, mekanikler ve sistemler.', [
    ['Mekanik tasarla', 'Şu mekaniği tasarla ve tanımını yaz: '],
    ['Döngüyü incele', 'Çekirdek döngüyü incele, zayıf kalan yeri söyle ve çözüm öner.'],
    ['Sorun teşhisi', 'Oynanışta şu sorun var, nedenini bul: ']]],
  'level-designer': ['Bölüm yapısı, tempo ve zorluk.', [
    ['Bölüm tasarla', 'Yeni bir bölüm tasarla: '],
    ['Zorluk eğrisi', 'Zorluk eğrisini gözden geçir ve sıçramaları düzelt.'],
    ['İlk dakikalar', 'İlk oyun deneyimini incele ve öğreticiyi iyileştir.']]],
  'economy-designer': ['Kaynaklar, ilerleme ve denge.', [
    ['Denge kontrolü', 'Ekonomi dengesini kontrol et ve sorunlu eğrileri göster.'],
    ['Ödül takvimi', 'Ödül takvimini tasarla: '],
    ['Fiyatlandırma', 'Satın alma kataloğu ve fiyatlandırma için seçenek sun.']]],
  'narrative-designer': ['Hikâye, karakterler ve metinler.', [
    ['Metin yaz', 'Şu sahne için metin yaz: '],
    ['Ton denetimi', 'Oyun içi metinlerin tonunu gözden geçir.'],
    ['Karakter', 'Yeni bir karakter yarat: ']]],
  'ui-ux-designer': ['Ekran akışları, göstergeler ve erişilebilirlik.', [
    ['Ekran tasarla', 'Şu ekranı tasarla ve uygula: '],
    ['Akışı sadeleştir', 'Menü akışını incele ve sadeleştir.'],
    ['Erişilebilirlik', 'Erişilebilirlik açısından eksikleri bul ve gider.']]],
  'technical-director': ['Mimari, teknoloji ve teknik risk.', [
    ['Mimari inceleme', 'Mimariyi incele, teknik borcu ve riskleri sırala.'],
    ['Karar ver', 'Şu teknik karar için seçenekleri karşılaştır: '],
    ['Bütçeler', 'Performans ve boyut bütçelerini belirle ve denetle.']]],
  'gameplay-programmer': ['Mekanikler, oyun sistemleri ve testleri.', [
    ['Özellik kodla', 'Şu özelliği kodla ve testini yaz: '],
    ['Hata düzelt', 'Şu hatayı yeniden üret ve düzelt: '],
    ['Kodu sadeleştir', 'Oynanış kodunda tekrarı ve karmaşıklığı azalt.']]],
  'engine-programmer': ['Grafik, performans, bellek ve yükleme.', [
    ['Performans ölç', 'Performansı ölç, en pahalı yeri bul ve iyileştir.'],
    ['Yükleme süresi', 'Açılış ve yükleme süresini kısalt.'],
    ['Görsel efekt', 'Şu görsel efekti kodla: ']]],
  'network-engineer': ['Sunucu, hesap, kayıt ve ağ.', [
    ['Ağ sorunu', 'Şu ağ sorununu teşhis et: '],
    ['Sunucu tasarımı', 'Bu özellik için sunucu tarafını tasarla: '],
    ['Maliyet', 'Sunucu maliyetini tahmin et ve azaltma yollarını göster.']]],
  'art-director': ['Görsel stil, renk ve varlık standartları.', [
    ['Görünümü incele', 'Ekran görüntülerine bakıp görsel kusurları listele ve gider.'],
    ['Stil rehberi', 'Sanat rehberini güncelle.'],
    ['Varlık bul', 'Şu varlık için seçenek sun: ']]],
  'technical-artist': ['Model, doku, animasyon ve içe aktarma.', [
    ['Varlık üret', 'Şu varlığı üret ya da bul ve oyuna aktar: '],
    ['Yer tutucular', 'Yer tutucu kalan varlıkları bul ve değiştirmeyi öner.'],
    ['Animasyon', 'Şu animasyonu iyileştir: ']]],
  'audio-director': ['Efekt, müzik ve miks.', [
    ['Ses listesi', 'Eksik ses efektlerini ve müzikleri listele.'],
    ['Ses bağla', 'Şu olaya ses ekle: '],
    ['Miks', 'Ses düzeylerini dengele.']]],
  'qa-lead': ['Testler, hata avı ve çıkış ölçütleri.', [
    ['Testleri koş', 'Tüm testleri koş ve kalanları raporla.'],
    ['Hata avı', 'Şu özelliği zorla ve hataları bul: '],
    ['Yayına hazır mı', 'Bu sürüm yayına hazır mı, eksikleri sırala.']]],
  'security-lead': ['Tehdit modeli, güvenlik ve veri.', [
    ['Güvenlik incelemesi', 'Son değişiklikleri güvenlik açısından incele.'],
    ['Gizli bilgi taraması', 'Depoda gizli anahtar ve kişisel bilgi taraması yap.'],
    ['Tehdit modeli', 'Tehdit modelini güncelle.']]],
  'legal-compliance': ['Gizlilik, lisans ve mağaza kuralları.', [
    ['Lisans denetimi', 'Varlık ve kütüphane lisanslarını denetle.'],
    ['Gizlilik metni', 'Gizlilik politikası taslağını hazırla ya da güncelle.'],
    ['Mağaza kuralları', 'Mağaza politikalarına uymayan noktaları bul.']]],
  'devops-release-engineer': ['Derleme, sürüm ve yayın hattı.', [
    ['Derle', 'Güncel sürümü derle ve sorunları gider.'],
    ['Yayın planı', 'Yayın ve geri alma planını hazırla.'],
    ['Otomasyon', 'Derleme ve test adımlarını otomatikleştir.']]],
  'marketing-publishing': ['Konumlandırma, mağaza sayfası ve lansman.', [
    ['Mağaza metni', 'Mağaza sayfası metnini yaz.'],
    ['Rakipler', 'Rakipleri incele ve ayrışma noktalarımızı çıkar.'],
    ['Lansman', 'Lansman takvimi ve basın kiti hazırla.']]],
  'liveops-analyst': ['Ölçüm, analiz ve canlı etkinlikler.', [
    ['Ölçüm planı', 'Hangi olayları ölçmeliyiz, olay sözlüğünü yaz.'],
    ['Veriyi yorumla', 'Şu veriden tasarım kararı çıkar: '],
    ['Etkinlik', 'Canlı etkinlik takvimi öner.']]],
  'localization-lead': ['Çok dillilik, metin tabloları ve dil testi.', [
    ['Dil ekle', 'Şu dili ekle: '],
    ['Metin taraması', 'Koda gömülü kalmış metinleri bul ve tabloya taşı.'],
    ['Dil kalitesi', 'Çevirileri ve taşan metinleri denetle.']]],
  explore: ['Kod tabanında hızlı arama ve keşif.', [
    ['Kodda bul', 'Kod tabanında şunu bul: '],
    ['Yapıyı anlat', 'Projenin yapısını kısaca anlat.']]],
  web: ['Güncel bilgiyi web üzerinden araştırır.', [
    ['Araştır', 'Şunu web üzerinde araştır ve kaynaklarıyla özetle: '],
    ['Karşılaştır', 'Şu seçenekleri güncel kaynaklarla karşılaştır: ']]],
  helper: ['Genel amaçlı yardımcı.', [
    ['Görev', 'Şu işi yap: '],
    ['Çok adımlı iş', 'Şu işi adım adım yürüt ve sonunda özetle: ']]],
};

const EN = {
  main: ['Plans the work, hands it to the team and brings you the result.', [
    ['Sum up', 'Sum up the project: where did we stop and what is next?'],
    ['Continue', 'Continue where we left off.'],
    ['New idea', 'I have a new idea, weigh it with the options: ']]],
  producer: ['Scope, backlog, schedule and risk.', [
    ['Set the order', 'Order the backlog by priority and suggest the next three jobs.'],
    ['Risks', 'List the current project risks and how to counter them.'],
    ['Scope impact', 'Assess what this request does to the scope: ']]],
  'creative-director': ['Vision, tone and coherence.', [
    ['Does it fit', 'Does this idea fit the vision, and what does it strengthen: '],
    ['Coherence sweep', 'Find inconsistencies between design, art, audio and story.'],
    ['Pillars', 'Review and sharpen the design pillars.']]],
  'game-designer': ['Core loop, mechanics and systems.', [
    ['Design a mechanic', 'Design this mechanic and write its spec: '],
    ['Review the loop', 'Review the core loop, name the weak spot and propose a fix.'],
    ['Diagnose', 'There is this gameplay problem, find the cause: ']]],
  'level-designer': ['Level structure, pacing and difficulty.', [
    ['Design a level', 'Design a new level: '],
    ['Difficulty curve', 'Review the difficulty curve and fix the spikes.'],
    ['First minutes', 'Review the first-time experience and improve the tutorial.']]],
  'economy-designer': ['Resources, progression and balance.', [
    ['Balance check', 'Check the economy balance and show the problem curves.'],
    ['Reward schedule', 'Design the reward schedule: '],
    ['Pricing', 'Offer options for the purchase catalogue and pricing.']]],
  'narrative-designer': ['Story, characters and text.', [
    ['Write text', 'Write the text for this scene: '],
    ['Tone check', 'Review the tone of the in-game text.'],
    ['Character', 'Create a new character: ']]],
  'ui-ux-designer': ['Screen flows, HUD and accessibility.', [
    ['Design a screen', 'Design and build this screen: '],
    ['Simplify the flow', 'Review the menu flow and simplify it.'],
    ['Accessibility', 'Find and close the accessibility gaps.']]],
  'technical-director': ['Architecture, technology and technical risk.', [
    ['Architecture review', 'Review the architecture and rank technical debt and risks.'],
    ['Decide', 'Compare the options for this technical decision: '],
    ['Budgets', 'Set and check the performance and size budgets.']]],
  'gameplay-programmer': ['Mechanics, game systems and their tests.', [
    ['Build a feature', 'Build this feature and write its test: '],
    ['Fix a bug', 'Reproduce and fix this bug: '],
    ['Simplify code', 'Cut repetition and complexity in the gameplay code.']]],
  'engine-programmer': ['Graphics, performance, memory and loading.', [
    ['Measure', 'Measure performance, find the costliest spot and improve it.'],
    ['Load time', 'Shorten start-up and loading time.'],
    ['Visual effect', 'Code this visual effect: ']]],
  'network-engineer': ['Server, accounts, saves and networking.', [
    ['Network problem', 'Diagnose this network problem: '],
    ['Server design', 'Design the server side for this feature: '],
    ['Cost', 'Estimate the server cost and show ways to cut it.']]],
  'art-director': ['Visual style, colour and asset standards.', [
    ['Review the look', 'Look at screenshots, list the visual flaws and fix them.'],
    ['Style guide', 'Update the art guide.'],
    ['Find an asset', 'Offer options for this asset: ']]],
  'technical-artist': ['Models, textures, animation and import.', [
    ['Make an asset', 'Make or find this asset and import it: '],
    ['Placeholders', 'Find the remaining placeholders and propose replacements.'],
    ['Animation', 'Improve this animation: ']]],
  'audio-director': ['Effects, music and mix.', [
    ['Sound list', 'List the missing sound effects and music.'],
    ['Hook up sound', 'Add sound to this event: '],
    ['Mix', 'Balance the sound levels.']]],
  'qa-lead': ['Tests, bug hunting and exit criteria.', [
    ['Run tests', 'Run all tests and report the failures.'],
    ['Bug hunt', 'Push this feature hard and find the bugs: '],
    ['Ready to ship?', 'Is this build ready to release? List what is missing.']]],
  'security-lead': ['Threat model, security and data.', [
    ['Security review', 'Review the latest changes for security.'],
    ['Secret scan', 'Scan the repository for secret keys and personal data.'],
    ['Threat model', 'Update the threat model.']]],
  'legal-compliance': ['Privacy, licences and store rules.', [
    ['Licence check', 'Check the asset and library licences.'],
    ['Privacy text', 'Draft or update the privacy policy.'],
    ['Store rules', 'Find where we break the store policies.']]],
  'devops-release-engineer': ['Builds, versions and the release pipeline.', [
    ['Build', 'Build the current version and fix the problems.'],
    ['Release plan', 'Prepare the release and rollback plan.'],
    ['Automate', 'Automate the build and test steps.']]],
  'marketing-publishing': ['Positioning, store page and launch.', [
    ['Store text', 'Write the store page text.'],
    ['Competitors', 'Study the competitors and draw out what sets us apart.'],
    ['Launch', 'Prepare the launch schedule and press kit.']]],
  'liveops-analyst': ['Telemetry, analysis and live events.', [
    ['Measurement plan', 'Which events should we measure? Write the event dictionary.'],
    ['Read the data', 'Draw a design decision from this data: '],
    ['Events', 'Propose a live event calendar.']]],
  'localization-lead': ['Languages, string tables and language testing.', [
    ['Add a language', 'Add this language: '],
    ['String sweep', 'Find text still hard-coded and move it to the table.'],
    ['Language quality', 'Check the translations and overflowing text.']]],
  explore: ['Fast search and discovery in the codebase.', [
    ['Find in code', 'Find this in the codebase: '],
    ['Explain layout', 'Briefly explain how the project is laid out.']]],
  web: ['Researches current information on the web.', [
    ['Research', 'Research this on the web and sum it up with sources: '],
    ['Compare', 'Compare these options using current sources: ']]],
  helper: ['General-purpose helper.', [
    ['Task', 'Do this: '],
    ['Multi-step job', 'Carry out this job step by step and sum it up at the end: ']]],
};

export const BRIEFS = L(TR, EN);
