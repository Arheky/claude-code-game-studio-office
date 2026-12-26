"""List/inspect an untrusted zip, then extract ONLY data files (allowlist) into <dest>.
python -I safezip.py list <zip>
python -I safezip.py extract <zip> <dest>
Flags: path traversal, absolute paths, executables/scripts/packages; those are never extracted."""
import sys, zipfile, os, collections, posixpath

DATA = {".fbx", ".gltf", ".glb", ".bin", ".obj", ".mtl", ".png", ".jpg", ".jpeg", ".tga", ".svg",
        ".txt", ".md", ".wav", ".ogg", ".mp3", ".ttf", ".otf", ".hdr", ".exr", ".webp", ".pdf", ".url", ".blend", ".dae"}
RISK = {".exe", ".dll", ".bat", ".cmd", ".ps1", ".sh", ".py", ".js", ".cs", ".unitypackage", ".jar", ".vbs",
        ".msi", ".scr", ".lnk", ".so", ".dylib", ".app", ".html", ".htm", ".gd", ".tscn", ".asmdef", ".zip", ".rar", ".7z"}

def classify(n):
    ext = os.path.splitext(n)[1].lower()
    bad = n.startswith("/") or n.startswith("\\") or ":" in n or ".." in n.replace("\\", "/").split("/")
    return ext, bad

def main():
    mode, zp = sys.argv[1], sys.argv[2]
    z = zipfile.ZipFile(zp)
    exts = collections.Counter(); risky = []; unsafe = []; total = 0
    for i in z.infolist():
        if i.is_dir(): continue
        ext, bad = classify(i.filename)
        exts[ext] += 1; total += i.file_size
        if bad: unsafe.append(i.filename)
        if ext in RISK or (ext not in DATA): risky.append(i.filename)
    print(f"{zp}: {sum(exts.values())} files, {total/1e6:.1f} MB uncompressed")
    print("ext counts:", dict(exts.most_common()))
    print("UNSAFE PATHS:", unsafe[:20])
    print("non-data / risky (not extracted):", len(risky), risky[:30])
    if mode == "list":
        return
    if unsafe:
        print("REFUSING extract: unsafe paths"); return
    dest = os.path.abspath(sys.argv[3]); n = 0
    for i in z.infolist():
        if i.is_dir(): continue
        ext, bad = classify(i.filename)
        if bad or ext not in DATA or ext in RISK: continue
        out = os.path.abspath(os.path.join(dest, *i.filename.replace("\\", "/").split("/")))
        if not out.startswith(dest + os.sep): continue
        os.makedirs(os.path.dirname(out), exist_ok=True)
        with z.open(i) as src, open(out, "wb") as f:
            f.write(src.read())
        n += 1
    print("extracted data files:", n, "->", dest)

main()
