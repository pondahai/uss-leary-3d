import sys; sys.path.insert(0,'tools')
from tile import *
rows=[tile('main',X,X+50,-3,3,38,5) for X in range(0,400,50)]
cv2.imwrite('reference/leary/tiles/frames.png',np.vstack(rows))
