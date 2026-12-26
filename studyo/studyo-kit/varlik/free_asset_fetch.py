"""Safe downloader: itch.io anonymous free-tier flow, direct URLs, license-page proof capture.
Usage: python -I free_asset_fetch.py <mode> <url> <outdir> [filter]
modes: itchlist (list uploads), itch (download uploads matching filter substring), direct, proof
Downloads only; never extracts or executes."""
import sys, os, re, json, html, urllib.request, urllib.parse, http.cookiejar, datetime

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) asset-survey"}
cj = http.cookiejar.CookieJar()
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))

def get(url, data=None, hdr=None):
    h = dict(UA); h.update(hdr or {})
    if data is not None and not isinstance(data, bytes):
        data = urllib.parse.urlencode(data).encode()
    r = op.open(urllib.request.Request(url, data=data, headers=h), timeout=120)
    return r.read(), r.geturl()

def text_of(b):
    s = b.decode("utf-8", "replace")
    s = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", s)
    s = re.sub(r"(?i)<br\s*/?>|</p>|</div>|</li>|</tr>|</h\d>", "\n", s)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n\s*\n+", "\n", s)
    return s.strip()

def proof(url, outdir, extra=""):
    b, final = get(url)
    t = text_of(b)
    os.makedirs(outdir, exist_ok=True)
    p = os.path.join(outdir, "LICENSE-PROOF.txt")
    mode = "a" if os.path.exists(p) else "w"
    with open(p, mode, encoding="utf-8") as f:
        f.write("=" * 70 + "\n")
        f.write(f"Source page: {final}\nCaptured: {datetime.datetime.now().isoformat(timespec='seconds')} (local time)\n{extra}\n")
        f.write("-" * 70 + "\n" + t + "\n\n")
    print("proof saved", p, len(t))

def itch_uploads(page):
    b, _ = get(page)
    s = b.decode("utf-8", "replace")
    csrf = re.search(r'name="csrf_token" value="([^"]+)"', s) or re.search(r'csrf_token["\']?\s*[:=]\s*["\']([^"\']+)', s)
    csrf = csrf.group(1)
    b2, _ = get(page.rstrip("/") + "/download_url", {"csrf_token": csrf}, {"X-Requested-With": "XMLHttpRequest"})
    durl = json.loads(b2)["url"]
    b3, _ = get(durl)
    s3 = b3.decode("utf-8", "replace")
    csrf3 = re.search(r'name="csrf_token" value="([^"]+)"', s3)
    csrf3 = csrf3.group(1) if csrf3 else csrf
    ups = re.findall(r'data-upload_id="(\d+)"', s3)
    names = re.findall(r'class="upload_name"[^>]*>.*?<strong class="name" title="([^"]+)"', s3, re.S)
    sizes = re.findall(r'class="file_size"[^>]*><span>([^<]+)</span>', s3)
    out = []
    for i, u in enumerate(dict.fromkeys(ups)):
        out.append((u, names[i] if i < len(names) else "?", sizes[i] if i < len(sizes) else "?"))
    return out, csrf3, durl

def dl_stream(url, path):
    r = op.open(urllib.request.Request(url, headers=UA), timeout=600)
    n = 0
    with open(path, "wb") as f:
        while True:
            c = r.read(1 << 20)
            if not c: break
            f.write(c); n += len(c)
    print("saved", path, n)

def main():
    mode, url, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    flt = sys.argv[4] if len(sys.argv) > 4 else ""
    os.makedirs(outdir, exist_ok=True)
    if mode == "proof":
        proof(url, outdir, flt); return
    if mode == "direct":
        name = flt or os.path.basename(urllib.parse.urlparse(url).path)
        dl_stream(url, os.path.join(outdir, name)); return
    ups, csrf, durl = itch_uploads(url)
    for u in ups: print("upload", u)
    if mode == "itchlist": return
    for uid, name, size in ups:
        if flt and flt.lower() not in name.lower() and flt != uid: continue
        if name == "?": name = f"upload_{uid}.bin"
        b, _ = get(url.rstrip("/") + f"/file/{uid}?source=view_game&as_props=1&after_download_lightbox=true",
                   {"csrf_token": csrf}, {"X-Requested-With": "XMLHttpRequest", "Referer": durl})
        j = json.loads(b)
        safe = re.sub(r"[^A-Za-z0-9._ -]", "_", name)
        dl_stream(j["url"], os.path.join(outdir, safe))

main()
