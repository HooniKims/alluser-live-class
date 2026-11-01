#!/usr/bin/env python3
"""Audit editable lecture prose; approved literal copy is counted separately.
The user explicitly froze prompts/glossary and the two source briefs.
Actual grep runs on the normalized editable text, not on code identifiers.
"""
from pathlib import Path
from html.parser import HTMLParser
import json,re,subprocess,sys,html,hashlib
root=Path(__file__).resolve().parents[2]
contract=json.loads((root/'content/round22-contract.json').read_text())
class Text(HTMLParser):
 def __init__(self):super().__init__();self.parts=[];self.skip=0
 def handle_starttag(self,tag,attrs):
  if tag in ['style','script']:self.skip+=1
 def handle_endtag(self,tag):
  if tag in ['style','script']:self.skip-=1
  if tag in ['p','li','h1','h2','h3','h4','tr','section','article','div']:self.parts.append('\n')
 def handle_data(self,data):
  if not self.skip:self.parts.append(data)
def plain(s):
 p=Text();p.feed(s);return ''.join(p.parts)
def normalized(s):return s.replace('**','').replace('\u200b','').replace('\u2060','').replace('\xa0',' ')
fixed=[contract['prompts'][k] for k in ['promise','work','fix','skill','reuse','E1','M1']]+[x[2] for x in contract['glossary']]
fixed=[normalized(x) for x in fixed]
pattern=r'신입|직원|약속 메모|업무 매뉴얼|정말|매우|핵심적으로|획기적|강력한|완벽하게|놀랍게도|걱정하지[ ]*마세요|누구나 쉽게|어렵지 않아요|괜찮아요|남겨|남깁|남긴|남기|보다[ ,]|아니라|해야[ ]*(해요|합니다)|반드시|핵심은.*입니다|하는 것이 중요합니다|다음과 같습니다|살펴보겠습니다|[가-힣](고|며|면|지만|어서|아서),|이 장은.*만들었어요|연수용으로 준비|[😀-🙏🚀-🛿]|—'
node="import{readFileSync}from'node:fs';import{splitSlides}from'./public/markdown.js';console.log(JSON.stringify(splitSlides(readFileSync('content/lecture.md','utf8')).map(s=>s.html)))"
rendered=json.loads(subprocess.check_output(['node','--input-type=module','-e',node],cwd=root,text=True))
texts={f'화면 {i+1:02}장':plain(s) for i,s in enumerate(rendered)}
for rel in ['content/lecture.md','content/script.md','content/script.html',*[str(p.relative_to(root)) for p in (root/'content/folders').rglob('*') if p.is_file() and p.suffix in ['.md','.txt','.csv']],*[str(p.relative_to(root)) for p in (root/'content/samples').glob('*.md')]]:
 texts[rel]=plain((root/rel).read_text()) if rel.endswith('.html') else (root/rel).read_text()
exceptions=[];editable=[];headings=[];kickers=[]
baseline=json.loads((root/'verification/round22/baseline.json').read_text())
for label,raw in texts.items():
 if label in baseline['briefs']:
  assert hashlib.sha256((root/label).read_bytes()).hexdigest()==baseline['briefs'][label], 'Frozen source brief changed'
  exceptions.append({'file':label,'kind':'unchanged source brief','occurrences':1,'patternMatches':len(re.findall(pattern,raw))})
  continue
 if label.endswith('.csv'):continue  # Table headers and source values are data, not prose.
 text=normalized(raw)
 for phrase in fixed:
  n=text.count(phrase)
  if n:exceptions.append({'file':label,'kind':'approved literal','occurrences':n,'patternMatches':n*len(re.findall(pattern,phrase))});text=text.replace(phrase,'[확정 원문 보존]')
 for line in text.splitlines():
  if re.match(r'^#{1,6} .*[:：—]',line):headings.append({'file':label,'line':line})
 editable.extend(f'{label}\t{line}' for line in text.splitlines())
for i,markup in enumerate(rendered):
 if re.search(r'class="(?:hero-kicker|meme-tag|eyebrow)"',markup):kickers.append(i+1)
# Explicit grep after literal masking. A nonzero return other than 1 is an error.
scan=subprocess.run(['grep','-nE',pattern],input='\n'.join(editable),text=True,capture_output=True)
if scan.returncode not in [0,1]:raise SystemExit(scan.stderr)
findings=scan.stdout.splitlines()
report={'round':22,'scope':'25 rendered slides, host notes, script MD/HTML, all 9 download source folders, current samples; historical archives excluded','editableForbiddenMatches':len(findings),'findings':findings,'forbiddenHeadings':headings,'kickerSlides':kickers,'approvedLiteralPatternMatches':sum(x['patternMatches'] for x in exceptions),'approvedLiteralOccurrences':sum(x['occurrences'] for x in exceptions),'exceptions':exceptions,'manualReviewRequired':['decorative three-part lists','unhelpful metaphor','excess bold','conclusion and concrete artifact first'],'ok':not findings and not headings and not kickers}
out=root/'verification/round22/style-audit.json';out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='exceptions'},ensure_ascii=False,indent=2));sys.exit(0 if report['ok'] else 1)
