---
name: oyunu-paketle
description: Web oyununun paylaşılabilir temiz bir kopyasını (zip) hazırlar; stüdyo notları, belgeler, testler ve ayarlar dışarıda kalır. Kullanıcı oyunu birine göndermek, denetmek ya da paylaşmak istediğinde ya da /oyunu-paketle yazdığında kullan.
---

Kullanıcının notu: $ARGUMENTS

1. Oyunun çalıştığını `/oyunu-dene` ile doğrula.
2. Paketle: `node "$HOME/.claude/studyo-araclar/paketle.mjs" <klasör>` (derlenen projede derleme klasörünü ver).
3. Dosya listesini oku: pakete girmemesi gereken bir şey (kişisel bilgi, anahtar, kullanılmayan ya da lisansı belirsiz varlık) var mı? Oyunun ihtiyaç duyduğu bir dosya eksik mi?
4. Zip'in yerini ve boyutunu söyle. Açan kişi klasörü bir yerel sunucuyla çalıştırmalı ya da zip'i web oyunu barındıran bir siteye yüklemeli. Yükleme, paylaşma ve yayınlama kullanıcınındır; sen yapmazsın.
