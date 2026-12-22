#!/usr/bin/env python3
"""Make a Daily Bible Pause long-form cover (YouTube thumbnail) from a clean film frame.

Three looks, measured from the approved Figma rows ("Covers for devos_16:9"):
  A  story     dimmed dark frame, centred Literata title, gold "Devotional | Luke x:y" label
  B  question  huge thin caps question bottom-left, small gold passage label above it
  C  paradox   heavy caps top-left, the turn circled by a hand-drawn orange ring (or in an orange box)

Usage:
  make_cover.py --look A --frame f.jpg --text "His Name Is John" --label "Devotional | Luke 1:63" --out cover-en-A.jpg
  make_cover.py --look B --frame f.jpg --text "EVERYONE SAYS|OTHERWISE?" --label "LUKE 1:57–66" --out cover-en-B.jpg
  make_cover.py --look C --frame f.jpg --text "HE COULDN'T|HEAR HER…|YET WROTE" --key "THE SAME NAME" \
      --label "LUKE 1:62–63" --out cover-en-C.jpg

`|` breaks a line. Add --season "ROAD TO CHRISTMAS" while a seasonal series runs.
Output is 1600x900 JPG. Needs Pillow 10+ (pip install pillow). ALWAYS open the result and look at it.
"""

import argparse
import math
import sys
import os
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

FONTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fonts")
W, H = 1600, 900
WHITE = (255, 255, 255)
GOLD = (254, 221, 159)  # #FEDD9F  A label, seasonal label
GOLD_B = (242, 196, 107)  # #F2C46B  B passage label
ORANGE = (255, 129, 26)  # #FF811A  C label, ring, box
INK = (18, 15, 13)  # #120F0D  text inside the orange box
# YouTube draws the duration over the bottom-right corner.
DURATION_BOX = (W - 230, H - 110, W, H)


def font(family, weight, size, optical=None):
    """Inter / Literata are variable fonts: pick the weight on the wght axis."""
    f = ImageFont.truetype(os.path.join(FONTS, family + ".ttf"), int(round(size)))
    axes = f.get_variation_axes()
    values = []
    for axis in axes:
        name = axis["name"].decode() if isinstance(axis["name"], bytes) else axis["name"]
        if "eight" in name:
            values.append(weight)
        else:  # optical size: the display end of the range unless told otherwise
            values.append(optical or axis["maximum"])
    f.set_variation_by_axes(values)
    return f


# ---------- picture ----------


def load_frame(path, focus_x, focus_y, zoom):
    img = Image.open(path).convert("RGB")
    if zoom > 1.0:
        w, h = img.size
        cw, ch = w / zoom, h / zoom
        left = max(0, min(w - cw, focus_x * w - cw / 2))
        top = max(0, min(h - ch, focus_y * h - ch / 2))
        img = img.crop((int(left), int(top), int(left + cw), int(top + ch)))
    return ImageOps.fit(img, (W, H), Image.LANCZOS, centering=(focus_x, focus_y)).convert("RGBA")


def linear(direction, alpha_from, alpha_to, color=(0, 0, 0), start=0.0, end=1.0):
    """RGBA overlay: `color` whose alpha runs from alpha_from (at the named edge) to alpha_to."""
    horizontal = direction in ("left", "right")
    n = W if horizontal else H
    strip = Image.new("L", (n, 1) if horizontal else (1, n))
    px = strip.load()
    for i in range(n):
        t = i / (n - 1)
        if direction in ("right", "bottom"):
            t = 1 - t
        t = min(1.0, max(0.0, (t - start) / max(end - start, 1e-6)))
        a = alpha_from + (alpha_to - alpha_from) * t
        if horizontal:
            px[i, 0] = int(255 * a)
        else:
            px[0, i] = int(255 * a)
    layer = Image.new("RGBA", (W, H), color + (0,))
    layer.putalpha(strip.resize((W, H)))
    return layer


def radial_dim(center_alpha, edge_alpha):
    """Black scrim, strongest in the middle where the A title floats."""
    small = Image.new("L", (160, 90))
    px = small.load()
    for y in range(90):
        for x in range(160):
            d = math.hypot((x - 80) / 80, (y - 45) / 45) / math.sqrt(2)
            a = center_alpha + (edge_alpha - center_alpha) * min(1.0, d * 1.25)
            px[x, y] = int(255 * a)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.putalpha(small.resize((W, H), Image.BICUBIC))
    return layer


def grain(img, amount, seed=7):
    """Film grain, as the Figma noise effect on the image layer."""
    rnd = random.Random(seed)
    noise = Image.frombytes("L", (W // 2, H // 2), bytes(rnd.getrandbits(8) for _ in range((W // 2) * (H // 2))))
    noise = noise.resize((W, H), Image.BILINEAR).convert("RGB")
    rgb = img.convert("RGB")
    return Image.blend(rgb, ImageChops.overlay(rgb, noise), amount).convert("RGBA")


def light_leak(img, box, alpha, color=ORANGE, blur=110):
    """A soft warm glow at an edge (screen blend), like the template's light-leak layers."""
    layer = Image.new("RGB", (W, H), (0, 0, 0))
    ImageDraw.Draw(layer).ellipse(box, fill=tuple(int(c * alpha) for c in color))
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    return ImageChops.screen(img.convert("RGB"), layer).convert("RGBA")


def over(img, *layers):
    for layer in layers:
        img = Image.alpha_composite(img, layer)
    return img


# ---------- type ----------


def text_w(draw, text, fnt, tracking=0.0):
    return draw.textlength(text, font=fnt) + tracking * max(len(text) - 1, 0)


def draw_text(draw, xy, text, fnt, fill, tracking=0.0, anchor="l"):
    """Left- or centre-anchored line with letter spacing (px). xy is the top of the line box."""
    x, y = xy
    total = text_w(draw, text, fnt, tracking)
    if anchor == "m":
        x -= total / 2
    if not tracking:
        draw.text((x, y), text, font=fnt, fill=fill)
        return total
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + tracking
    return total


def fit_lines(draw, lines, family, weight, size, max_w, tracking_pct=0.0, min_size=48):
    """Shrink the size until the widest line fits max_w."""
    while True:
        f = font(family, weight, size)
        widest = max(text_w(draw, l, f, size * tracking_pct) for l in lines)
        if widest <= max_w or size <= min_size:
            return f, size, widest
        size -= 2


def star(draw, cx, cy, r, fill):
    """The four-point ✦ of the seasonal label, drawn so no font needs the glyph."""
    pts = []
    for i in range(8):
        ang = math.pi / 4 * i - math.pi / 2
        rad = r if i % 2 == 0 else r * 0.32
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    draw.polygon(pts, fill=fill)


def season_label(img, text, y, color, weight, alpha=1.0):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = font("Inter", weight, 40)
    text = text.upper()
    tw = text_w(d, text, f, 40 * 0.18)
    x0 = (W - tw) / 2
    fill = color + (int(255 * alpha),)
    draw_text(d, (x0, y), text, f, fill, 40 * 0.18)
    star(d, x0 - 62, y + 26, 17, fill)
    star(d, x0 + tw + 62, y + 26, 17, fill)
    return Image.alpha_composite(img, layer)


def shadowed(img, layer, blur, alpha, offset=(0, 0)):
    """Composite a text layer with a soft black shadow under it."""
    a = layer.getchannel("A").point(lambda v: int(v * alpha))
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh.putalpha(a)
    sh = ImageChops.offset(sh, int(offset[0]), int(offset[1])).filter(ImageFilter.GaussianBlur(blur))
    return over(img, sh, layer)


# ---------- the three looks ----------


def look_a(img, a):
    """A · Story: calm and descriptive. Dark, warm, intimate frame; the title floats on it."""
    img = grain(img, 0.10)
    img = over(img, Image.new("RGBA", (W, H), (13, 9, 5, int(255 * a.dim))), radial_dim(0.38, 0.06))
    img = light_leak(img, (W - 120, -150, W + 320, H + 150), 0.22)
    img = light_leak(img, (200, -260, W - 200, 40), 0.16)
    img = light_leak(img, (300, H - 30, W - 300, H + 260), 0.16)
    lines = a.text.split("|")
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f, size, _ = fit_lines(d, lines, "Literata", 500, 108 * a.scale if len(lines) == 1 else 96 * a.scale, 1380)
    lh = size * 1.12
    lab = font("Literata", 330, 45, optical=24)
    block_h = len(lines) * lh + 37 + 60
    top = 487 - block_h / 2 + a.shift
    for i, line in enumerate(lines):
        draw_text(d, (W / 2, top + i * lh), line, f, WHITE, anchor="m")
    draw_text(d, (W / 2, top + len(lines) * lh + 37), a.label, lab, GOLD, 3.85, anchor="m")
    img = shadowed(img, layer, 14, 0.75)
    if a.season:
        img = season_label(img, a.season, 64, GOLD, 400)
    return img


def look_b(img, a):
    """B · Question: personal and quiet. A face on the right, the question bottom-left."""
    img = grain(img, 0.07)
    img = over(
        img,
        linear("bottom", 0.50, 0.0, (10, 6, 3), 0.0, 0.80),
        linear("left", 0.26, 0.0, (10, 6, 3), 0.0, 0.60),
        linear("top", 0.16, 0.0, (40, 22, 4), 0.0, 0.30),
    )
    lines = [l.upper() for l in a.text.split("|")]
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x = 78
    # The question is the cover: it never goes under 124 px (the Figma covers use 131-180).
    # A long word is solved by a third line, shorter words or a different crop, not by small type.
    floor = 124
    f, size, widest = fit_lines(d, lines, "Inter", 200, max(150 * a.scale, floor), a.max_width or 1010, -0.01, floor)
    if widest > (a.max_width or 1010):
        print(
            f"NOTE look B: the widest line is {int(widest)} px at the smallest allowed size ({floor} px). "
            "It was NOT shrunk further. If it now touches the face: break the question into 3 lines, "
            "use shorter words, or move the face right with --focus-x / --zoom.",
            file=sys.stderr,
        )
    lh = size * 0.92
    lab = font("Inter", 600, 40 if size < 140 else 46)
    bottom = 822 + a.shift
    top = bottom - len(lines) * lh
    for i, line in enumerate(lines):
        # the line box is taller than the caps: nudge so caps sit as in Figma
        draw_text(d, (x, top + i * lh - size * 0.14), line, f, WHITE, -size * 0.01)
    draw_text(d, (x, top - 130), a.label.upper(), lab, GOLD_B + (217,))
    img = shadowed(img, layer, 18, 0.35)
    if a.season:
        img = season_label(img, a.season, 64, GOLD, 600, 0.85)
    return img


def hand_ring(layer, box, weight, angle, alpha):
    """One pass of the hand-drawn ring: a slightly rotated ellipse outline."""
    x0, y0, x1, y1 = box
    pad = 40
    w, h = int(x1 - x0 + 2 * pad), int(y1 - y0 + 2 * pad)
    ring = Image.new("RGBA", (w * 2, h * 2), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse(
        (pad * 2, pad * 2, w * 2 - pad * 2, h * 2 - pad * 2), outline=ORANGE + (int(255 * alpha),), width=weight * 2
    )
    ring = ring.rotate(angle, resample=Image.BICUBIC).resize((w, h), Image.LANCZOS)
    layer.alpha_composite(ring, (int(x0 - pad), int(y0 - pad)))


def look_c(img, a):
    """C · Paradox: the loudest. Setup lines, then the turn, ringed (or boxed) in orange."""
    img = grain(img, 0.06)
    img = over(
        img,
        linear("left", 0.80, 0.0, (19, 11, 7), 0.0, 0.645),
        # no coloured glow at the bottom (owner, Dec 21 2026): only a soft neutral shade under the seasonal line
        linear("bottom", 0.40, 0.0, (19, 11, 7), 0.0, 0.30),
    )
    lines = [l.upper() for l in a.text.split("|")]
    key = (a.key or "").upper()
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x, y = 70, 70 + a.shift
    max_w = a.max_width or 820
    f, size, _ = fit_lines(d, lines, "Inter", 900, 108 * a.scale, max_w, 0.0, 64)
    lh = size * 1.12
    # the turn may be a touch smaller than the setup so a long one still fits
    kf, ksize, _ = fit_lines(d, [key or "X"], "Inter", 900, size, max_w, -0.02, 56)
    # one size for setup and turn (owner, Dec 21 2026): mixed sizes look broken
    if key and ksize < size:
        size = ksize
        f = font("Inter", 900, size)
        lh = size * 1.12
    lab = font("Inter", 600, 42)
    draw_text(d, (x, y), a.label.upper(), lab, ORANGE, 42 * 0.06)
    ty = y + 65
    for i, line in enumerate(lines):
        draw_text(d, (x, ty + i * lh), line, f, WHITE)
    if key:
        ky = ty + len(lines) * lh + 44
        kw = text_w(d, key, kf, -ksize * 0.02)
        cap_top, cap_bot = ky + ksize * 0.24, ky + ksize * 0.98
        if a.key_style == "box":
            d.rectangle((x - 4, cap_top - 22, x + kw + 34, cap_bot + 22), fill=ORANGE)
            draw_text(d, (x + 15, ky), key, kf, INK, -ksize * 0.02)
        else:
            mid = (cap_top + cap_bot) / 2
            hand_ring(layer, (x - 45, mid - 92, x + kw + 66, mid + 70), 7, 2, 1.0)
            hand_ring(layer, (x - 36, mid - 72, x + kw + 58, mid + 98), 4, -1.5, 0.8)
            draw_text(d, (x, ky), key, kf, WHITE, -ksize * 0.02)
    img = shadowed(img, layer, 16, 0.30)
    if a.season:
        # text moved down (--shift) would meet the bottom line: then it goes to the top (owner, Dec 21 2026)
        img = season_label(img, a.season, 64 if a.shift > 0 else 788, ORANGE, 500, 0.9)
    return img


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--look", choices=["A", "B", "C"], required=True)
    p.add_argument("--frame", required=True, help="a clean film frame (no subtitles, no titles), 16:9")
    p.add_argument("--text", required=True, help="cover words; | breaks a line")
    p.add_argument("--key", help="look C: the turn, the line that gets the ring or box")
    p.add_argument("--key-style", choices=["ring", "box"], default="ring", help="look C: orange ring (default) or filled box")
    p.add_argument("--label", required=True, help='A: "Devotional | Luke 1:63"; B and C: "LUKE 1:57–66"')
    p.add_argument("--season", help='seasonal line, e.g. "ROAD TO CHRISTMAS"; leave out off-season')
    p.add_argument("--focus-x", type=float, default=0.5, help="crop focus 0-1, left to right")
    p.add_argument("--focus-y", type=float, default=0.5, help="crop focus 0-1, top to bottom")
    p.add_argument("--zoom", type=float, default=1.0, help="crop in, e.g. 1.3")
    p.add_argument("--dim", type=float, default=0.30, help="look A: extra darkening of the whole frame, 0-0.6")
    p.add_argument("--scale", type=float, default=1.0, help="text size multiplier (shrink rather than cover a face)")
    p.add_argument("--max-width", type=int, help="looks B and C: widest text line in px (keep it off the face)")
    p.add_argument("--shift", type=int, default=0, help="move the text block down (+) or up (-), px")
    p.add_argument("--out", required=True)
    a = p.parse_args()
    img = load_frame(a.frame, a.focus_x, a.focus_y, a.zoom)
    img = {"A": look_a, "B": look_b, "C": look_c}[a.look](img, a)
    img.convert("RGB").save(a.out, quality=92)
    print(a.out)


if __name__ == "__main__":
    main()
