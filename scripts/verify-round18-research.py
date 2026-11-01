"""Validate local research links, review coverage, fixtures, and lecture timing."""
from pathlib import Path
from urllib.parse import unquote
import csv, hashlib, json, re
root=Path(__file__).resolve().parents[1]
a=root/'research/codex-agent'; c=root/'research/videos'; result={}
def read_csv(path):return list(csv.DictReader(path.open(encoding='utf-8-sig')))
videos=json.loads((a/'videos.json').read_text())
assert len(videos['queries'])>=10 and len(videos['videos'])>=25
reviewed=[v for v in videos['videos'] if v['review_status']=='full_transcript_reviewed']
assert len(reviewed)==8
frames=json.loads((a/'frames/manifest.json').read_text())
for v in reviewed:
 cap=json.loads((a/f'sources/caption-{v["id"]}.json').read_text())
 assert cap['reviewed_start_seconds']==0 and cap['reviewed_end_seconds']==v['duration']
 rows=[r for r in frames if r['id']==v['id']]
 assert len(rows)==11 and min(r['observedSeconds'] for r in rows)==0
 assert max(r['observedSeconds'] for r in rows)>=v['duration']-8
 assert {r.get('requestedPercent') for r in rows if 'requestedPercent' in r}==set(range(0,100,10))
 for r in rows:
  assert (a/'frames'/r['file']).is_file()
  assert hashlib.sha256((a/'frames'/r['file']).read_bytes()).hexdigest()==r['sha256']
result.update(queries=len(videos['queries']),candidates=len(videos['videos']),reviewed=8,codex_frames=len(frames))
cm=json.loads((c/'frames/C/manifest.json').read_text())
assert len(cm)==16 and cm[0]['requested']==0 and cm[-1]['requested']==2680
for r in cm: assert (c/'frames/C'/r['file']).is_file()
result['video_C_frames']=len(cm)
checked=0
for folder in [a,c]:
 for f in folder.rglob('*.md'):
  for url in re.findall(r'\[[^\]]*\]\(([^)]+)\)',f.read_text()):
   if url.startswith(('https:','http:','#','mailto:')):continue
   target=f.parent/unquote(url.split('#')[0])
   assert target.exists(),(f,url)
   checked+=1
result['local_markdown_links']=checked
fixtures=a/'fixtures'; cases=sorted(p for p in fixtures.iterdir() if p.is_dir())
assert len(cases)==7
for case in cases:
 assert (case/'AGENTS.md').is_file() and (case/'inputs').is_dir()
 skills=list(case.glob('.agents/skills/*/SKILL.md'));assert len(skills)==1
 text=skills[0].read_text();assert text.startswith('---\nname:') and '\ndescription:' in text
 assert list(case.glob('next-*'))
b=read_csv(fixtures/'B-survey/inputs/survey.csv'); unique=list({tuple(x.items()):x for x in b}.values());scores=[int(x['만족도']) for x in unique if x['만족도']]
assert (len(b),len(unique),len(scores),sum(scores))==(13,12,11,43)
n=read_csv(fixtures/'B-survey/next-survey.csv');u=list({tuple(x.items()):x for x in n}.values());nums=[int(x['만족도']) for x in u if x['만족도']];assert (len(n),len(u),len(nums),sum(nums))==(5,4,3,12)
w=read_csv(fixtures/'E1-unit/inputs/water.csv');assert sum(int(x['월요일_컵']) for x in w)==44 and sum(int(x['화요일_컵']) for x in w)==35
classes=read_csv(fixtures/'M2-classes/inputs/classes.csv');assert [int(x['시간_분']) for x in classes]==[45,40,45]
result.update(fixture_cases=7,survey={'rows':13,'unique':12,'valid':11,'sum':43,'mean':43/11},next_survey_mean=4,water_totals=[44,35])
lecture=(root/'content/lecture.md').read_text();times=re.findall(r'```note:\n(\d+)–(\d+), (\d+)분',lecture)
assert len(times)==37 and sum(int(t[2]) for t in times)==124
assert all(int(t[1])-int(t[0])==int(t[2]) for t in times)
assert all(times[i][1]==times[i+1][0] for i in range(36))
assert len(re.findall(r'^## \d{2}장', (root/'content/script.md').read_text(),re.M))==37
assert (root/'content/script.html').read_text().count('<section class="slide">')==37
result.update(slides=37,minutes=124,status='passed')
out=root/'verification/round18/research-validation.json';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False,indent=2))
