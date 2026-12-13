# Topographic contour lines for the cover (Standar Grand Design: thin grey contours on white).
# Smooth random field -> marching squares -> midpoint-smoothed SVG curves in a 1280x720 box.
import numpy as np
from scipy.ndimage import gaussian_filter
from skimage import measure
rng=np.random.default_rng(11)
W,H=1280,720;s=5
f=gaussian_filter(rng.standard_normal((H//s+1,W//s+1)),sigma=(26,34),mode='reflect')
yy,xx=np.mgrid[0:f.shape[0],0:f.shape[1]]
f=(f-f.min())/(f.max()-f.min())
f+=0.0011*xx-0.0006*yy
f=(f-f.min())/(f.max()-f.min())
def curve(c):
    p=measure.approximate_polygon(c,tolerance=.25)[:,::-1]*s
    if len(p)<4:return ''
    o=f'M{p[0][0]:.0f} {p[0][1]:.0f}'
    for a,b in zip(p[1:-1],p[2:]):
        m=(a+b)/2;o+=f'Q{a[0]:.0f} {a[1]:.0f} {m[0]:.0f} {m[1]:.0f}'
    return o+f'L{p[-1][0]:.0f} {p[-1][1]:.0f}'
d=''.join(curve(c) for lv in np.linspace(.04,.96,24) for c in measure.find_contours(f,lv) if len(c)>=20)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><path d="{d}" fill="none" stroke="#cdd3da" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>'
open('assets/contour.svg','w').write(svg);print(len(svg))
