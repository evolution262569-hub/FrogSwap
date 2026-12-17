from PIL import Image
from pathlib import Path
import sys, subprocess, tempfile, os
root=Path(__file__).resolve().parent.parent
W,H=160,144; cols=12; count=213 # 1+51+51+31+29+29+21
for src in sorted((root/'assets/skins').glob('frog_group*.png')):
 name=src.stem.split('_')[-1]
 with tempfile.TemporaryDirectory() as tmp:
  raw=Path(tmp)/'skin.raw'; frames=Path(tmp)/'frames.raw'; raw.write_bytes(Image.open(src).convert('RGBA').tobytes())
  ready=Path('/tmp')/(name+'.frames')
  if '--reuse' in sys.argv and ready.exists(): data=ready.read_bytes()
  else:
   subprocess.run(['node',str(root/'tools/bake.cjs'),name,str(raw),str(frames)],check=True); data=frames.read_bytes()
  assert len(data)==count*W*H*4, (name,len(data))
  sheet=Image.new('RGBA',(cols*W,((count+cols-1)//cols)*H))
  for i in range(count):
   frame=Image.frombytes('RGBA',(W,H),data[i*W*H*4:(i+1)*W*H*4]); sheet.paste(frame,((i%cols)*W,(i//cols)*H))
   if i==0:
    # Common crop gives every skin the same dimensions; renderer anchor is preserved in game sheets.
    frame.crop((21,25,139,95)).save(root/'assets/skins'/('frog_preview_'+src.stem.removeprefix('frog_')+'.png'))
  sheet.save(root/'assets/frames'/f'{name}.png',optimize=True)
