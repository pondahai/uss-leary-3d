import sys; sys.path.insert(0,'tools')
from tile import *
# draw expected frame positions in green: X=1.75*f (f<=110), +14 aft of the plug
def fr(o,X0,X1,ppf):
    for f in range(0,212,5):
        X=1.75*f+(14 if f>110 else 0)
        if X0<=X<=X1:
            x=int((X1-X)*ppf); cv2.line(o,(x,0),(x,o.shape[0]),(0,160,0),2); cv2.putText(o,f'f{f}',(x+2,o.shape[0]-6),0,.6,(0,130,0),2)
    return o
R=[]
for p,X0,X1 in [('super',70,120),('super',120,170),('super',170,220),('super',220,270),('super',270,320),('nav',100,150),('nav',120,170),('o3',100,150),('o3',125,175)]:
    R.append(fr(tile(p,X0,X1,-3,3,38,5),X0,X1,38))
cv2.imwrite('reference/leary/tiles/strips.png',np.vstack(R))
