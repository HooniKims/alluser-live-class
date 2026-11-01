import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {splitSlides,stripNotes} from '../public/markdown.js';
import {glossary} from '../public/round22-data.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const contract=JSON.parse(read('content/round22-contract.json')),lecture=read('content/lecture.md'),script=read('content/script.md');
const payloads=s=>[...s.matchAll(/^```prompt\n([\s\S]*?)\n```/gm)].map(m=>m[1]);
test('approved copy remains exact in cards, presenter script and starter guides',()=>{
 const authored=payloads(lecture),p=contract.prompts;
 assert.equal(authored.length,13);
 assert.deepEqual(authored,[p.promise,p.work,p.fix,p.skill,p.reuse,p.promise,p.E1,p.promise,p.M1,p.B,p.C,p.E2,p.M2]);
 for(const prompt of Object.values(p))assert.ok(script.includes(prompt),prompt);
 for(const [id,keys] of Object.entries({A:['promise','work','fix','skill','reuse'],E1:['promise','E1'],M1:['promise','M1'],B:['promise','B'],C:['promise','C'],E2:['promise','E2'],M2:['promise','M2']})){
  const guide=read(`content/folders/${id}/START-HERE.md`);
  for(const key of keys)assert.ok(guide.includes(p[key]),id+': '+key);
 }
 assert.deepEqual(glossary,contract.glossary);assert.equal(glossary.length,11);
 for(const [name,original,metaphor] of glossary)assert.ok(script.includes(metaphor),name);
});
test('four-step participant route survives removal of private host notes; flow is 124 minutes',()=>{
 const slides=splitSlides(lecture),publicSlides=splitSlides(stripNotes(lecture));
 assert.equal(slides.length,25);assert.equal(publicSlides.length,25);
 let elapsed=0;
 for(const [i,slide] of slides.entries()){
  const [,from,to,minutes]=slide.note.match(/(\d+)–(\d+), (\d+)분/).map(Number);
  assert.equal(from,elapsed);assert.equal(to-from,minutes);elapsed=to;
  assert.ok(publicSlides[i].html.includes('lesson-route'));
  if(slide.scenes.some(s=>s.kind==='practice'))assert.ok(publicSlides[i].html.includes('lesson-glossary'));
 }
 assert.equal(elapsed,124);
 assert.ok(slides[1].scenes.some(s=>s.kind==='road'));
 assert.match(slides[2].note,/02–05/);
 assert.match(slides[5].note,/10–18/);
 assert.match(slides[18].note,/89–98, 9분/);
 assert.deepEqual(slides.flatMap((s,i)=>s.scenes.filter(b=>b.kind==='practice').map(b=>[i+1,b.data.fields.id[0]])),[[6,'setup'],[8,'promise'],[9,'A'],[12,'revise'],[16,'skill'],[17,'reuse'],[19,'E1'],[19,'M1'],[23,'B'],[23,'C'],[24,'E2'],[24,'M2']]);
});
test('practice language excludes implementation paths and disparaging labels; numbers match source',()=>{
 for(const text of [lecture,script,...['A','E1','M1','B','C','E2','M2'].map(id=>read(`content/folders/${id}/START-HERE.md`))]){
  assert.doesNotMatch(text,/초보|코딩을 전혀 모르는|처음 쓰는 사람도 알 수 있게|YAML|메타데이터|분모|행 번호|줄 번호|\.agents\/skills/);
 }
 for(const n of ['11월 9일','11월 8일','11월 6일','18부','11월 20일','11월 16일','15부'])assert.ok(script.includes(n),n);
 assert.match(read('content/folders/A/inputs/meeting.txt'),/11월 9일/);
 assert.match(read('content/folders/A/inputs/notice-update.txt'),/11월 8일/);
 assert.match(read('content/folders/A/next-meeting.txt'),/24부 필요, 재고 9부/);
 assert.match(script,/벌써 잘했네요\. 약속에 적어 두면 다음에도 이렇게 해요/);
 assert.ok(splitSlides(lecture).filter(s=>s.scenes.some(b=>['reuse','aha','revision','complete'].includes(b.kind))).length>=4);
});

test('every slide answers why or how, with selection, school map and measured reuse',()=>{
 assert.ok(contract.slides.every(s=>/^(왜|어떻게) · /.test(s.purpose)));
 for(const text of ['회의록 | 할 일 표','설문 | 집계','공문·행사 계획 | 학부모 안내문','수업 메모 | 수업 계획·활동지'])assert.ok(lecture.includes(text));
 assert.ok(lecture.includes(':::efficiency'));assert.ok(lecture.includes('# 다음 주에 맡길 일 하나'));
 for(const text of ['자주 되풀이되는 일','형식이 정해진 일','결과를 내가 확인할 수 있는 일','판단이 핵심이거나 학생 개인정보'])assert.ok(script.includes(text));
 assert.doesNotMatch(lecture,/약속 메모|업무 매뉴얼|새로 온 비서|신입|직원/);
});
