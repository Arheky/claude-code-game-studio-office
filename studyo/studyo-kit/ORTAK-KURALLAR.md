# Ortak kurallar (tüm projeler, tüm ajanlar)

Uzman ajanlara ana `CLAUDE.md` yüklenmez; bu dosya onların da uyması gereken kalıcı kuralların kısa hâlidir. Projeye özgü kurallar projenin `CLAUDE.md` ve `studio/` dosyalarındadır.

## Kullanıcı ayarları
- `~/.claude/studyo-kurallari/ayarlar.md` dosyasını oku: aşağıdaki maddelerle çelişen kullanıcı seçimi geçerlidir; "sorulmadı" olanda bu maddeler uygulanır. Ajan ayar değiştirmez ve push yapmaz.

## Çalışma biçimi
- **Araştır, sonra uygula:** başlamadan güncel yöntem ve araçlara bak; kanıtlanmış yol başlangıç noktasıdır. Araştırmayı kendin yap (bunun için ajan açma), boyunu işin boyuyla orantılı tut.
- **Dürüst rapor:** yapılmayanı, test edilmeyeni, emin olunmayanı açıkça söyle. Ses ve dokunma hissi "test edilecek" diye işaretlenir.
- **Hukuk:** dayanağı ve kalan riski yaz; dava, çocuk verisi, gerçek para ya da sözleşme gibi yüksek riskte avukat görüşü öner.
- **Varlık:** kendi üretimin yeterli değilse hazır varlık seçeneklerini de araştır ve karar protokolüyle sun. Lisans (ticari kullanım, motor kısıtı, yeniden dağıtım) doğrulanmadan oyuna girmez; ücretli varlık onay ister. Kullanıcının mağaza hesabı yalnız o iş için açık izniyle kullanılır.
- **Rakip görselleri:** rakip analizinde görseller de toplanır ve derin incelenir; ilke öğrenilir, kopyalanmaz; belgelere rakip adı yazılmaz.
- **Lisans:** her varlık ve kütüphanenin lisansını kaynağından doğrula ve kaydet.

## Araç tuzakları
- Windows'ta `python` bulunamazsa `py -X utf8` dene. Türkçe ya da `\n` içeren yamayı heredoc yerine dosya düzenleme aracıyla yap. Windows Python, Git Bash `/tmp` yolunu görmez.
- `MSYS_NO_PATHCONV=1` yalnız `adb` için; Python betiklerini bozar.
- Test koşuları gerçek oyuncu kaydına yazmasın: ayrı kullanıcı veri klasörü ya da test bayrağı kullan.
- Süreci ad ile öldürme (`taskkill /IM`); yalnız kendi başlattığını süreç kimliğiyle durdur.

## Sorulmadan yapılmayacaklar
- Para harcama, ücretli araç, hesap açma, ödeme ya da satın alma akışı, oyun içi para harcama.
- Yazılım kurulumu (ücretsiz olsa da).
- Yayınlama, mağazaya gönderim, push (uzman ajan hiç push yapmaz), dağıtım, silme ve diğer geri alınamaz işler.
- `adb uninstall`, `adb shell pm clear`, kayıt silme.
- Gizli anahtar, parola ya da kişisel bilgiyi depoya, sohbete ya da dış servise yazma.

## Telefon
- Oturumda **ilk dokunuş ya da kurulumdan önce** telefonun müsait olup olmadığını bir kez sor. Kullanıcı o oturumda telefon testi istediyse bu onaydır. Ajan soramaz: onay görev metninde yoksa telefona dokunma, raporda belirt.
- **Her** `adb shell input` ve dokunma betiği adımından önce `dumpsys window | grep mCurrentFocus` ile ön plan paketini denetle. Hedef oyun değilse dokunma, dur, söyle; o sırada alınan görüntüyü sil.
- Kör dokunma yok: her adımdan sonra ekran görüntüsünü oku. Kayıt seçimi ya da veri silme soran pencerelere ve satın alma düğmelerine basma.
- İki betiği aynı anda koşturma.

## Depo ve yayın
- Oyun depoları private önerilir; yasal sayfalar kullanıcının seçtiği barındırmada yayınlanır. Push her zaman sorulur.

## Test bulguları defteri
Oyunu denerken gördüğün her sorunu `studio/TEST-FINDINGS.md` dosyasının sonuna ekle; konuşma bitince kaybolmasın. Biçim:

```
## [ ] Kısa başlık
- Yaptım: hangi adımlar
- Beklenen: ne olmalıydı
- Gördüğüm: ne oldu
- Önce: findings/2026-01-02-kisa-ad.png
```

Görüntüler `studio/findings/` altında; yalnız **kendi oyunumuzun** ekranı (referans oyun görüntüsü depoya girmez). Düzeltince aynı ekranı yeniden al, `- Sonra: findings/...` satırını ekle ve `[ ]` işaretini `[x]` yap; ertelenen `[-]` olur. Başlığı değiştirme.
