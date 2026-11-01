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

async function until(check,label) {
  const deadline=Date.now()+10000;
  while(Date.now()<deadline){if(await check())return;await new Promise(resolve=>setTimeout(resolve,25));}
  throw new Error(`Timed out: ${label}`);
}

test('real workerd: Hibernation attachment, runtime restart, 24-hour alarm registration and cleanup', {timeout:40000},async()=>{
  const directory=await mkdtemp(join(tmpdir(),'live-class-lifecycle-'));
  // Only the test bundle subclasses the real DO to inspect storage / advance an alarm.
  // No test endpoints, flags, or shortened TTL are included in the application.
  const bundled=await build({stdin:{contents:`
    import worker, {Classroom as Base} from './src/index.ts';
    export default worker;
    export class Classroom extends Base {
      async fetch(request){
        const path=new URL(request.url).pathname;
        if(path==='/test-inspect')return Response.json({room:await this.ctx.storage.get('room'),alarm:await this.ctx.storage.getAlarm(),count:(await this.ctx.storage.list()).size});
        if(path==='/test-alarm'){await this.ctx.storage.setAlarm(Date.now()+50);return new Response('ok');}
        return super.fetch(request);
      }
    }
  `,resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'browser',external:['cloudflare:workers'],loader:{'.md':'text'},plugins:[fixturePlugin]});
  const options=convertV4MiniflareOptions({name:'lifecycle',modules:true,script:bundled.outputFiles[0].text,compatibilityDate:'2026-10-24',durableObjects:{CLASSROOMS:{className:'Classroom',useSQLite:true}},resourcePersistencePath:directory,bindings:{HOST_PASSWORD:'lifecycle-test-password'},serviceBindings:{ASSETS:()=>new Response('test')}});
  let mf=new Miniflare(options);
  const origin='http://localhost';
  const fetch=(path,init={})=>mf.dispatchFetch(origin+path,init);
  const post=(path,body,cookie='')=>fetch(path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body)});
  async function socket(code,role,id,cookie=''){
    const response=await fetch(`/api/rooms/${code}/ws?role=${role}&id=${id}&name=테스트`,{headers:{Upgrade:'websocket',Origin:origin,Cookie:cookie}});
    assert.equal(response.status,101);
    const client={ws:response.webSocket,state:null,ended:false};
    client.ws.addEventListener('message',e=>{if(e.data==='pong')return;const data=JSON.parse(e.data);if(data.type==='state')client.state=data;if(data.type==='ended')client.ended=true;});
    client.ws.accept();await until(()=>client.state,'initial state');return client;
  }
  try{
    const started=Date.now();
    const login=await post('/api/login',{password:'lifecycle-test-password'});assert.equal(login.status,200);
    const cookie=login.headers.get('set-cookie').split(';')[0];
    const publicContent=await (await fetch('/api/content')).json();assert.ok(!publicContent.markdown.includes('```note:'));assert.ok(!publicContent.samples.S9);
    const hostContent=await (await fetch('/api/content?role=host',{headers:{Cookie:cookie}})).json();assert.ok(hostContent.markdown.includes('```note:'));
    for(const ext of ['', '.txt']){
      assert.equal((await fetch('/samples/S9'+ext)).status,401);
      const allowed=await fetch('/samples/S9'+ext,{headers:{Cookie:cookie}});assert.equal(allowed.status,200);assert.match(allowed.headers.get('cache-control'),/no-store/);
    }
    assert.ok(!(await (await fetch('/samples')).text()).includes('/samples/S9'));
    const html=await (await fetch('/samples/S0')).text();assert.ok(html.includes('/downloads/A.zip'));assert.ok(!html.includes('<script'));
    assert.ok((await (await fetch('/samples/S11.txt')).text()).includes('AGENTS.md'));
    assert.equal((await fetch('/samples/S999')).status,404);
    const code=(await (await post('/api/rooms',{},cookie)).json()).code;
    const id=crypto.randomUUID();let host=await socket(code,'host','',cookie),student=await socket(code,'student',id);
    host.ws.send(JSON.stringify({type:'move',index:8}));await until(()=>student.state.index===8,'move');
    student.ws.send(JSON.stringify({type:'checkin',index:8,status:'done'}));await until(()=>host.state.counts.done===1,'checkin');
    host.ws.send(JSON.stringify({type:'timer',action:'start',seconds:480}));await until(()=>student.state.timer?.duration===480000,'timer sync');
    const timerEnd=student.state.timer.endAt;
    host.ws.send(JSON.stringify({type:'anatomy',expanded:true,selected:4}));await until(()=>student.state.anatomy?.selected===4,'anatomy sync');
    host.ws.send(JSON.stringify({type:'reveal',reveal:1}));await until(()=>student.state.reveal===1,'reveal');
    let namespace=await mf.getDurableObjectNamespace('CLASSROOMS');
    let stub=namespace.get(namespace.idFromName(code));
    const saved=await (await stub.fetch('http://test/test-inspect')).json();
    assert.equal(saved.alarm,saved.room.expires);assert.ok(saved.alarm-started>=86400000 && saved.alarm-started<86405000);
    await mf.unsafeEvictDurableObject('lifecycle','Classroom',{name:code,webSockets:'hibernate'});
    host.ws.send(JSON.stringify({type:'pointer',element:'e1'}));
    await until(()=>student.state.pointer?.element==='e1','host attachment survives hibernation');
    assert.equal(student.state.reveal,1);assert.equal(student.state.checks['8'],'done');assert.equal(student.state.timer.endAt,timerEnd);assert.deepEqual(student.state.anatomy,{expanded:true,selected:4});
    student.ws.send(JSON.stringify({type:'checkin',index:8,status:'help',reason:'파일'}));await until(()=>host.state.counts.help===1,'student attachment survives hibernation');
    host.ws.close();student.ws.close();await mf.dispose();
    mf=new Miniflare(options);
    assert.equal((await fetch(`/api/rooms/${code}`)).status,200);
    host=await socket(code,'host','',cookie);student=await socket(code,'student',id);
    assert.equal(host.state.index,8);assert.equal(student.state.reveal,1);assert.equal(student.state.checks['8'],'help');assert.equal(host.state.counts.help,1);assert.equal(host.state.roster[0].reason,'파일');assert.equal(student.state.reasons['8'],'파일');assert.equal(student.state.timer.endAt,timerEnd);assert.deepEqual(student.state.anatomy,{expanded:true,selected:4});
    host.ws.send(JSON.stringify({type:'timer',action:'extend'}));await until(()=>student.state.timer.endAt>timerEnd+59000,'extend after restart');
    host.ws.send(JSON.stringify({type:'timer',action:'stop'}));await until(()=>student.state.timer===null,'timer stop');
    host.ws.send(JSON.stringify({type:'move',index:23}));await until(()=>student.state.index===23,'demo slide');
    host.ws.send(JSON.stringify({type:'demo',id:'practice1',position:23.5,playing:false,speed:.75}));await until(()=>student.state.demo?.position===23.5,'demo controls');
    const demoState=student.state.demo;
    await mf.unsafeEvictDurableObject('lifecycle','Classroom',{name:code,webSockets:'hibernate'});
    host.ws.send(JSON.stringify({type:'pointer',element:'title'}));await until(()=>student.state.pointer?.element==='title','demo after hibernation');assert.deepEqual(student.state.demo,demoState);
    host.ws.close();student.ws.close();await mf.dispose();mf=new Miniflare(options);
    host=await socket(code,'host','',cookie);student=await socket(code,'student',id);assert.deepEqual(student.state.demo,demoState);
    // Intro scenes reuse the same persisted and validated demo transport.
    for(const [index,introId,length] of [[2,'intro-everyday',18],[3,'intro-personalize',15]]) {
      host.ws.send(JSON.stringify({type:'move',index}));await until(()=>student.state.demo?.id===introId,'intro start');
      assert.equal(student.state.demo.position,0);assert.equal(student.state.demo.playing,true);
      host.ws.send(JSON.stringify({type:'demo',id:introId,position:8,playing:false,speed:1}));await until(()=>student.state.demo?.position===8,'intro seek');
      const introState=student.state.demo;
      await mf.unsafeEvictDurableObject('lifecycle','Classroom',{name:code,webSockets:'hibernate'});
      host.ws.send(JSON.stringify({type:'pointer',element:'title'}));await until(()=>student.state.pointer?.element==='title','intro hibernation');assert.deepEqual(student.state.demo,introState);
      host.ws.close();student.ws.close();await mf.dispose();mf=new Miniflare(options);
      host=await socket(code,'host','',cookie);student=await socket(code,'student',id);assert.deepEqual(student.state.demo,introState);
      host.ws.send(JSON.stringify({type:'demo',id:introId,position:length+1,playing:true,speed:1}));
      host.ws.send(JSON.stringify({type:'pointer',element:'e1'}));await until(()=>student.state.pointer?.element==='e1','intro range check');assert.deepEqual(student.state.demo,introState);
    }
    namespace=await mf.getDurableObjectNamespace('CLASSROOMS');stub=namespace.get(namespace.idFromName(code));
    await (await stub.fetch('http://test/test-alarm')).text();await until(()=>student.ended && host.ended,'alarm notifies clients');
    await until(async()=> (await fetch(`/api/rooms/${code}`)).status===404,'alarm clears room');
    const cleared=await (await stub.fetch('http://test/test-inspect')).json();assert.equal(cleared.count,0);assert.equal(cleared.alarm,null);
  }finally{await mf.dispose();await rm(directory,{recursive:true,force:true});}
});
