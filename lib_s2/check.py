# check.py <frames_dir>: finds black frames (lost WebGL context). Prints their numbers; empty output = all good.
import sys,os,numpy as np
from PIL import Image
d=sys.argv[1]
for f in sorted(os.listdir(d)):
    im=Image.open(os.path.join(d,f));im.draft('L',(135,240));a=np.asarray(im.convert('L'))
    if (a<6).mean()>.6: print(f)
