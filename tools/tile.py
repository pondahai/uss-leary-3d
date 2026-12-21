"""Rectified, gridded tiles in ship coordinates.
X = feet aft of FP, Y = feet to starboard (plans, port up) or feet above DWL (profiles).
usage: tile.py plate:X0:X1:Y0:Y1:name[:px_per_ft[:grid]] ...
Calibration points are in 2000-wide thumbnail pixels."""
import sys, json, numpy as np, cv2
cal=json.load(open('tools/calib.json')); cache={}
def load(p):
    if p not in cache: cache[p]=cv2.imread(f'reference/leary/pages/p{p}_0.png',0)
    return cache[p]
def tile(plate,X0,X1,Y0,Y1,ppf=40,grid=5):
    c=cal[plate]; im=load(c['page']); s=im.shape[1]/2000
    (xa,Xa,ya),(xb,Xb,yb)=c['a'],c['b']       # thumb x, ship X, centreline/DWL thumb y
    sx=(xb-xa)/(Xb-Xa); slope=(yb-ya)/(xb-xa); sy=c['sy']; up=c.get('profile',False)
    def pt(X,Y):
        x=xa+(X-Xa)*sx; return [x*s,(ya+(x-xa)*slope+(-Y if up else Y)*sy)*s]
    W,H=int((X1-X0)*ppf),int((Y1-Y0)*ppf)
    # bow to the right: X1 (aft) at left
    top,bot=(Y1,Y0) if up else (Y0,Y1)
    src=np.float32([pt(X1,top),pt(X0,top),pt(X1,bot)]); dst=np.float32([[0,0],[W,0],[0,H]])
    M=cv2.getAffineTransform(dst,src)
    o=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderValue=255)
    o=cv2.cvtColor(o,cv2.COLOR_GRAY2BGR); ov=o.copy()
    X=np.ceil(X0/grid)*grid
    while X<=X1:
        x=int((X1-X)*ppf); cv2.line(ov,(x,0),(x,H),(255,120,0),1); cv2.putText(ov,f'{X:g}',(x+2,14),0,.5,(0,0,255),1); X+=grid
    Y=np.ceil(Y0/grid)*grid
    while Y<=Y1:
        y=int((Y1-Y)*ppf) if up else int((Y-Y0)*ppf); cv2.line(ov,(0,y),(W,y),(255,120,0),1); cv2.putText(ov,f'{Y:g}',(2,y-2),0,.5,(0,0,255),1); Y+=grid
    return cv2.addWeighted(ov,.6,o,.4,0)
if __name__=='__main__':
    for a in sys.argv[1:]:
        p,X0,X1,Y0,Y1,n,*r=a.split(':'); r=[float(v) for v in r]
        o=tile(p,float(X0),float(X1),float(Y0),float(Y1),*r); cv2.imwrite(f'reference/leary/tiles/{n}.png',o); print(n,o.shape)
