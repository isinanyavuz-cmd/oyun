#!/usr/bin/env python3
"""10 ülke bayrağını resmi oranlarla 2048 px genişliğinde üretir.

Vektör geometrisi: daire, yıldız, şerit ve arma yolları yüksek çözünürlükte
çizilir, sonra Lanczos ile küçültülür. Çıktı: bayrak-limani/bayraklar/*.webp
"""
from __future__ import annotations

import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "bayrak-limani", "bayraklar")
W = 2048
SS = 3  # süper örnekleme
FONT = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
ARABIC = "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf"


def canvas(ratio_h, ratio_w, color):
    h = int(round(W * SS * ratio_h / ratio_w))
    return Image.new("RGBA", (W * SS, h), color), W * SS, h


def finish(im, name):
    w, h = im.size
    out = im.resize((W, int(round(W * h / w))), Image.Resampling.LANCZOS).convert("RGB")
    path = os.path.join(OUT, name + ".webp")
    out.save(path, "WEBP", quality=92, method=6)
    print(name, out.size, os.path.getsize(path))
    return out


def star_pts(cx, cy, r_out, n=5, rot=-math.pi / 2, r_in=None):
    if r_in is None:
        r_in = r_out * math.sin(math.pi / n) / math.sin(3 * math.pi / n) if n == 5 else r_out * 0.382
        if n == 5:
            # düzgün beş köşeli yıldız: iç yarıçap = dış * sin(18°)/sin(54°)
            r_in = r_out * math.sin(math.radians(18)) / math.sin(math.radians(54))
        elif n == 7:
            r_in = r_out * 4 / 9
    pts = []
    for i in range(n * 2):
        ang = rot + i * math.pi / n
        r = r_out if i % 2 == 0 else r_in
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    return pts


def draw_star(draw, cx, cy, r_out, fill, n=5, rot=-math.pi / 2, r_in=None):
    draw.polygon(star_pts(cx, cy, r_out, n, rot, r_in), fill=fill)


def turkiye():
    # G = genişlik (yükseklik). L = 1.5 G. Kanun 2893.
    im, L, G = canvas(2, 3, (227, 10, 23, 255))
    d = ImageDraw.Draw(im)
    cy = G / 2
    # A = 1/2 G dış ay merkezi; F (wiki) / B (kanun) dış çap 1/2 G
    ox, oy, R = 0.5 * G, cy, 0.25 * G
    ix, iy, r = ox + 0.0625 * G, cy, 0.20 * G
    mask = Image.new("L", im.size, 0)
    md = ImageDraw.Draw(mask)
    md.ellipse((ox - R, oy - R, ox + R, oy + R), fill=255)
    md.ellipse((ix - r, iy - r, ix + r, iy + r), fill=0)
    white = Image.new("RGBA", im.size, (255, 255, 255, 255))
    im.paste(white, mask=mask)
    # Yıldız dairesi: iç dairenin sağ kenarından E = 1/3 G, çap F = 1/4 G
    inner_right = ix + r
    star_left = inner_right + G / 3
    sr = 0.125 * G
    scx = star_left + sr
    # Bir uç ay'a, yani sola bakar
    draw_star(d, scx, cy, sr, (255, 255, 255, 255), 5, rot=math.pi)
    return finish(im, "turkiye")


def abd():
    # A=1 hoist, B=1.9 fly. 2048 genişlik = fly.
    im, fly, hoist = canvas(1, 1.9, (255, 255, 255, 255))
    d = ImageDraw.Draw(im)
    A = hoist
    stripe = A / 13
    red = (179, 25, 66, 255)
    for i in range(13):
        if i % 2 == 0:
            y0 = i * stripe
            d.rectangle((0, y0, fly, y0 + stripe + 1), fill=red)
    C, D = (7 / 13) * A, 0.76 * A
    d.rectangle((0, 0, D, C), fill=(10, 49, 97, 255))
    K = 0.0616 * A
    # 9 sıra, tek sıralar 6 yıldız, çift sıralar 5
    for row in range(9):
        cy = 0.054 * A + row * 0.054 * A
        cols = 6 if row % 2 == 0 else 5
        x0 = 0.063 * A if row % 2 == 0 else 0.063 * A + 0.063 * A
        for col in range(cols):
            cx = x0 + col * 2 * 0.063 * A
            draw_star(d, cx, cy, K / 2, (255, 255, 255, 255), 5, rot=-math.pi / 2)
    return finish(im, "abd")


def almanya():
    im, L, G = canvas(3, 5, (0, 0, 0, 255))
    d = ImageDraw.Draw(im)
    d.rectangle((0, G / 3, L, 2 * G / 3), fill=(221, 0, 0, 255))
    d.rectangle((0, 2 * G / 3, L, G), fill=(255, 206, 0, 255))
    return finish(im, "almanya")


def fransa():
    im, L, G = canvas(2, 3, (255, 255, 255, 255))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, L / 3, G), fill=(0, 85, 164, 255))
    d.rectangle((2 * L / 3, 0, L, G), fill=(239, 65, 53, 255))
    return finish(im, "fransa")


def italya():
    im, L, G = canvas(2, 3, (255, 255, 255, 255))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, L / 3, G), fill=(0, 146, 70, 255))
    d.rectangle((2 * L / 3, 0, L, G), fill=(206, 43, 55, 255))
    return finish(im, "italya")


def japonya():
    im, L, G = canvas(2, 3, (255, 255, 255, 255))
    d = ImageDraw.Draw(im)
    r = 0.3 * G  # çap = 3/5 G
    cx, cy = L / 2, G / 2
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(188, 0, 45, 255))
    return finish(im, "japonya")


def _brazil_band_center(M, fly, hoist):
    # Yay merkezi: dairenin dikey çapının tabanla kesiştiği noktanın 2M solu
    # Daire merkezi bayrak ortası: (10M, 7M) alt-sol orijinde; görüntü y aşağı.
    cx = 10 * M
    base_y = hoist  # alt kenar
    arc_cx = cx - 2 * M
    arc_cy = base_y  # taban
    return arc_cx, arc_cy, cx


def brezilya():
    im, fly, hoist = canvas(7, 10, (0, 156, 59, 255))
    d = ImageDraw.Draw(im)
    M = hoist / 14
    # sarı eşkenar dörtgen: köşeler kenarlardan 1.7 M
    diamond = [
        (fly / 2, 1.7 * M),
        (fly - 1.7 * M, hoist / 2),
        (fly / 2, hoist - 1.7 * M),
        (1.7 * M, hoist / 2),
    ]
    d.polygon(diamond, fill=(255, 223, 0, 255))
    cx, cy, R = fly / 2, hoist / 2, 3.5 * M
    d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=(0, 39, 118, 255))

    # beyaz kuşak: alt yay r=8M, üst yay r=8.5M, merkez (cx-2M, taban)
    arc_cx, arc_cy, _ = _brazil_band_center(M, fly, hoist)
    band = Image.new("L", im.size, 0)
    bd = ImageDraw.Draw(band)
    # dış (üst) yay daha büyük yarıçap: görüntüde yukarı = küçük y, merkez altta
    def ring(radius, fill):
        bd.ellipse(
            (arc_cx - radius, arc_cy - radius, arc_cx + radius, arc_cy + radius),
            fill=fill,
        )

    ring(8.5 * M, 255)
    ring(8.0 * M, 0)
    # yalnızca mavi dairenin içinde
    globe = Image.new("L", im.size, 0)
    ImageDraw.Draw(globe).ellipse((cx - R, cy - R, cx + R, cy + R), fill=255)
    band = Image.fromarray(np.minimum(np.array(band), np.array(globe)))
    white = Image.new("RGBA", im.size, (255, 255, 255, 255))
    im.paste(white, mask=band)

    # yıldızlar: merkezden modül, x sağ, y yukarı
    stars = [
        (-2.857, 0.629, 1),
        (-2.548, -0.843, 1),
        (-2.976, -1.157, 2),
        (-2.205, -0.629, 4),
        (-1.819, -1.190, 2),
        (-1.924, -1.538, 3),
        (-1.405, -1.857, 1),
        (1.086, 1.086, 1),
        (-1.333, -0.143, 2),
        (0.952, 0.176, 3),
        (0.000, -1.571, 1),
        (0.405, -0.876, 2),
        (0.000, -0.562, 2),
        (-0.352, -0.876, 3),
        (-0.176, -1.119, 4),
        (0.000, -2.738, 5),
        (1.048, -2.357, 2),
        (1.348, -2.048, 3),
        (0.771, -1.962, 3),
        (2.452, -1.229, 1),
        (2.938, -1.262, 3),
        (2.595, -1.538, 2),
        (2.381, -1.819, 2),
        (1.752, -2.271, 2),
        (1.748, -2.624, 3),
        (2.100, -1.995, 3),
        (1.738, -1.929, 3),
    ]
    diam = {1: 0.30, 2: 0.25, 3: 0.20, 4: 0.14, 5: 0.10}
    d = ImageDraw.Draw(im)
    for x, y, mag in stars:
        sx = cx + x * M
        sy = cy - y * M
        rr = diam[mag] * M / 2
        # kuşak üstündeki yıldızları kuşağın üstüne çizme: Spica kuşağın üstünde kalır
        draw_star(d, sx, sy, rr, (255, 255, 255, 255), 5, rot=-math.pi / 2)

    # ORDEM E PROGRESSO — yeşil, kuşak boyunca
    font_h = 0.33 * M
    font = ImageFont.truetype(FONT, max(12, int(font_h)))
    font_e = ImageFont.truetype(FONT, max(10, int(0.30 * M)))
    text = "ORDEM E PROGRESSO"
    # P harfi dairenin dikey çapında
    # kuşak orta yayı r = 8.25 M
    mid_r = 8.25 * M
    # P'nin açısı: x = cx, yay merkezi arc_cx
    # (cx - arc_cx)^2 + (py - arc_cy)^2 = mid_r^2
    dx = cx - arc_cx
    py = arc_cy - math.sqrt(max(0, mid_r * mid_r - dx * dx))
    ang_p = math.atan2(arc_cy - py, cx - arc_cx)  # görüntü: y aşağı, açı saat yönünün tersi değil
    # açıyı merkezden ölç: standart matematik, y yukarı
    ang_p = math.atan2(arc_cy - py, cx - arc_cx)

    green = (0, 120, 55, 255)
    parts = [("ORDEM", font), (" ", font), ("E", font_e), (" ", font), ("PROGRESSO", font)]
    seq = []
    for word, f in parts:
        for ch in word:
            if ch == " ":
                seq.append((ch, f, 0.22 * M))
            else:
                bbox = f.getbbox(ch)
                seq.append((ch, f, (bbox[2] - bbox[0]) + 0.05 * M))
    p_index = next(i for i, (ch, _, _) in enumerate(seq) if ch == "P" and i > 6)
    run, offs = 0, []
    for ch, f, wch in seq:
        offs.append(run + wch / 2)
        run += wch
    p_off = offs[p_index]
    theta_p = math.atan2(arc_cy - py, cx - arc_cx)
    overlay = Image.new("RGBA", im.size, (0, 0, 0, 0))
    for i, (ch, f, wch) in enumerate(seq):
        if ch == " ":
            continue
        theta = theta_p - (offs[i] - p_off) / mid_r
        lx = arc_cx + mid_r * math.cos(theta)
        ly = arc_cy - mid_r * math.sin(theta)
        gw, gh = int(wch + 0.45 * M), int(font_h + 0.45 * M)
        glyph = Image.new("RGBA", (max(gw, 8), max(gh, 8)), (0, 0, 0, 0))
        ImageDraw.Draw(glyph).text((glyph.size[0] / 2, glyph.size[1] / 2), ch, font=f, fill=green, anchor="mm")
        # kuşak soldan sağa alçalır; harf tabanı yaya teğet
        rot = math.degrees(math.atan2(math.cos(theta), math.sin(theta)))
        glyph = glyph.rotate(-rot, expand=True, resample=Image.Resampling.BICUBIC)
        overlay.alpha_composite(glyph, (int(lx - glyph.size[0] / 2), int(ly - glyph.size[1] / 2)))
    im.alpha_composite(overlay)
    return finish(im, "brezilya")


def misir():
    """Kırmızı-beyaz-siyah şerit ve ortada altın kartal. Arma özgün vektör çizimidir."""
    im, L, G = canvas(2, 3, (255, 255, 255, 255))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, L, G / 3), fill=(206, 17, 38, 255))
    d.rectangle((0, 2 * G / 3, L, G), fill=(0, 0, 0, 255))
    gold = (192, 147, 0, 255)
    white = (255, 255, 255, 255)
    ink = (120, 86, 0, 255)
    cx, cy = L / 2, G / 2 + G * 0.01
    s = G * 0.30

    def P(x, y):
        return (cx + x * s, cy + y * s)

    # kanatlar: omuzdan aşağı inen dikey telekler
    def wing(sign):
        outer = 0.78 * sign
        top = -0.18
        bot = 0.42
        d.polygon(
            [P(0.10 * sign, top), P(outer, top + 0.06), P(outer, bot), P(0.16 * sign, bot - 0.02), P(0.12 * sign, 0.02)],
            fill=gold,
        )
        for i in range(5):
            x = (0.22 + i * 0.11) * sign
            d.line([P(x, top + 0.10), P(x, bot - 0.04)], fill=white, width=max(2, int(0.018 * s)))

    wing(-1)
    wing(1)
    # gövde
    d.polygon(
        [P(-0.13, -0.22), P(0.13, -0.22), P(0.16, 0.18), P(0.10, 0.40), P(-0.10, 0.40), P(-0.16, 0.18)],
        fill=gold,
    )
    # kuyruk telekleri
    for i, x in enumerate((-0.10, -0.05, 0.0, 0.05, 0.10)):
        d.polygon([P(x - 0.025, 0.34), P(x + 0.025, 0.34), P(x + 0.02, 0.52), P(x - 0.02, 0.52)], fill=gold)
    # boyun ve baş, sola bakar
    d.polygon([P(-0.06, -0.22), P(0.07, -0.22), P(0.05, -0.40), P(-0.04, -0.42), P(-0.08, -0.30)], fill=gold)
    d.ellipse((P(-0.16, -0.58)[0], P(-0.16, -0.58)[1], P(0.06, -0.38)[0], P(0.06, -0.38)[1]), fill=gold)
    d.polygon([P(-0.14, -0.50), P(-0.28, -0.46), P(-0.14, -0.42)], fill=gold)
    ex, ey = P(-0.06, -0.50)
    d.ellipse((ex - 0.012 * s, ey - 0.012 * s, ex + 0.012 * s, ey + 0.012 * s), fill=ink)
    # göğüs kalkanı
    shield = [P(-0.11, -0.16), P(0.11, -0.16), P(0.11, 0.16), P(0.0, 0.26), P(-0.11, 0.16)]
    d.polygon(shield, fill=gold)
    d.polygon([P(-0.045, -0.14), P(0.045, -0.14), P(0.045, 0.15), P(0.0, 0.22), P(-0.045, 0.15)], fill=white)
    # pençe
    d.polygon([P(-0.16, 0.46), P(0.16, 0.46), P(0.12, 0.54), P(-0.12, 0.54)], fill=gold)
    # kurdele
    scroll = [P(-0.46, 0.54), P(-0.40, 0.50), P(0.40, 0.50), P(0.46, 0.54), P(0.42, 0.64), P(-0.42, 0.64)]
    d.polygon(scroll, fill=gold)
    d.line([P(-0.40, 0.52), P(0.40, 0.52)], fill=white, width=max(2, int(0.012 * s)))
    try:
        af = ImageFont.truetype(ARABIC, max(12, int(0.085 * s)))
        txt = "جمهورية مصر العربية"
        bb = d.textbbox((0, 0), txt, font=af)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        d.text((cx - tw / 2, P(0, 0.545)[1]), txt, font=af, fill=ink)
    except Exception:
        pass
    return finish(im, "misir")


def hindistan():
    im, L, G = canvas(2, 3, (255, 255, 255, 255))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, L, G / 3), fill=(255, 153, 51, 255))
    d.rectangle((0, 2 * G / 3, L, G), fill=(19, 136, 8, 255))
    navy = (0, 0, 128, 255)
    cx, cy = L / 2, G / 2
    # 1800×1200 bayrakta çakra 370 mm; çap ≈ beyaz şerit
    R = (370 / 1200) * G / 2
    # dış halka
    ring = max(3, int(0.055 * R))
    d.ellipse((cx - R, cy - R, cx + R, cy + R), outline=navy, width=ring)
    hub = 0.145 * R
    d.ellipse((cx - hub, cy - hub, cx + hub, cy + hub), fill=navy)
    inner = 0.30 * R
    d.ellipse((cx - inner, cy - inner, cx + inner, cy + inner), outline=navy, width=max(2, int(0.028 * R)))
    for i in range(24):
        ang = -math.pi / 2 + i * math.pi / 12
        # incelen mil: göbekten dış halkaya
        tip = R - ring * 0.55
        base = 0.028 * R
        nx, ny = -math.sin(ang), math.cos(ang)
        x0, y0 = cx + inner * math.cos(ang), cy + inner * math.sin(ang)
        x1, y1 = cx + tip * math.cos(ang), cy + tip * math.sin(ang)
        d.polygon(
            [
                (x0 + nx * base, y0 + ny * base),
                (x1 + nx * base * 0.25, y1 + ny * base * 0.25),
                (x1 - nx * base * 0.25, y1 - ny * base * 0.25),
                (x0 - nx * base, y0 - ny * base),
            ],
            fill=navy,
        )
        # dış halkadaki 24 diş
        bead = 0.034 * R
        bx = cx + (R - ring * 0.15) * math.cos(ang + math.pi / 24)
        by = cy + (R - ring * 0.15) * math.sin(ang + math.pi / 24)
        d.ellipse((bx - bead, by - bead, bx + bead, by + bead), fill=navy)
    return finish(im, "hindistan")


def _union_jack(im, x0, y0, w, h):
    """1:2 kanton. Köşegenler karşıt değişimli: gönderde geniş beyaz üstte."""
    w, h = int(round(w)), int(round(h))
    x0, y0 = int(round(x0)), int(round(y0))
    blue = np.array([1, 33, 105, 255], np.uint8)
    red = np.array([200, 16, 46, 255], np.uint8)
    white = np.array([255, 255, 255, 255], np.uint8)
    pix = np.zeros((h, w, 4), np.uint8)
    pix[:] = blue
    u = h / 30.0
    yy, xx = np.mgrid[0:h, 0:w]
    slope = h / w
    norm = math.sqrt(1 + slope * slope)
    dist1 = (yy - slope * xx) / norm
    dist2 = (yy - (h - slope * xx)) / norm
    half = 3 * u

    def paint_saltire(dist, diag):
        inside = np.abs(dist) <= half
        pix[inside] = white
        left = xx < w / 2
        if diag == 1:
            # sol üst kol: geniş beyaz üstte, kırmızı alt yanda
            red_m = (left & (dist >= 0) & (dist <= 2 * u)) | (~left & (dist <= 0) & (dist >= -2 * u))
        else:
            red_m = (left & (dist <= 0) & (dist >= -2 * u)) | (~left & (dist >= 0) & (dist <= 2 * u))
        pix[inside & red_m] = red

    paint_saltire(dist1, 1)
    paint_saltire(dist2, 2)
    # Aziz George haçı: beyaz 10 birim, kırmızı 6 birim
    cy, cx = h / 2, w / 2
    pix[np.abs(yy - cy) <= 5 * u] = white
    pix[np.abs(xx - cx) <= 5 * u] = white
    pix[np.abs(yy - cy) <= 3 * u] = red
    pix[np.abs(xx - cx) <= 3 * u] = red
    im.paste(Image.fromarray(pix, "RGBA"), (x0, y0))


def avustralya():
    im, fly, hoist = canvas(1, 2, (0, 0, 139, 255))
    # Pantone 280 yaklaşık
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, fly, hoist), fill=(0, 0, 139, 255))
    _union_jack(im, 0, 0, fly / 2, hoist / 2)
    d = ImageDraw.Draw(im)
    white = (255, 255, 255, 255)
    # Commonwealth Star: Union Jack orta çizgisi, alttan 1/4, dış çap 3/10 hoist
    cx, cy = hoist / 2, hoist - hoist / 4
    draw_star(d, cx, cy, 0.15 * hoist, white, 7, rot=-math.pi / 2, r_in=0.15 * hoist * 4 / 9)
    # Güney Haçı — Flags Act, kesirler bayrak genişliğine (hoist) göre
    # orta çizgi fly'ı ikiye böler: x = 1.5 * hoist
    mid = 1.5 * hoist
    stars = [
        # Alpha: orta çizgi, alttan 1/6, 7 uç, çap 1/7
        (mid, hoist - hoist / 6, hoist / 7, 7),
        # Beta: orta çizginin 1/4 solu, merkezin 1/16 üstü
        (mid - hoist / 4, hoist / 2 - hoist / 16, hoist / 7, 7),
        # Gamma: orta çizgi, üstten 1/6
        (mid, hoist / 6, hoist / 7, 7),
        # Delta: sağa 2/9, (merkez+1/16)+1/15 üstü
        (mid + 2 * hoist / 9, hoist / 2 - hoist / 16 - hoist / 15, hoist / 7, 7),
        # Epsilon: sağa 1/10, merkezin 1/24 altı, 5 uç, çap 1/12
        (mid + hoist / 10, hoist / 2 + hoist / 24, hoist / 12, 5),
    ]
    for x, y, diam, n in stars:
        rin = (diam / 2) * 4 / 9
        draw_star(d, x, y, diam / 2, white, n, rot=-math.pi / 2, r_in=rin)
    return finish(im, "avustralya")


def main():
    os.makedirs(OUT, exist_ok=True)
    turkiye()
    abd()
    almanya()
    fransa()
    italya()
    japonya()
    brezilya()
    misir()
    hindistan()
    avustralya()
    print("TAMAM")


if __name__ == "__main__":
    main()
