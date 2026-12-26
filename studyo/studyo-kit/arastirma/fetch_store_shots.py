# Rakip oyunların mağaza görsellerini toplar (yalnız inceleme için; git DIŞI klasöre).
# Kullanım:  py -I fetch_store_shots.py <cikti_klasoru> "Oyun 1" "Oyun 2" ...
# - App Store: iTunes Search API (ülke us), ilk 7 iPhone görseli, 600x1066 jpg.
# - Play Store: betik indirmez; Claude in Chrome ile sayfa açılır, javascript_tool ile
#   img src'leri (play-lh.googleusercontent.com, =w720-h1280-rw) toplanıp curl ile indirilir.
# Kurallar: görseller yalnız ilke öğrenmek içindir; depoya girmez (_private/arastirma/referans-gorselleri/);
# çıktıda/belgede rakip adı yerine kod (A,B,C...) kullanılır, eşleme _private/arastirma/referans-kodlari.txt.
import json, os, re, sys, urllib.parse, urllib.request

if len(sys.argv) < 3:
    sys.exit(__doc__)
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
for g in sys.argv[2:]:
    url = "https://itunes.apple.com/search?term=%s&entity=software&country=us&limit=3" % urllib.parse.quote(g)
    try:
        data = json.load(urllib.request.urlopen(url, timeout=30))
    except Exception as e:
        print("ERR", g, e); continue
    key = g.lower().split(":")[0][:12]
    res = [r for r in data.get("results", []) if key in r["trackName"].lower()]
    if not res:
        print("NOFIND", g); continue
    r = res[0]
    d = os.path.join(out, re.sub(r"[^a-z0-9]+", "-", r["trackName"].lower()).strip("-")[:40])
    os.makedirs(d, exist_ok=True)
    n = 0
    for i, s in enumerate(r.get("screenshotUrls", [])[:7]):
        big = re.sub(r"/\d+x\d+bb\.(png|jpg)$", "/600x1066bb.jpg", s)
        try:
            urllib.request.urlretrieve(big, os.path.join(d, "s%d.jpg" % (i + 1))); n += 1
        except Exception as e:
            print("indirme hatasi", d, i, e)
    print(r["trackName"], r.get("averageUserRating"), r.get("userRatingCount"), "->", d, n)
