#!/usr/bin/env python3
"""Extract the 13 unique photos embedded as data URIs in the static export
~/workspace/website-sekolah-deploy/index.html into public/images/.

Mapping is by surrounding context in the source (alt text / section):
  897a7189ce5e  hero inline photo            -> sekolah.jpg
  086add0ce63e  pathway card DKV             -> dkv.jpg
  3003f3a6b2ca  pathway card TKR             -> tkr.jpg
  edb3d88ad048  showcase main (PNG)          -> siswa.png
  6d704de11c6e  Ruang Kelas                   -> kelas.jpg
  a7f761dbdd16  Lapangan (basket)            -> basket.jpg
  9796ce9d63af  DKV lab                       -> dkv-lab.jpg
  40fa3cc5ad04  DKV tim                       -> dkv-tim.jpg
  5921956382f8 TKR mesin                     -> tkr-mesin.jpg
  b8a98e5fb82d  gallery / lab                -> lab.jpg
  0d21c1f3b54a  gallery foto DKV             -> dkv-foto.jpg
  3f781bf2cbc9  gallery TKR (ban)            -> tkr-ban.jpg
  e6ce1cbb708e  gallery TKR (rem)            -> tkr-rem.jpg
All 13 are representative photos from the original site, not real school photos.
"""
import base64, hashlib, re, sys
from pathlib import Path

SRC = Path.home() / "workspace/website-sekolah-deploy/index.html"
OUT = Path.home() / "workspace/website-sekolah-nextjs/public/images"

MAPPING = {
    "897a7189ce5e": "sekolah.jpg",
    "086add0ce63e": "dkv.jpg",
    "3003f3a6b2ca": "tkr.jpg",
    "edb3d88ad048": "siswa.png",
    "6d704de11c6e": "kelas.jpg",
    "a7f761dbdd16": "basket.jpg",
    "9796ce9d63af": "dkv-lab.jpg",
    "40fa3cc5ad04": "dkv-tim.jpg",
    "5921956382f8": "tkr-mesin.jpg",
    "b8a98e5fb82d": "lab.jpg",
    "0d21c1f3b54a": "dkv-foto.jpg",
    "3f781bf2cbc9": "tkr-ban.jpg",
    "e6ce1cbb708e": "tkr-rem.jpg",
}

def main():
    html = SRC.read_text(encoding="utf-8")
    pat = re.compile(r"data:image/(jpeg|png);base64,([A-Za-z0-9+/=]+)")
    seen = {}
    for m in pat.finditer(html):
        key = hashlib.sha256(m.group(2).encode()).hexdigest()[:12]
        if key not in seen:
            seen[key] = (m.group(1), m.group(2))
    print(f"unique data-URI images: {len(seen)}")
    assert len(seen) == 13, f"expected 13, got {len(seen)}"
    missing = set(MAPPING) - set(seen)
    assert not missing, f"mapping keys not found: {missing}"
    OUT.mkdir(parents=True, exist_ok=True)
    for key, name in MAPPING.items():
        fmt, b64 = seen[key]
        data = base64.b64decode(b64)
        assert len(data) > 1000, f"{name} too small"
        # magic-byte check
        if fmt == "jpeg":
            assert data[:2] == b"\xff\xd8", f"{name} not a JPEG"
        else:
            assert data[:8] == b"\x89PNG\r\n\x1a\n", f"{name} not a PNG"
        (OUT / name).write_bytes(data)
        print(f"{name:16s} {len(data):>9,} bytes  ({fmt})")
    print("OK — all 13 images extracted and validated.")

if __name__ == "__main__":
    main()
