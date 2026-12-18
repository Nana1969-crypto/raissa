import onnxruntime as ort, numpy as np, sys, glob, os
from PIL import Image
M='/root/.cache/huggingface/hub/models--Xenova--modnet/snapshots/fa2fa546052fba4c08921230a26cc69a333fca12/onnx/model.onnx'
so=ort.SessionOptions(); so.intra_op_num_threads=4
s=ort.InferenceSession(M,so,providers=['CPUExecutionProvider'])
inp=s.get_inputs()[0].name
def matte(path, out):
    im=Image.open(path).convert('RGB'); W,H=im.size
    w,h=512,896  # múltiplos de 32, ~proporção 9:16
    x=np.asarray(im.resize((w,h),Image.BILINEAR),dtype=np.float32)/255.
    x=((x-.5)/.5).transpose(2,0,1)[None]
    a=s.run(None,{inp:x})[0][0,0]
    m=Image.fromarray((a*255).clip(0,255).astype('uint8')).resize((W,H),Image.BILINEAR)
    rgba=im.copy(); rgba.putalpha(m); rgba.save(out)
if __name__=='__main__':
    frames=[int(x) for x in sys.argv[2].split(',')] if ',' in sys.argv[2] else range(int(sys.argv[2].split('-')[0]),int(sys.argv[2].split('-')[1]))
    os.makedirs(sys.argv[1],exist_ok=True)
    for f in frames: matte(f'frames/{f:05d}.jpg', f'{sys.argv[1]}/{f:05d}.png')
