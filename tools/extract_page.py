"""Extract the embedded scan of one PDF page. usage: extract_page.py pdf pageindex outdir"""
import sys, pypdf
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
pdf, i, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
page = pypdf.PdfReader(pdf).pages[i]
for k, im in enumerate(page.images):
    img = im.image.convert('L')
    img.save(f'{out}/p{i}_{k}.png', compress_level=1)
    t = img.copy(); t.thumbnail((2000, 2000)); t.save(f'{out}/p{i}_{k}_small.jpg', quality=85)
    print(i, k, im.name, img.size, 'page pt', [float(x) for x in page.mediabox[2:]], flush=True)
