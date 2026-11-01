from pathlib import Path
import re,html
source=Path('content/script.md').read_text()
sections=re.split(r'(?=^## \d{2}장)',source,flags=re.M)
content=[]
for section in filter(str.strip,sections):
 head,body=section.strip().split('\n',1)
 blocks=[]
 for para in re.split(r'\n\s*\n',body.strip()):
  lines=[]
  for line in para.splitlines():
   if re.fullmatch(r'\[[^\]]+\]',line):
    lines.append('<span class="cue">'+html.escape(line)+'</span>')
   else:lines.append('<span class="speech">'+html.escape(line)+'</span>')
  blocks.append('<p>'+''.join(lines)+'</p>')
 content.append('<section class="slide"><h2>'+html.escape(head[3:])+'</h2>'+''.join(blocks)+'</section>')
css='''
@page {size:A4 portrait; margin:15mm 16mm;}
* {box-sizing:border-box;}
html {background:#e8edf0; color:#16232d; font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;}
body {margin:0;}
.slide {width:210mm; min-height:297mm; margin:20px auto; padding:15mm 16mm; background:white; box-shadow:0 2px 14px #142c3c18;}
h2 {font-size:18pt; line-height:1.4; margin:0 0 6mm; padding-bottom:3mm; border-bottom:1.5pt solid #263e4b; word-break:keep-all;}
p {font-size:12pt; line-height:1.6; margin:0 0 2.7mm; overflow-wrap:anywhere; word-break:keep-all; orphans:2; widows:2;}
.cue {display:block; color:#006879; font-weight:650; font-size:10pt; line-height:1.5; margin:0 0 1.2mm; border-left:2pt solid #1b8191; padding-left:2mm;}
.speech {display:block;}
@media print {html {background:#fff;} .slide {width:auto; min-height:0; margin:0; padding:0; box-shadow:none; break-before:page;} .slide:first-child {break-before:auto;} h2 {break-after:avoid;} .cue {break-after:avoid; print-color-adjust:exact; -webkit-print-color-adjust:exact;} p {break-inside:avoid;}}
@media screen and (max-width:820px) {.slide {width:100%; min-height:0; margin:0 auto 12px; padding:24px;}}
'''
out='<!doctype html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>한 걸음 내딛는 에이전트 시간 · 25장 발표 원고</title><style>'+css+'</style></head><body>\n'+'\n'.join(content)+'\n</body></html>\n'
Path('content/script.html').write_text(out)
print('HTML sections:',len(content))
