"""Crop scans. usage: crop.py out  page:x0:y0:x1:y1:outname[:maxpx] ...  (coords as fractions of 2000-wide thumbnail px)"""
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
out=sys.argv[1]; cache={}
for a in sys.argv[2:]:
    p,x0,y0,x1,y1,n,*m=a.split(':')
    im=cache.setdefault(p,None) or Image.open(f'reference/leary/pages/p{p}_0.png'); cache[p]=im
    s=im.width/2000
    c=im.crop([int(float(v)*s) for v in(x0,y0,x1,y1)]); mx=int(m[0]) if m else 1900
    c.thumbnail((mx,mx),Image.LANCZOS); c.save(f'{out}/{n}.png'); print(n,c.size)
