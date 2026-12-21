"""Fonds de story 1080x1920. Pour changer de DA : modifier la palette, puis relancer."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1080, 1920
NOIR = (10, 10, 12)
BLANC = (240, 240, 242)
LAVANDE, BLEU, MENTHE, PECHE, ROSE = (184,169,255), (158,197,255), (164,232,204), (255,196,168), (246,180,214)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonds")
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def base(c=NOIR):
    return np.zeros((H, W, 3), np.float32) + np.array(c, np.float32)

def mix(img, color, alpha):
    a = alpha[..., None]
    return img * (1 - a) + np.array(color, np.float32) * a

def halo(img, color, cx, cy, rx, ry, force):
    d = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
    return mix(img, color, np.exp(-d * 2.2) * force)

def traits(img, color, force, dessin):
    s = 3  # suréchantillonnage pour des traits nets
    m = Image.new("L", (W * s, H * s), 0)
    dessin(ImageDraw.Draw(m), s)
    a = np.asarray(m.resize((W, H), Image.LANCZOS), np.float32) / 255
    return mix(img, color, a * force)

def save(img, nom, seed):
    grain = np.random.default_rng(seed).normal(0, 2.4, (H, W, 1))
    Image.fromarray(np.clip(img + grain, 0, 255).astype(np.uint8)).save(f"{OUT}/{nom}.png", optimize=True)

# 1. Aube : halo lavande en haut
i = halo(base(), LAVANDE, 540, -80, 900, 700, .55)
save(i, "01_halo_lavande", 1)

# 2. Horizon : lueur pêche en bas
i = halo(base(), PECHE, 540, 2020, 1000, 620, .60)
i = halo(i, ROSE, 900, 1900, 600, 400, .25)
save(i, "02_horizon_peche", 2)

# 3. Diagonale bleu / menthe
i = halo(base(), BLEU, 1080, 120, 750, 750, .50)
i = halo(i, MENTHE, 0, 1800, 750, 750, .38)
save(i, "03_diagonale_bleu_menthe", 3)

# 4. Grille fine
def grille(d, s):
    for x in range(0, W + 1, 120): d.line([(x*s, 0), (x*s, H*s)], fill=255, width=s)
    for y in range(0, H + 1, 120): d.line([(0, y*s), (W*s, y*s)], fill=255, width=s)
i = halo(base(), BLEU, 540, 300, 650, 550, .30)
g = traits(i, BLANC, .22, grille)
fondu = np.clip(np.abs(yy - 960) / 960, .15, 1)[..., None]
save(i + (g - i) * fondu, "04_grille", 4)

# 5. Orbites concentriques
def orbites(d, s):
    for r in range(260, 1500, 170):
        d.ellipse([(1080-r)*s, (1920-r)*s, (1080+r)*s, (1920+r)*s], outline=255, width=2*s)
i = halo(base(), LAVANDE, 1080, 1920, 800, 800, .50)
save(traits(i, BLANC, .14, orbites), "05_orbites", 5)

# 6. Carte verre au centre (question / sondage)
box = [80, 560, 1000, 1360]
i = halo(base(), ROSE, 80, 520, 560, 560, .48)
i = halo(i, BLEU, 1020, 1420, 560, 560, .48)
flou = np.asarray(Image.fromarray(i.astype(np.uint8)).filter(ImageFilter.GaussianBlur(40)), np.float32)
i = traits(i, (0,0,0), 1, lambda d, s: None)
m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rounded_rectangle(box, 56, fill=255)
a = np.asarray(m, np.float32)[..., None] / 255
i = i * (1 - a) + mix(flou, BLANC, np.full((H, W), .06, np.float32)) * a
i = traits(i, BLANC, .22, lambda d, s: d.rounded_rectangle([v*s for v in box], 56*s, outline=255, width=2*s))
save(i, "06_carte_verre", 6)

# 7. Cadre minimal
i = halo(base(), MENTHE, 540, 1960, 700, 420, .38)
i = traits(i, BLANC, .20, lambda d, s: d.rounded_rectangle([48*s, 48*s, (W-48)*s, (H-48)*s], 40*s, outline=255, width=2*s))
i = traits(i, MENTHE, .9, lambda d, s: d.rounded_rectangle([490*s, 190*s, 590*s, 198*s], 4*s, fill=255))
save(i, "07_cadre_minimal", 7)

# 8. Trame de points
def points(d, s):
    for y in range(30, H, 54):
        for x in range(27, W, 54):
            d.ellipse([(x-3)*s, (y-3)*s, (x+3)*s, (y+3)*s], fill=255)
i = halo(base(), PECHE, 1100, 200, 620, 620, .34)
g = traits(i, BLANC, .30, points)
fondu = np.clip(((yy / H) - .45) * 1.8, 0, 1)[..., None]
save(i + (g - i) * fondu, "08_points", 8)

# 9. Vagues de signal
def vagues(d, s):
    x = np.arange(0, W + 8, 8)
    for k in range(16):
        y = 1560 + k*22 + 90*np.sin(x/190 + k*.22) * np.sin(x/520 + .6)
        d.line([(int(a*s), int(b*s)) for a, b in zip(x, y)], fill=255, width=2*s)
i = halo(base(), LAVANDE, 200, 1750, 700, 450, .34)
i = halo(i, BLEU, 950, 1800, 600, 450, .30)
save(traits(i, BLANC, .26, vagues), "09_vagues", 9)

# 10. Version claire (pour casser le rythme)
i = base((238, 237, 234))
i = halo(i, LAVANDE, 0, 100, 800, 700, .65)
i = halo(i, PECHE, 1080, 1850, 800, 700, .65)
i = halo(i, MENTHE, 1100, 500, 500, 500, .35)
save(i, "10_clair_pastel", 10)

# Planche d'aperçu
noms = sorted(os.listdir(OUT))
planche = Image.new("RGB", (5*360 + 6*24, 2*640 + 3*24), (58, 58, 62))
for n, f in enumerate(noms):
    planche.paste(Image.open(f"{OUT}/{f}").resize((360, 640), Image.LANCZOS), (24 + (n%5)*384, 24 + (n//5)*664))
planche.save(os.path.join(os.path.dirname(OUT), "apercu.png"))
