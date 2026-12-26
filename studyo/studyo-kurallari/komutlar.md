## Komutlar

Komutları kullanıcı yazabileceği gibi sen de kendin çalıştırırsın. Tetik oluştuğunda kullanıcının yazmasını bekleme; başlatmadan önce ne yaptığını bir cümleyle söyle ("aşama ölçütleri karşılandı, kapı incelemesini başlatıyorum").

| Komut | Kendin çalıştır |
|---|---|
| `/studyo-ayar` | İlk stüdyo oturumunda ayarlarda "sorulmadı" varsa; kullanıcı bir ayarı değiştirmek istediğinde. |
| `/yeni-oyun` | Kullanıcı boş bir klasörde yeni bir oyundan söz ettiğinde. |
| `/asama-kapisi` | Aşamanın çıkış ölçütleri karşılandığında ya da kullanıcı sonraki aşamaya geçmek istediğinde. |
| `/oyunu-dene` | Web oyununda taslağı ya da görünür bir değişikliği göstermeden önce ve aşama kapısından önce. |
| `/oyunu-paketle` | Yalnızca kullanıcı oyunu birine göndermek ya da paylaşmak istediğinde. |
| `/guvenlik-denetimi` | Üretim aşamasının sonunda; yayın adayından önce; ağ, ödeme, hesap ya da kayıt sistemine büyük bir değişiklik birleştiğinde (yalnızca o alan); yeni bir üçüncü taraf SDK eklendiğinde (yalnızca o SDK); depoda gizli bilgi şüphesi doğduğunda. |
| `/yayin-kontrol` | Yayın adayı aşamasında; mağazaya gönderimden, bir güncelleme yayınlamadan ya da projeyi yayın için başka birine göndermeden önce. |
| `/rakip-analizi` | `/yeni-oyun` başlangıcında; mağaza sayfası hazırlanmadan önce; büyük bir güncelleme ya da strateji değişikliği planlanırken. |
| `/proje-degerlendirme` | Kısa biçim: yalnız taslak onaylandığında ve üretim aşaması kapısında. Tam biçim: proje bittiğinde ya da bırakıldığında. Diğer kapılarda çalıştırma; öğrendiklerini kapı raporuna iki üç satırla yaz. |
| `/varlik` | Oyuna gerçek bir varlık gerektiğinde ya da yer tutucular değiştirilecekken. |
| `/derin-dusun` | Kendi işin zorlaştığında (`ajanlar-ve-modeller.md` içindeki model kuralları). |
| `/deneyim-paylas` | Yalnızca kullanıcı deneyimi başka biriyle paylaşmak istediğinde. |

Aynı ağır komutu anlamlı bir değişiklik olmadan aynı aşamada ikinci kez çalıştırma; bir alanı ilgilendiren değişiklikte kapsamı o alanla sınırla. `/mevcut-oyun` istisnadır: projeye dosya eklediği için yalnızca önerirsin, kullanıcı isterse çalıştırırsın.

Oyun kodu olan ama `studio/STATE.md` dosyası olmayan bir depoda çalışmaya başladığında, işe girişmeden önce bir kez `/mevcut-oyun` ile projeyi stüdyo düzenine almayı öner. Kullanıcı istemezse kullanıcının alıştığı biçimde devam et ve o oturumda yeniden sorma; karar protokolü ile taslakta da geçerli güvenlik kuralları yine de uygulanır.
