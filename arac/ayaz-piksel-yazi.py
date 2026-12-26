"""Fındık ile Ayaz'ın piksel yazı tipini üretir: findik-ile-ayaz/yazi/akkoy.woff2

Harfler aşağıdaki çizimlerden gelir; '#' bir pikseldir. Bir piksel 100 birim, harf boyu 7 pikseldir;
CSS'te yazı boyu 10 pikselin katı olunca her kare ekrana tam oturur.

    python3 -m pip install fonttools brotli
    python3 arac/ayaz-piksel-yazi.py
"""
import os

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

P = 100
# Büyük harfler ve rakamlar: 7 satır
UZUN = {
    'A': '.##. #..# #..# #### #..# #..# #..#',
    'B': '###. #..# #..# ###. #..# #..# ###.',
    'C': '.##. #..# #... #... #... #..# .##.',
    'D': '###. #..# #..# #..# #..# #..# ###.',
    'E': '#### #... #... ###. #... #... ####',
    'F': '#### #... #... ###. #... #... #...',
    'G': '.### #... #... #.## #..# #..# .###',
    'H': '#..# #..# #..# #### #..# #..# #..#',
    'I': '### .#. .#. .#. .#. .#. ###',
    'J': '..## ...# ...# ...# ...# #..# .##.',
    'K': '#..# #..# #.#. ##.. #.#. #..# #..#',
    'L': '#... #... #... #... #... #... ####',
    'M': '#...# ##.## #.#.# #.#.# #...# #...# #...#',
    'N': '#...# ##..# ##..# #.#.# #..## #..## #...#',
    'O': '.##. #..# #..# #..# #..# #..# .##.',
    'P': '###. #..# #..# ###. #... #... #...',
    'Q': '.##. #..# #..# #..# #..# #.#. .#.#',
    'R': '###. #..# #..# ###. #.#. #..# #..#',
    'S': '.### #... #... .##. ...# ...# ###.',
    'T': '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
    'U': '#..# #..# #..# #..# #..# #..# .##.',
    'V': '#...# #...# #...# #...# .#.#. .#.#. ..#..',
    'W': '#...# #...# #...# #.#.# #.#.# ##.## #...#',
    'X': '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
    'Y': '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',
    'Z': '#### ...# ..#. ..#. .#.. #... ####',
    '0': '.##. #..# #.## #..# ##.# #..# .##.',
    '1': '.#. ##. .#. .#. .#. .#. ###',
    '2': '.##. #..# ...# ..#. .#.. #... ####',
    '3': '###. ...# ...# .##. ...# ...# ###.',
    '4': '#..# #..# #..# #### ...# ...# ...#',
    '5': '#### #... ###. ...# ...# #..# .##.',
    '6': '.##. #... #... ###. #..# #..# .##.',
    '7': '#### ...# ...# ..#. ..#. .#.. .#..',
    '8': '.##. #..# #..# .##. #..# #..# .##.',
    '9': '.##. #..# #..# .### ...# ...# .##.',
    'b': '#... #... ###. #..# #..# #..# ###.',
    'd': '...# ...# .### #..# #..# #..# .###',
    'f': '.## #.. ### #.. #.. #.. #..',
    'h': '#... #... ###. #..# #..# #..# #..#',
    'k': '#... #... #..# #.#. ##.. #.#. #..#',
    'l': '#. #. #. #. #. #. .#',
    't': '#.. #.. ### #.. #.. #.. .##',
    '!': '# # # # # . #',
    '?': '.##. #..# ...# ..#. .#.. .... .#..',
    '/': '...# ...# ..#. ..#. .#.. .#.. #...',
    '(': '.# #. #. #. #. #. .#',
    ')': '#. .# .# .# .# .# #.',
    '%': '#..# #..# ..#. ..#. .#.. #..# #..#',
    '&': '.#.. #.#. #.#. .#.. #.## #.#. .#.#',
    '+': '..... ..#.. ..#.. ##### ..#.. ..#.. .....',
    '=': '.... .... #### .... #### .... ....',
    '*': '..... #.#.# .###. ##### .###. #.#.# .....',
    '#': '.#.#. .#.#. ##### .#.#. ##### .#.#. .#.#.',
    '<': '..# .#. .#. #.. .#. .#. ..#',
    '>': '#.. .#. .#. ..# .#. .#. #..',
    '[': '## #. #. #. #. #. ##',
    ']': '## .# .# .# .# .# ##',
    '{': '.## .#. .#. #.. .#. .#. .##',
    '}': '##. .#. .#. ..# .#. .#. ##.',
    '|': '# # # # # # #',
    '\\': '#... #... .#.. .#.. ..#. ..#. ...#',
    '$': '..#.. .#### #.#.. .###. ..#.# ####. ..#..',
    '@': '.###. #...# #.### #.#.# #.### #.... .###.',
    '×': '..... ..... #...# .#.#. ..#.. .#.#. #...#',
    '÷': '..... ..#.. ..... ##### ..... ..#.. .....',
    '−': '..... ..... ..... ##### ..... ..... .....',
    '←': '..... ..#.. .#... ##### .#... ..#.. .....',
    '→': '..... ..#.. ...#. ##### ...#. ..#.. .....',
    '↑': '..... ..#.. .###. #.#.# ..#.. ..#.. ..#..',
    '↓': '..... ..#.. ..#.. ..#.. #.#.# .###. ..#..',
    '✓': '..... ..... ....# ...#. #.#.. .#... .....',
    '♥': '..... .#.#. ##### ##### .###. ..#.. .....',
    '€': '..### .#... ####. .#... ####. .#... ..###',
}
# Küçük harfler: üçüncü satırdan başlar, 5 satır; fazlası satırın altına iner
KISA = {
    'a': '.##. ...# .### #..# .###',
    'c': '.##. #..# #... #..# .##.',
    'e': '.##. #..# #### #... .###',
    'g': '.### #..# #..# #..# .### ...# .##.',
    'ı': '# # # # #',
    'm': '##.#. #.#.# #.#.# #.#.# #.#.#',
    'n': '###. #..# #..# #..# #..#',
    'o': '.##. #..# #..# #..# .##.',
    'p': '###. #..# #..# #..# ###. #... #...',
    'q': '.### #..# #..# #..# .### ...# ...#',
    'r': '#.## ##.. #... #... #...',
    's': '.### #... .##. ...# ###.',
    'u': '#..# #..# #..# #..# .###',
    'v': '#...# #...# .#.#. .#.#. ..#..',
    'w': '#...# #.#.# #.#.# #.#.# .#.#.',
    'x': '#..# #..# .##. #..# #..#',
    'y': '#..# #..# #..# #..# .### ...# .##.',
    'z': '#### ..#. .#.. #... ####',
    '-': '... ... ### ... ...',
    '–': '.... .... #### .... ....',
    '—': '...... ...... ###### ...... ......',
    ':': '. # . # .',
    ';': '.. .# .. .# .# #.',
    '.': '. . . . #',
    ',': '.. .. .. .# .# #.',
    '…': '..... ..... ..... ..... #.#.#',
    '_': '.... .... .... .... .... ####',
    '•': '.. ## ## .. ..',
    '·': '. . # . .',
}
# Üst satırlardan başlayan imler
UST = {'’': '.# .# #.', '‘': '.# #. #.', "'": '# # #', '“': '.#.# #.#. #.#.', '”': '.#.# .#.# #.#.', '"': '#.# #.# #.#', '°': '.#. #.# .#.', '^': '.#. #.# ...', '`': '#. .# ..', '~': '.#.# #.#. ....'}
# Türkçe harfler ve adlarda geçebilecek komşu harfler: gövde + işaret. İşaret satırı gövdenin ilk satırına göre yukarı doğrudur
NOKTA2, KISA_IM, SAPKA, CENGEL = ['#..#'], ['#..#', '.##.'], ['.##.', '#..#'], ['..#.', '.#..']
SAG, SOL, DALGA = ['..#.', '.#..'], ['.#..', '..#.'], ['.#.#', '#.#.']
BIRLESIK = {
    'ğ': ('g', KISA_IM), 'Ğ': ('G', KISA_IM), 'ö': ('o', NOKTA2), 'Ö': ('O', NOKTA2), 'ü': ('u', NOKTA2), 'Ü': ('U', NOKTA2),
    'i': ('ı', ['#']), 'j': (None, None), 'İ': ('I', ['.#.']), 'ç': ('c', CENGEL), 'Ç': ('C', CENGEL), 'ş': ('s', CENGEL), 'Ş': ('S', CENGEL),
    'â': ('a', SAPKA), 'Â': ('A', SAPKA), 'û': ('u', SAPKA), 'Û': ('U', SAPKA), 'î': ('ı', ['.#.', '#.#']), 'Î': ('I', ['.#.', '#.#']),
    'ä': ('a', NOKTA2), 'Ä': ('A', NOKTA2), 'é': ('e', SAG), 'É': ('E', SAG), 'á': ('a', SAG), 'Á': ('A', SAG), 'ó': ('o', SAG), 'Ó': ('O', SAG), 'ú': ('u', SAG), 'Ú': ('U', SAG),
    'è': ('e', SOL), 'È': ('E', SOL), 'à': ('a', SOL), 'À': ('A', SOL), 'ê': ('e', SAPKA), 'Ê': ('E', SAPKA), 'ë': ('e', NOKTA2), 'Ë': ('E', NOKTA2), 'ô': ('o', SAPKA), 'Ô': ('O', SAPKA),
    'í': ('ı', ['.#', '#.']), 'Í': ('I', ['.#', '#.']), 'ñ': ('n', DALGA), 'Ñ': ('N', DALGA),
}


def ciz():
    """Harf -> (genişlik, {(x, satır)}); satır 0 büyük harfin tepesi, 6 taban çizgisinin üstü."""
    G = {}

    def koy(h, metin, y0):
        s = metin.split()
        assert len({len(r) for r in s}) == 1, h
        G[h] = (len(s[0]), {(x, y0 + y) for y, r in enumerate(s) for x, c in enumerate(r) if c == '#'})

    for h, m in UZUN.items():
        koy(h, m, 0)
    for h, m in KISA.items():
        koy(h, m, 2)
    for h, m in UST.items():
        koy(h, m, 0)
    for h, (govde, im) in BIRLESIK.items():
        if h == 'j':
            koy(h, '.# .. .# .# .# .# .# .# #.', 0)
            continue
        w, p = G[govde]
        p, iw, kay = set(p), len(im[0]), 0
        if iw > w:  # şapkalı ı gövdeden geniş
            kay = (iw - w) // 2
            p, w = {(x + kay, y) for x, y in p}, iw
        y0 = 7 if im is CENGEL else min(y for _, y in p) - 1 - len(im)
        G[h] = (w, p | {(x, y0 + y) for y, r in enumerate(im) for x, c in enumerate(r) if c == '#'})
    G[' '] = (2, set())
    G['\u00a0'] = (2, set())
    return G


def kontur(p):
    """Pikselleri satır parçalarına, onları da düşey dikdörtgenlere birleştirir."""
    K, bitmis = [], set()
    for x, y in sorted(p, key=lambda q: (q[1], q[0])):
        if (x, y) in bitmis:
            continue
        x1 = x
        while (x1 + 1, y) in p and (x1 + 1, y) not in bitmis:
            x1 += 1
        y1 = y
        while all((a, y1 + 1) in p and (a, y1 + 1) not in bitmis for a in range(x, x1 + 1)):
            y1 += 1
        bitmis |= {(a, b) for a in range(x, x1 + 1) for b in range(y, y1 + 1)}
        K.append((x, y, x1 + 1, y1 + 1))
    return K


def uret(yol):
    G = ciz()
    ad = {h: 'u%04X' % ord(h) for h in G}
    fb = FontBuilder(10 * P, isTTF=True)
    fb.setupGlyphOrder(['.notdef'] + list(ad.values()))
    fb.setupCharacterMap({ord(h): a for h, a in ad.items()})
    glif, olcu = {}, {}
    for a, w, p in [('.notdef', 4, {(x, y) for x in range(4) for y in range(7) if x in (0, 3) or y in (0, 6)})] + [(ad[h], *G[h]) for h in G]:
        pen = TTGlyphPen(None)
        for x0, y0, x1, y1 in kontur(p):
            a0, b0, a1, b1 = x0 * P, (7 - y0) * P, x1 * P, (7 - y1) * P
            pen.moveTo((a0, b1))
            pen.lineTo((a0, b0))
            pen.lineTo((a1, b0))
            pen.lineTo((a1, b1))
            pen.closePath()
        glif[a] = pen.glyph()
        olcu[a] = ((w + 1) * P, min([x for x, _ in p], default=0) * P)
    fb.setupGlyf(glif)
    fb.setupHorizontalMetrics(olcu)
    fb.setupHorizontalHeader(ascent=10 * P, descent=-2 * P)
    fb.setupNameTable({'familyName': 'Akkoy Piksel', 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=10 * P, sTypoDescender=-2 * P, sTypoLineGap=0, usWinAscent=10 * P, usWinDescent=2 * P, sCapHeight=7 * P, sxHeight=5 * P)
    fb.setupPost()
    fb.font['head'].created = fb.font['head'].modified = 3881260800  # her üretimde aynı dosya çıksın
    fb.font.recalcTimestamp = False
    fb.font.flavor = 'woff2'
    fb.font.save(yol)
    return G


if __name__ == '__main__':
    yol = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../findik-ile-ayaz/yazi/akkoy.woff2')
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    G = uret(yol)
    print(len(G), 'harf,', os.path.getsize(yol), 'bayt')
