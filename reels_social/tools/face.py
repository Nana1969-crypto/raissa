import cv2, json, glob, numpy as np, sys
S=sys.argv[1]
fs=sorted(glob.glob(f'{S}/frames/*.jpg'))
cc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
res=[]
for k in range(0,len(fs),3):
    im=cv2.imread(fs[k]); g=cv2.cvtColor(cv2.resize(im,(540,960)),cv2.COLOR_BGR2GRAY)
    f=cc.detectMultiScale(g,1.1,5,minSize=(50,50))
    if len(f): x,y,w,h=max(f,key=lambda r:r[2]*r[3]); res.append([k,float(x+w/2)*2,float(y+h/2)*2,float(w)*2])
    else: res.append([k,None,None,None])
json.dump(res,open(f'{S}/faces_raw.json','w'))
print(len(res), sum(r[1] is None for r in res))
