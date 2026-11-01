import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {splitSlides,renderSlide,resolveSamples} from '../public/markdown.js';
import {parseBlock,sceneKinds,demoLength} from '../public/block-data.js';
const lecture=readFileSync(new URL('../content/lecture.md',import.meta.url),'utf8');
test('new schemas preserve repeated fields, bold words and rows; every authored block renders',()=>{
 const d=parseBlock('shot: 첫 샷 | 설명\nshot: 둘째 샷 | 설명\n이름 | 설명\n목표는 **끝까지**\n');
 assert.equal(d.fields.shot.length,2);assert.equal(d.lines[1],'목표는 **끝까지**');
 const slides=splitSlides(lecture,{origin:'https://class.example'});
 for(const slide of slides){assert.ok(!slide.html.includes(':::'));const ids=[...slide.html.matchAll(/data-step="(\d+)"/g)].map(m=>Number(m[1]));assert.deepEqual(ids,Array.from({length:slide.steps},(_,i)=>i+1));}
 const authored=[...lecture.matchAll(/^:::(\w+)$/gm)].map(m=>m[1]);
 assert.ok(authored.every(kind=>sceneKinds.includes(kind)||kind==='practice'));
 for(const kind of [...new Set(authored)].filter(k=>sceneKinds.includes(k)&&k!=='flip')){const slide=slides.find(s=>s.scenes.some(b=>b.kind===kind));assert.ok(slide?.html.includes(`data-scene="${kind}"`),kind);}
 const hero=renderSlide(':::hero\nkicker: ONLY_DATA\nline1: changed first\nline2: **changed second**\nitem: changed item\n:::');assert.ok(hero.html.includes('ONLY_DATA'));assert.ok(hero.html.includes('<strong>changed second</strong>'));assert.ok(!hero.html.includes('에이전트가 뭔지'));
 for(const kind of sceneKinds){const malicious=renderSlide(`:::${kind}\nid: practice1\nshot: <img src=x onerror=alert()> | <script>x</script>\nkicker: <script>x</script>\nq: <script>x</script> | <svg onload=x>\n<script>x</script> | <img src=x> | <svg onload=x>\n:::`);assert.ok(!/<script>|<img src=x|<svg onload=x/.test(malicious.html),kind);}
 for(const slide of slides.filter(s=>s.scenes.some(b=>b.kind==='demo'))){const d=slide.scenes.find(scene=>scene.kind==='demo').data;assert.ok(demoLength(d)>=45&&demoLength(d)<=70);}
});
test('museum token resolves only to the current http(s) origin',()=>{
 for(const origin of ['http://127.0.0.1:8787','https://class.example/nested'])assert.equal(resolveSamples('{{site:museum}}',origin),new URL(origin).origin+'/museum/');
 assert.equal(resolveSamples('{{site:unknown}}','https://class.example'),'{{site:unknown}}');assert.equal(resolveSamples('{{site:museum}}','javascript:bad'),'{{site:museum}}');
});
test('ZIP build is deterministic, UTF-8, rooted, and matches original files and all intended discrepancies',()=>{
 const script=`
from pathlib import Path
import zipfile,subprocess,hashlib,csv,datetime
root=Path('.')
paths=[root/'public/downloads'/f'{key}.zip' for key in ['F1','F2']]
before=[hashlib.sha256(p.read_bytes()).hexdigest() for p in paths]
subprocess.run(['python3','scripts/build-folders.py'],check=True,capture_output=True)
assert before==[hashlib.sha256(p.read_bytes()).hexdigest() for p in paths]
for key,name,count in [('F1','늘봄초_4학년_체험학습',6),('F2','늘봄중_2학년_체육대회',3)]:
 with zipfile.ZipFile(root/'public/downloads'/f'{key}.zip') as z:
  assert len(z.infolist())==count
  for info in z.infolist():
   assert info.flag_bits & 0x800
   assert info.filename.startswith(name+'/')
   assert z.read(info)==(root/'content/folders'/key/Path(info.filename).name).read_bytes()
f1=root/'content/folders/F1';f2=root/'content/folders/F2'
r=list(csv.DictReader((f1/'05_학부모회신_현황.csv').open()));assert len(r)==24
assert [x['번호'] for x in r if x['회신']=='미제출']==['07','15','22']
assert [x['번호'] for x in r if x['회신']=='미동의']==['11']
r=list(csv.DictReader((f2/'02_학부모회신_현황.csv').open()));assert len(r)==26
assert [x['번호'] for x in r if x['회신']=='미제출']==['03','09','17','25']
assert sum('땅콩' in x['비고'] for x in r)==2
v2=(f1/'03_변경공지_v2.txt').read_text();assert '2026-11-19(목)' in v2 and '12,000원' in v2 and '미정' in v2
assert '2026년 12월 3일(수)' in (f2/'01_체육대회_운영안.txt').read_text()
for date,day in [('2026-11-12',3),('2026-11-19',3),('2026-11-05',3),('2026-11-13',4),('2026-11-26',3),('2026-12-03',3),('2025-10-23',3)]: assert datetime.date.fromisoformat(date).weekday()==day
`;
 execFileSync('python3',['-c',script]);
});
