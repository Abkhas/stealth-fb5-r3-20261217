"""Convert raw 1024x640 shot captures to JPEGs in screenshots/ and a 384px cover preview."""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "shots" / "raw"
OUT = ROOT / "screenshots"
OUT.mkdir(exist_ok=True)

SHOTS = [
    ("cover", "1-cover.jpg"),
    ("recovery", "2-recovery.jpg"),
    ("almanac", "3-almanac.jpg"),
    ("grade", "4-grade.jpg"),
]

MAX_BYTES = 262144

for raw_name, out_name in SHOTS:
    src = Image.open(RAW / f"{raw_name}.png").convert("RGB")
    if src.size != (1024, 640):
        raise SystemExit(f"{raw_name}: expected 1024x640, got {src.size}")
    for quality in (92, 90, 88, 86, 84, 82, 80, 78, 76, 74, 72):
        dst = OUT / out_name
        src.save(dst, "JPEG", quality=quality, optimize=True, progressive=True)
        size = dst.stat().st_size
        if size <= MAX_BYTES:
            print(f"{out_name}: {src.size[0]}x{src.size[1]} q={quality} {size} bytes")
            break
    else:
        raise SystemExit(f"{out_name}: could not fit under {MAX_BYTES} bytes")

cover = Image.open(OUT / "1-cover.jpg")
cover.resize((384, 240), Image.LANCZOS).save(RAW / "preview-cover-384.png")
print("preview-cover-384.png written")
