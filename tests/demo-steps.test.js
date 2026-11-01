import test from 'node:test';
import assert from 'node:assert/strict';
import {stepTimeline,demoKeyDirection} from '../public/demo-steps.js';
test('each authored demo step stops before the next step, including delayed remote frames',()=>{
 for(const durations of [[7,8,10,9,14,8],[6,6,8,8,6,14,8]]){
  const t=stepTimeline(durations);
  for(let i=0;i<durations.length;i++){
   const end=t.sample(t.starts[i],1000,2);
   assert.equal(end,t.endAt(i));assert.equal(t.indexAt(end),i);
   assert.equal(t.sample(end,1000,2),end);
   assert.equal(t.sample(t.starts[i],.25,.75),t.starts[i]+.1875);
   assert.equal(t.boundary(end,1),i===durations.length-1?1:0);
   assert.equal(t.boundary(t.starts[i],-1),i===0?-1:0);
  }
  assert.equal(t.boundary(t.starts.at(-1),1),0);
 }
});
test('demo keyboard prioritizes steps without stealing native Space or editing keys',()=>{
 const event=(key,selector='',extra={})=>({key,target:{closest:s=>selector&&s.includes(selector)?{}:null},...extra});
 assert.equal(demoKeyDirection(event('ArrowRight')),1);
 assert.equal(demoKeyDirection(event('ArrowLeft')),-1);
 assert.equal(demoKeyDirection(event(' ')),1);
 for(const target of ['button','a','summary','[role="button"]'])assert.equal(demoKeyDirection(event(' ',target)),0);
 for(const target of ['input','textarea','select','[role="textbox"]'])for(const key of ['ArrowRight','ArrowLeft',' '])assert.equal(demoKeyDirection(event(key,target)),0);
 for(const modifier of ['altKey','ctrlKey','metaKey','shiftKey','repeat'])assert.equal(demoKeyDirection(event('ArrowRight','',{[modifier]:true})),0);
 assert.equal(demoKeyDirection(event('ArrowRight','button')),1);
});

test('reduced motion opens on the final result and follows subsequent individual steps',()=>{
 const t=stepTimeline([7,8,10,9,14,8]);
 assert.equal(t.staticPosition(0,true),56);
 for(let i=0;i<t.starts.length;i++){
  assert.equal(t.indexAt(t.staticPosition(t.starts[i])),i);
  assert.equal(t.staticPosition(t.starts[i]),t.endAt(i));
 }
});
