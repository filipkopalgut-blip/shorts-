import sys,glob
from PIL import Image
fs=sorted(glob.glob('prev/*.png'))
ims=[Image.open(f) for f in fs]
w,h=ims[0].size; n=len(ims); cols=min(n,4); rows=(n+cols-1)//cols
m=Image.new('RGB',(cols*w,rows*h))
for i,im in enumerate(ims): m.paste(im,((i%cols)*w,(i//cols)*h))
m.save(sys.argv[1])
