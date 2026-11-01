import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {splitSlides,renderSlide,inline,resolveSamples,stripNotes,sampleCard} from '../public/markdown.js';

test('raw HTML, script links, quoted attributes cannot become executable markup',()=>{
  const attack='<img src=x onerror="alert(1)"><script>alert(1)</script>';
  assert.ok(inline(attack).includes('&lt;script&gt;'));
  assert.ok(!inline(attack).includes('<img'));
  assert.ok(!inline('[x](javascript:alert) ![x](data:text/html,bad)').includes('href='));
  assert.ok(!inline('![x](//evil.test/a)').includes('<img'));
  assert.ok(inline('![" onerror="bad](/safe.svg)').includes('&quot;'));
  assert.ok(!inline('[x](/\\evil.test)').includes('href='));
});
test('slide separators inside fenced code remain content',()=>{
  const result=splitSlides('# One\n```prompt\na\n---\nb\n```\n---\n# Two');
  assert.equal(result.length,2);assert.ok(result[0].html.includes('a\n---\nb'));
});
test('all supported blocks render safely with stable reveal IDs',()=>{
  const slide=renderSlide('# Title **bold**\n\nParagraph\n\n- one\n- two\n\n| A | B |\n| --- | --- |\n| x | y |\n\n> quote\n\n![pic](/pic.svg)\n\n```prompt\n<script>text</script>\n```\n\n:::anatomy\n모델 | 머리 | 생각해요\n:::\n\n:::compare\n:::\n\n:::flip\nfront | back\n:::');
  for(const expected of ['<h1','<strong','<li','<table','<blockquote','<img','copy-prompt','anatomy-device','compare-diagram','flip-card'])assert.ok(slide.html.includes(expected),expected);
  assert.ok(slide.html.includes('&lt;script&gt;'));
  const ids=[...slide.html.matchAll(/data-step="(\d+)"/g)].map(m=>Number(m[1]));
  assert.deepEqual(ids,Array.from({length:slide.steps},(_,i)=>i+1));
});
test('authored 39-slide lecture: 124 minutes, complete block coverage, notes and site tokens',()=>{
  const text=readFileSync(new URL('../content/lecture.md',import.meta.url),'utf8');
  const slides=splitSlides(text,{origin:'https://agent.alluser.kr'});
  assert.equal(slides.length,39);
  assert.ok(slides.every(s=>s.note.match(/\d+–\d+, \d+분/)));
  assert.equal(slides.reduce((a,s)=>a+Number(s.note.match(/, (\d+)분/)[1]),0),124);
  assert.ok(slides[21].html.includes('AGENTS.md'));
  assert.ok(slides[22].html.includes('/downloads/A.zip'));
  assert.ok(slides[29].html.includes('SKILL.md'));
  assert.ok(slides[32].html.includes('data-track="elementary"'));
  assert.ok(slides[32].html.includes('data-track="secondary"'));
  assert.ok(!text.includes('Codex는 오늘 안 써요'));
  assert.ok(slides[24].html.includes('날짜가 원문과 같나요?'));
  assert.ok(slides.every(s=>s.html.includes('lesson-route')));
  assert.ok(splitSlides(stripNotes(text)).every(s=>s.html.includes('lesson-route')));
  assert.ok(slides.every(s=>!s.html.includes('{{site:')));
  assert.equal(splitSlides(stripNotes(text )).length,39);
  assert.ok(splitSlides(stripNotes(text)).every(s=>s.note===''));
});
test('origin substitution is absolute, only substitutes known token syntax, rejects unsafe origin',()=>{
  for(const origin of ['http://127.0.0.1:8787','https://agent.alluser.kr']){
    assert.equal(resolveSamples('{{sample:S1}}',origin),origin+'/samples/S1');
    assert.ok(renderSlide('# Test\n```prompt\n{{sample:S3}}\n```',{origin}).html.includes(origin+'/samples/S3'));
  }
  assert.equal(resolveSamples('{{sample:S1}}','javascript:alert(1)'),'{{sample:S1}}');
  assert.equal(resolveSamples('{{sample:../../secret}}','https://example.com'),'{{sample:../../secret}}');
});
test('practice schema escapes markup, safe links, local checkbox and recovery copy cards',()=>{
  const result=renderSlide('# Test\n:::practice\ntitle: <script>x</script>\nsteps: first | second\nsamples: S1,S9\noutputs: x.docx\nchecks: opened | compared | checked\nhelp: 자료,파일\n```prompt\n<bad> {{sample:S1}}\n```\n:::',{origin:'http://localhost:8787',samples:{S1:{title:'"<img>',version:'1.0',notion:'javascript:alert(1)'}}});
  assert.ok(result.html.includes('&lt;script&gt;'));assert.ok(!result.html.includes('<script>'));
  assert.equal((result.html.match(/data-check=/g)||[]).length,3);
  assert.ok(result.html.includes('practice-help'));assert.ok(result.html.includes('S1.txt'));
  assert.ok(!result.html.includes('/samples/S9'));assert.ok(!result.html.includes('javascript:'));
  assert.ok(sampleCard('S1',{samples:{S1:{notion:'https://notion.so/example'}}}).includes('노션에서 보기'));
});
test('all six motion scenes provide a replay control and readable final content',()=>{
  for(const kind of ['hero','compare','anatomy','flow','skill','windows']){
    const html=renderSlide(`# Title\n:::${kind}\n:::`).html;
    assert.ok(html.includes(`data-scene="${kind}"`));assert.ok(html.includes('장면 다시 재생'));
  }
});


test('brief practice instructions keep every copy payload and escape labels',()=>{
  const source='# Test\n:::practice\nid: test\ngoal: 한 줄 목표\nbrief: 폴더 열기 | 검토하기 | 다시 쓰기\ndetails: 원본 보존\npromptLabels: <script>첫 단계</script> | 다음 단계\n```prompt\nAGENTS.md를 만들고 inputs/next-brief.txt를 읽어.\n```\n```prompt\nSKILL.md를 검토하고 새 자료로 실행해.\n```\n:::';
  const html=renderSlide(source).html;
  assert.ok(html.includes('data-practice-brief'));
  assert.equal((html.match(/data-prompt-index=/g)||[]).length,2);
  assert.ok(html.includes('practice-original-prompts'));
  assert.ok(!html.includes('<script>'));
  const payloads=[...html.matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g)].map(m=>m[1].replace(/<[^>]+>/g,''));
  assert.deepEqual(payloads,['AGENTS.md를 만들고 inputs/next-brief.txt를 읽어.','SKILL.md를 검토하고 새 자료로 실행해.']);
});

test('cover emphasis preserves the Korean particle without adding a space',()=>{
  const html=renderSlide('# 표지\n\n:::hero\nline1: 내 업무\nline2: **에이전트**를 만들어요.\n:::').html;
  const lines=[...html.matchAll(/<div class="hero-line">([\s\S]*?)<\/div>/g)].map(match=>match[1].replace(/<[^>]*>/g,''));
  assert.deepEqual(lines,['내 업무','에이전트를 만들어요.']);
});
