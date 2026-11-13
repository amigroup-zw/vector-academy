#!/usr/bin/env python3
"""Build the VECTOR brand assets from the original logo artwork.

The application was shipping `public/logo-v-transparent.png`, a degraded
copy of the mark whose dark arm was clipped and dissolving. The intact
artwork is held in `public/Modern Charcoal and Orange Ribbon V Logo.png`,
but at 1536 x 1024 and 1.1 MB it is far too heavy to load for a 32 px mark
and it carries a large transparent margin, so at small sizes the ribbon
disappears into the padding.

This script produces the assets the application actually needs:

    public/logo-v.png        the mark, cropped to its content, optimised
    public/icon-192.png      square app icon on the brand charcoal
    public/icon-512.png      square app icon on the brand charcoal
    public/logo-v.svg        vector version of the mark for crisp rendering

Requires Pillow:  pip install pillow
"""

from __future__ import annotations

import os
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"

SOURCE = PUBLIC / "Modern Charcoal and Orange Ribbon V Logo.png"
CHARCOAL = (16, 24, 32, 255)

# The ribbon gradient runs from a warm amber to a deep orange. These are
# sampled from the artwork so the icon matches the mark exactly.
GRADIENT = ((255, 176, 32), (255, 122, 0), (247, 92, 0))


def crop_to_content(image: Image.Image, margin_ratio: float = 0.02) -> Image.Image:
    """Crops to the visible content and adds an even transparent margin."""
    bbox = image.getchannel("A").getbbox()
    if bbox is None:
        raise SystemExit("the artwork has no visible content")
    content = image.crop(bbox)
    pad = max(1, int(max(content.size) * margin_ratio))
    out = Image.new("RGBA", (content.width + 2 * pad, content.height + 2 * pad), (0, 0, 0, 0))
    out.paste(content, (pad, pad), content)
    return out


def build_mark() -> Image.Image:
    image = Image.open(SOURCE).convert("RGBA")
    mark = crop_to_content(image)
    # A 3:2 mark displayed at a fixed height needs a fixed width; produce a
    # tight, high-resolution version and let the browser scale it.
    target_w = 384
    target_h = max(1, round(mark.height * target_w / mark.width))
    return mark.resize((target_w, target_h), Image.LANCZOS)


def build_icon(size: int) -> Image.Image:
    """A square icon: the mark on the brand charcoal, with even padding."""
    mark = crop_to_content(Image.open(SOURCE).convert("RGBA"))
    inner = int(size * 0.74)
    mark = mark.resize((inner, max(1, round(mark.height * inner / mark.width))), Image.LANCZOS)

    icon = Image.new("RGBA", (size, size), CHARCOAL)
    x = (size - mark.width) // 2
    y = (size - mark.height) // 2
    icon.paste(mark, (x, y), mark)
    return icon


def build_svg() -> str:
    """A geometric version of the ribbon, for the favicon.

    The geometry is measured from the artwork rather than guessed: both arms
    are parallelograms of the same width, sloping in opposite directions,
    with the graded arm folded over the dark one. At favicon size an
    approximation of that geometry reads better than a raster, and it stays
    sharp on every display.
    """
    # Measured from the artwork, expressed in a 24 x 16 box.
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 16" role="img" aria-label="VECTOR">
  <defs>
    <linearGradient id="v-ribbon" x1="0.55" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="#ffb020"/>
      <stop offset="0.5" stop-color="#ff7a00"/>
      <stop offset="1" stop-color="#f75c00"/>
    </linearGradient>
  </defs>
  <!-- dark arm -->
  <path d="M 3.2 2.6 L 7.8 2.6 L 13.4 11.5 L 8.8 11.5 Z" fill="#12181f"/>
  <!-- graded arm, folded over the dark one -->
  <path d="M 16.0 2.6 L 20.8 2.6 L 14.4 11.9
           Q 13.7 13.4 12.6 13.4
           Q 11.3 13.4 10.7 12.4
           L 9.0 9.9 Z" fill="url(#v-ribbon)"/>
</svg>
"""


def main() -> int:
    if not SOURCE.exists():
        raise SystemExit(f"missing source artwork: {SOURCE}")

    mark = build_mark()
    mark_path = PUBLIC / "logo-v.png"
    mark.save(mark_path, "PNG", optimize=True)

    for size in (192, 512):
        icon = build_icon(size)
        icon.convert("RGB").save(
            PUBLIC / f"icon-{size}.png", "PNG", optimize=True, quality=95
        )

    (PUBLIC / "favicon.svg").write_text(build_svg(), encoding="utf-8")

    for path in (
        mark_path,
        PUBLIC / "icon-192.png",
        PUBLIC / "icon-512.png",
        PUBLIC / "favicon.svg",
    ):
        print(f"  {path.relative_to(ROOT)}  {path.stat().st_size:,} bytes")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
