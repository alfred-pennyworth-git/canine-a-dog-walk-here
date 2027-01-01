"""App icons from art/stevie-plain.png (Stevie, edited from her portrait): her head with a question mark above it.
Run once after changing the picture; needs Pillow."""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

TEAL = (18, 122, 127)
FONTS = ['/usr/share/fonts/truetype/noto/NotoSans-Black.ttf', '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf',
         '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
FONT = next(p for p in FONTS if os.path.exists(p))

def head_top(im):
    px, w = im.load(), im.width
    return next(y for y in range(im.height) if any(sum(px[x, y][:3]) < 600 for x in range(w // 3, 2 * w // 3, 4)))

def question(im, band, scale=0.9, centre_x=None):
    """Draw a teal '?' with a thin black outline and a soft shadow, filling most of the band above the head."""
    d = ImageDraw.Draw(im)
    size = int(band * scale)
    font = ImageFont.truetype(FONT, size)
    line = max(2, round(size / 55))
    l, t, r, b = d.textbbox((0, 0), '?', font=font, stroke_width=line)
    x = (centre_x or im.width // 2) - (l + r) // 2
    y = (band - (b - t)) // 2 - t
    shadow = Image.new('L', im.size, 0)
    ImageDraw.Draw(shadow).text((x + band // 40, y + band // 25), '?', font=font, fill=80, stroke_width=line)
    im.paste(Image.new('RGB', im.size, (40, 40, 40)), (0, 0), shadow.filter(ImageFilter.GaussianBlur(band / 40)))
    ImageDraw.Draw(im).text((x, y), '?', font=font, fill=TEAL, stroke_width=line, stroke_fill=(0, 0, 0))

src = Image.open('art/stevie-plain.png').convert('RGB')
top = head_top(src)

# Full picture with the question mark (for sharing, the README, a splash).
full = src.copy()
question(full, top, scale=0.78)
full.save('art/stevie-question.png')

# Square icon: a band above the head for the '?', then her head and chest.
band = int(src.width * 0.27)
y0 = max(0, top - band)
sq = Image.new('RGB', (src.width, src.width), 'white')
sq.paste(src.crop((0, y0, src.width, y0 + src.width)), (0, 0))
question(sq, top - y0, scale=0.95)
big = sq.resize((1024, 1024), Image.LANCZOS)
for size, name in [(180, 'icon-180.png'), (192, 'icon-192.png'), (512, 'icon-512.png')]:
    big.resize((size, size), Image.LANCZOS).save(name)
# Maskable: Android may crop to a circle, so keep everything inside the middle 80%.
mask = Image.new('RGB', (1024, 1024), 'white')
mask.paste(big.resize((820, 820), Image.LANCZOS), (102, 204))  # sits on the bottom edge, so her chest runs off it
mask.resize((512, 512), Image.LANCZOS).save('icon-maskable-512.png')
print('head top', top, 'icons written')
