"""Required participant and full-HD presentation contact sheets; JPEG 80."""
import json, sys, math
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
root=Path(sys.argv[1]); rows=json.loads((root/'contact-input.json').read_text())
for group in ('participant-1366x768','presentation-1920x1080'):
 selected=sorted((r for r in rows if r['group']==group),key=lambda r:r['slide'])
 if not selected:
  continue
 w,h,columns=384,244,5
 canvas=Image.new('RGB',(w*columns,h*math.ceil(len(selected)/columns)), '#eef1ef')
 draw=ImageDraw.Draw(canvas)
 for i,row in enumerate(selected):
  im=Image.open(root/row['file']).convert('RGB');im=ImageOps.contain(im,(w-10,h-28))
  x=(i%columns)*w+5;y=(i//columns)*h+24
  canvas.paste(im,(x,y));draw.text((x,y-18),f"Slide {row['slide']:02d} / {group} / light",fill='#142a28')
 canvas.save(root/f'contact-{group}.jpg',quality=80,optimize=True)
