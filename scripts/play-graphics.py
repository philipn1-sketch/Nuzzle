#!/usr/bin/env python3
"""Google Play graphics for Nuzzle, made from the App Store set.

Play asks for 9:16 phone screenshots, so each App Store image (1320 x 2868) is widened to 1613 x 2868 by
stretching its own edge colour out to the sides. Also writes the 512 px icon and the 1024 x 500 feature
graphic.

    python3 -I scripts/play-graphics.py            # English
    python3 -I scripts/play-graphics.py fr de      # other languages too
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(ROOT, 'docs', 'appstore', 'screenshots')
OUT = os.path.join(ROOT, 'docs', 'play')
SANS = '/System/Library/Fonts/SFNS.ttf'


def widen(path, out):
    shot = Image.open(path).convert('RGB')
    w = round(shot.height * 9 / 16)
    pad = (w - shot.width) // 2
    image = Image.new('RGB', (w, shot.height))
    image.paste(shot.crop((0, 0, 1, shot.height)).resize((pad, shot.height)), (0, 0))
    image.paste(shot.crop((shot.width - 1, 0, shot.width, shot.height)).resize((w - pad - shot.width, shot.height)),
                (pad + shot.width, 0))
    image.paste(shot, (pad, 0))
    image.save(out, quality=92)


def font(size, weight):
    f = ImageFont.truetype(SANS, size)
    # Set each axis by name: normal width, the optical size for the text size, and the weight asked for.
    values = {b'Width': 100, b'Optical Size': min(96, max(17, size)), b'GRAD': 400, b'Weight': weight}
    try:
        f.set_variation_by_axes([values.get(a['name'], a['default']) for a in f.get_variation_axes()])
    except Exception:
        pass
    return f


def feature(out):
    """Night purple with the icon on the left and the name and line on the right."""
    top, bottom = (36, 22, 48), (20, 13, 28)
    image = Image.new('RGB', (1024, 500))
    column = Image.new('RGB', (1, 500))
    column.putdata([tuple(round(a + (b - a) * y / 499) for a, b in zip(top, bottom)) for y in range(500)])
    image.paste(column.resize((1024, 500)))
    icon = Image.open(os.path.join(ROOT, 'assets', 'icon.png')).convert('RGBA').resize((300, 300), Image.LANCZOS)
    mask = Image.new('L', (300, 300), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 300, 300), 66, fill=255)
    image.paste(icon, (90, 100), mask)
    draw = ImageDraw.Draw(image)
    draw.text((450, 160), 'Nuzzle', font=font(104, 700), fill=(250, 240, 246))
    draw.text((454, 290), 'A calm feeding tracker', font=font(44, 500), fill=(232, 160, 182))
    draw.text((454, 345), 'for the middle of the night', font=font(44, 500), fill=(196, 176, 200))
    image.save(out)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    Image.open(os.path.join(ROOT, 'assets', 'icon.png')).convert('RGB').resize((512, 512), Image.LANCZOS).save(
        os.path.join(OUT, 'icon-512.png'))
    feature(os.path.join(OUT, 'feature.png'))
    for lang in sys.argv[1:] or ['en']:
        os.makedirs(os.path.join(OUT, lang), exist_ok=True)
        for name in sorted(os.listdir(os.path.join(SHOTS, lang))):
            if name.endswith('.jpg'):
                widen(os.path.join(SHOTS, lang, name), os.path.join(OUT, lang, name))
    print(OUT)
