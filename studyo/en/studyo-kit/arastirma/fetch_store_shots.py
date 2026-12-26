# Collects competitor games' store screenshots (for study only; into a folder OUTSIDE git).
# Usage:  py -I fetch_store_shots.py <output_folder> "Game 1" "Game 2" ...
# - App Store: iTunes Search API (country us), first 7 iPhone screenshots, 600x1066 jpg.
# - Play Store: the script does not download it; open the page with Claude in Chrome, collect the
#   img srcs (play-lh.googleusercontent.com, =w720-h1280-rw) with javascript_tool and download with curl.
# Rules: images are only for learning principles; they stay out of the repository (_private/arastirma/referans-gorselleri/);
# outputs and documents use codes (A,B,C...) instead of names, mapping in _private/arastirma/referans-kodlari.txt.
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
            print("download error", d, i, e)
    print(r["trackName"], r.get("averageUserRating"), r.get("userRatingCount"), "->", d, n)
