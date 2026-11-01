import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
const transportFixture=readFileSync(new URL('./fixtures/transport-lecture.md',import.meta.url),'utf8');
const fixturePlugin={name:'transport-fixture',setup(build){build.onLoad({filter:/content\/lecture\.md$/},()=>({contents:transportFixture,loader:'text'}));}};
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {demoLength} from '../public/block-data.js';
import {splitSlides} from '../public/markdown.js';
import {readFile} from 'node:fs/promises';
const slides=splitSlides(transportFixture);
async function until(check,label){const end=Date.now()+7000;while(Date.now()<end){if(await check())return;await new Promise(resolve=>setTimeout(resolve,15));}throw Error(label);}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
test('shared demo surface: atomic playback, authorization, stale commands, hibernation and reconnect', {timeout:30000},async()=>{
 const directory=await mkdtemp(join(tmpdir(),'round20-demo-view-'));
 const bundle=await build({stdin:{contents:`import worker,{Classroom as Base} from './src/index.ts';export default worker;export class Classroom extends Base{async fetch(request){if(new URL(request.url).pathname==='/test-inspect')return Response.json(await this.ctx.storage.get('room'));return super.fetch(request);}}`,resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'browser',external:['cloudflare:workers'],loader:{'.md':'text'},plugins:[fixturePlugin]});
 const options=convertV4MiniflareOptions({name:'demo-view',modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-10-24',durableObjects:{CLASSROOMS:{className:'Classroom',useSQLite:true}},resourcePersistencePath:directory,bindings:{HOST_PASSWORD:'demo-view-test-password'},serviceBindings:{ASSETS:()=>new Response('test')}});
 let mf=new Miniflare(options);const origin='http://localhost';
 const fetch=(path,init={})=>mf.dispatchFetch(origin+path,init);
 const post=(path,body,cookie='')=>fetch(path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body)});
 async function socket(code,role,id,cookie=''){
  const response=await fetch(`/api/rooms/${code}/ws?role=${role}&id=${id}&name=테스트`,{headers:{Upgrade:'websocket',Origin:origin,Cookie:cookie}});assert.equal(response.status,101);
  const client={ws:response.webSocket,state:null,states:0,errors:[]};client.ws.addEventListener('message',e=>{const data=JSON.parse(e.data);if(data.type==='state'){client.state=data;client.states++;}if(data.type==='error')client.errors.push(data.message);});client.ws.accept();await until(()=>client.state,'initial snapshot');return client;
 }
 try{
  const cookie=(await post('/api/login',{password:'demo-view-test-password'})).headers.get('set-cookie').split(';')[0];
  const code=(await (await post('/api/rooms',{},cookie)).json()).code,id=crypto.randomUUID();
  let host=await socket(code,'host','',cookie),student=await socket(code,'student',id);
  const send=(client,data)=>client.ws.send(JSON.stringify(data));
  const inspect=async()=>{const ns=await mf.getDurableObjectNamespace('CLASSROOMS');return (await ns.get(ns.idFromName(code)).fetch('http://test/test-inspect')).json();};
  const barrier=async()=>{const n=host.states;send(host,{type:'pointer',element:'title'});await until(()=>host.states>n,'message barrier');};
  let priorRevision=0;
  for(const [index,demoId] of [[23,'practice1'],[31,'practice3b']]){
   send(host,{type:'move',index});await until(()=>student.state.index===index,'enter gated slide');
   assert.deepEqual(student.state.demoView,{index,id:demoId,view:'wow',revision:student.state.demoView.revision});assert.ok(student.state.demoView.revision>priorRevision);assert.equal(student.state.demo.position,0);assert.equal(student.state.demo.playing,false);
   const original={demoView:student.state.demoView,demo:student.state.demo};
   const errors=student.errors.length;send(student,{type:'demoView',index,id:demoId,view:'demo'});await until(()=>student.errors.length>errors,'reject student view command');
   for(const data of [{index:index-1,id:demoId,view:'demo'},{index:String(index),id:demoId,view:'demo'},{index,id:'wrong-demo',view:'demo'},{index,id:demoId,view:'video'},{index,id:demoId,view:true}])send(host,{type:'demoView',...data});
   await barrier();let saved=await inspect();assert.deepEqual({demoView:saved.demoView,demo:saved.demo},original);
   send(host,{type:'demoView',index,id:demoId,view:'demo'});await until(()=>student.state.demoView.view==='demo','open reaches student');
   assert.equal(student.state.demo.position,0);assert.equal(student.state.demo.playing,true);assert.equal(student.state.demo.speed,1);assert.ok(student.state.demoView.revision>original.demoView.revision);assert.deepEqual(host.state.demoView,student.state.demoView);
   const opened=structuredClone(student.state.demoView);send(student,{type:'checkin',index,status:'done'});await until(()=>student.state.checks[index]==='done','unrelated broadcast');assert.deepEqual(student.state.demoView,opened);
   send(host,{type:'demo',id:demoId,position:7,playing:true,speed:2});await until(()=>student.state.demo.position===7,'seek live demo');await wait(35);
   send(host,{type:'demoView',index,id:demoId,view:'wow'});await until(()=>student.state.demoView.view==='wow','back reaches student');
   assert.equal(student.state.demo.playing,false);assert.equal(student.state.demo.speed,2);assert.ok(student.state.demo.position>7);assert.ok(student.state.demo.position<=demoLength(slides[index].scenes.find(s=>s.kind==='demo').data));
   const closed={demoView:student.state.demoView,demo:student.state.demo};send(host,{type:'demo',id:demoId,position:1,playing:true,speed:1});await barrier();saved=await inspect();assert.deepEqual({demoView:saved.demoView,demo:saved.demo},closed);
   send(host,{type:'demoView',index,id:demoId,view:'demo'});await until(()=>student.state.demoView.view==='demo','reopen');assert.equal(student.state.demo.position,0);assert.equal(student.state.demo.speed,1);
   if(index===31){const length=demoLength(slides[index].scenes.find(s=>s.kind==='demo').data);send(host,{type:'demo',id:demoId,position:length-.01,playing:true,speed:2});await until(()=>student.state.demo.position===length-.01,'near end');await wait(30);send(host,{type:'demoView',index,id:demoId,view:'wow'});await until(()=>student.state.demoView.view==='wow','clamped back');assert.equal(student.state.demo.position,length);send(host,{type:'demoView',index,id:demoId,view:'demo'});await until(()=>student.state.demoView.view==='demo','reopen after end');}
   const persisted={demoView:student.state.demoView,demo:student.state.demo};priorRevision=persisted.demoView.revision;
   await mf.unsafeEvictDurableObject('demo-view','Classroom',{name:code,webSockets:'hibernate'});await barrier();assert.deepEqual({demoView:student.state.demoView,demo:student.state.demo},persisted);
   host.ws.close();student.ws.close();await mf.dispose();mf=new Miniflare(options);host=await socket(code,'host','',cookie);student=await socket(code,'student',id);assert.deepEqual({demoView:student.state.demoView,demo:student.state.demo},persisted);
  }
  send(host,{type:'move',index:2});await until(()=>student.state.index===2,'ordinary intro');assert.equal(student.state.demo.id,'intro-everyday');assert.equal(student.state.demo.playing,true);const intro={demoView:student.state.demoView,demo:student.state.demo};
  send(host,{type:'demoView',index:2,id:'intro-everyday',view:'demo'});send(host,{type:'demoView',index:31,id:'practice3b',view:'demo'});await barrier();const saved=await inspect();assert.deepEqual({demoView:saved.demoView,demo:saved.demo},intro);
 }finally{await mf.dispose();await rm(directory,{recursive:true,force:true});}
});
