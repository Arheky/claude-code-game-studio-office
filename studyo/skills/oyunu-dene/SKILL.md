---
name: oyunu-dene
description: Web oyununu gerçek tarayıcıda oynatıp denetler (hatalar, eksik dosya, boş ya da taşan ekran, masaüstü ve telefon görünümü, oynanış adımları) ve ekran görüntülerini inceler. Taslağı ya da bir değişikliği kullanıcıya göstermeden önce, aşama kapısından önce ya da kullanıcı /oyunu-dene yazdığında kullan.
---

Kullanıcının notu: $ARGUMENTS

1. Oyun klasörünü bul (`index.html` olan; derlenen projede derleme çıktısı). Web oyunu değilse söyle ve motorun kendi test yolunu kullan.
2. Oyunun çekirdek döngüsünü gerçekten oynayan adımları `studio/playtest/steps.json` olarak yaz: başla, birkaç hamle yap, sonucu `expect` ile doğrula. Biçim:
   `[{"click":"#start"},{"click":[640,400]},{"key":"ArrowRight"},{"wait":500},{"shot":"bolum-2"},{"expect":"window.level === 2","note":"ikinci bölüme geçildi"}]`
   Doğrulamak için oyunun durumunu okuman gerekiyorsa oyuna yalnız okunan küçük bir bilgi ekle (örneğin `document.body.dataset.level`).
3. Koştur: `node "$HOME/.claude/studyo-araclar/denetle.mjs" <klasör> --steps studio/playtest/steps.json`
4. `studio/playtest/` içindeki **bütün** görüntüleri aç ve oyuncu gözüyle bak: ilk izlenim, okunurluk, taşma, üst üste binme, yer tutucu görünen her şey.
5. Bulguları düzelt ve yeniden koştur. Kullanıcıya kısa söyle: ne denendi, ne bulundu, ne düzeltildi. Eğlence, ses ve dokunma hissini bu araç ölçmez; bunları kullanıcının denemesi gerektiğini belirt.

## Bulgular
Bulduğun her sorunu `studio/TEST-FINDINGS.md` dosyasına yaz (biçim: `studyo-kit/ORTAK-KURALLAR.md`, "Test bulguları defteri"); ofis bunları listeler.
