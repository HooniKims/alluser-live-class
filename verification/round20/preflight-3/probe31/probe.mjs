// Slide31 diagnostic: real native wheel, then exactly one reveal click only when all five hit points are ready.
// It creates/joins/ends its OWN fresh fictitious class in existing TaskSpace4.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const root=globalThis.__round20Root||'/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class';
const dir=join(root,'verification/round20/preflight-3/probe31');
const staticAudit=JSON.parse(await readFile(join(root,'verification/round20/preflight-3/static-audit.json'),'utf8'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const snapshot=async()=>Object.fromEntries(await Promise.all(Object.keys(staticAudit.product_sha256).map(async file=>[file,hash(await readFile(join(root,file)))])));
const sourceBefore=await snapshot();
const settleFile='tests/ego/settle.mjs';const settleHash=hash(await readFile(join(root,settleFile)));
const {settlePage:stable}=await import(pathToFileURL(join(root,settleFile)).href+'?probe='+settleHash);
const report={kind:'native-scroll-interaction-preflight',formalScore:false,scope:'fresh own class; slide31 initial, real wheel, one ready native reveal click',started:new Date().toISOString(),product_sha256:sourceBefore,checks:[],failures:[]};
await mkdir(dir,{recursive:true});
const save=()=>writeFile(join(dir,'probe31.json'),JSON.stringify(report,null,2)+'\n');
const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok)report.failures.push({name,...detail});};
const task=await taskSpace(4),host=task.page('p1'),student=task.page('p2'),base='http://127.0.0.1:8787';
const viewport=(page,width,height)=>page.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
const media=(page,theme,motion='reduce')=>page.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]});
const foreground=page=>page.cdp('Page.bringToFront');
function buttonGeometry(){
 const describe=el=>el?{tag:el.tagName,id:el.id||null,className:typeof el.className==='string'?el.className:null,text:el.textContent?.trim().slice(0,140)||''}:null;
 const rect=el=>{const r=el.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
 const style=el=>{const s=getComputedStyle(el);return {display:s.display,visibility:s.visibility,opacity:s.opacity,pointerEvents:s.pointerEvents,position:s.position,zIndex:s.zIndex,background:s.background,overflowX:s.overflowX,overflowY:s.overflowY};};
 const buttons=[...document.querySelectorAll('button,[role=button],summary,input[type=button]')].map((el,index)=>{
  const r=rect(el),points=[[.5,.5],[.2,.2],[.8,.2],[.2,.8],[.8,.8]].map(([x,y])=>({x:r.left+r.width*x,y:r.top+r.height*y}));
  return {index,...describe(el),action:el.dataset.memeAction||null,rect:r,style:style(el),nativeVisible:el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),disabled:!!el.disabled,
   inViewport:r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
   points:points.map(p=>{const inside=p.x>=0&&p.x<innerWidth&&p.y>=0&&p.y<innerHeight,hit=inside?document.elementFromPoint(p.x,p.y):null;return {...p,inside,clear:!!hit&&(hit===el||el.contains(hit)),hit:describe(hit),stack:inside?document.elementsFromPoint(p.x,p.y).slice(0,7).map(describe):[]};})};
 });
 const scroll=document.querySelector('.slide-scroll'),cue=document.querySelector('.scroll-cue');
 return {viewport:{width:innerWidth,height:innerHeight},slide:document.querySelector('#slide-counter')?.textContent,role:'host',theme:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light',motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'reduce':'no-preference',presenting:document.body.classList.contains('presenting'),memeState:document.querySelector('[data-meme-id=revision]')?.dataset.memeState,scroll:scroll?{rect:rect(scroll),top:scroll.scrollTop,height:scroll.scrollHeight,clientHeight:scroll.clientHeight}:null,cue:cue?{...describe(cue),rect:rect(cue),style:style(cue),nativeVisible:cue.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})}:null,buttons};
}
let roomCode=null,roomCreated=false,lastControl=0;
const connect=async()=>host.evaluate(async code=>{
 window.__round20Preflight3Socket?.close();window.__round20Preflight3Socket=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('preflight control socket timeout')),10000);window.__round20Preflight3Socket.onmessage=e=>{if(e.data==='pong')return;const data=JSON.parse(e.data);if(data.type==='state'){clearTimeout(timer);resolve()}};window.__round20Preflight3Socket.onerror=()=>reject(Error('preflight control socket failed'));});
},roomCode);
const control=async message=>{const delay=Math.max(0,230-(Date.now()-lastControl));if(delay)await new Promise(resolve=>setTimeout(resolve,delay));lastControl=Date.now();if(!await host.evaluate(()=>window.__round20Preflight3Socket?.readyState===WebSocket.OPEN))await connect();await host.evaluate(message=>window.__round20Preflight3Socket.send(JSON.stringify(message)),message);};
const move=async index=>{await control({type:'move',index});await Promise.all([host,student].map(page=>page.waitForFunction(index=>document.querySelector('#slide-counter')?.textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index,{timeout:12000})));};
try{
 for(const page of [host,student]){await viewport(page,1366,768);await media(page,'light','reduce');}
 await foreground(host);await host.goto(base+'/host');await host.waitForSelector('#password, #create-class',{state:'visible'});
 if(await host.evaluate(()=>!!document.querySelector('#password'))){const vars=await readFile(join(root,'.dev.vars'),'utf8'),match=vars.match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m);if(!match)throw Error('HOST_PASSWORD missing; no value logged');let password=match[1];if((password[0]==='"'&&password.at(-1)==='"')||(password[0]==="'"&&password.at(-1)==="'"))password=password.slice(1,-1);await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class',{state:'visible'});}
 await host.click('#create-class');await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');roomCode=new URL(await host.url()).pathname.split('/').at(-1);roomCreated=true;await connect();
 check('preflight creates its own fresh class through host UI',/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode));
 await foreground(student);await student.goto(base+'/');await student.fill('#class-code',roomCode);await student.fill('#student-name','가상 사전 검증 교사');await student.click('#join-form button');await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');await host.waitForFunction(()=>Number(document.querySelector('#online-count')?.textContent)>=1);
 check('preflight reuses TaskSpace4 p1 and p2',host.label==='p1'&&student.label==='p2',{space:4,host:host.label,student:student.label});
 const total=await host.evaluate(()=>Number(document.querySelector('#slide-counter').textContent.split('/')[1]));check('preflight observes the expected 37-slide source',total===37,{total});if(total!==37)throw Error('Unexpected lecture count');

 for(const page of [host,student]){await viewport(page,390,844);await media(page,'light','reduce');}
 await foreground(host);if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');await move(30);await stable(host);
 report.before=await host.evaluate(buttonGeometry);
 report.files=[];
 const capture=async file=>{const image=await host.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});await writeFile(join(dir,file),Buffer.from(image.data,'base64'));report.files.push(file);};
 await capture('preflight-host31-before-wheel-390x844-light-reduce.jpg');
 check('probe starts at slide31 initial meme state',report.before.slide?.startsWith('31 /')&&report.before.memeState==='meme'&&report.before.viewport.width===390&&report.before.viewport.height===844,{state:report.before.memeState,viewport:report.before.viewport});
 report.wheel=await host.evaluate(()=>{const el=document.querySelector('.slide-scroll'),r=el.getBoundingClientRect();return {before:el.scrollTop,max:el.scrollHeight-el.clientHeight,x:r.left+r.width/2,y:r.top+r.height/2};});
 await host.mouse.move(report.wheel.x,report.wheel.y,{label:'31장 슬라이드 안에서 스크롤'});
 await host.mouse.wheel(0,360,{label:'31장 개념 버튼까지 아래로 이동'});
 if(report.wheel.max>report.wheel.before+1)await host.waitForFunction(before=>document.querySelector('.slide-scroll').scrollTop>before+1,report.wheel.before,{timeout:3000});
 await stable(host);report.afterWheel=await host.evaluate(buttonGeometry);report.wheel.after=report.afterWheel.scroll.top;
 await capture('preflight-host31-after-wheel-390x844-light-reduce.jpg');
 const reveal=report.afterWheel.buttons.find(button=>button.action==='reveal');
 const scroll=report.afterWheel.scroll.rect;
 const ready=!!reveal&&reveal.nativeVisible&&!reveal.disabled&&reveal.inViewport&&reveal.points.length===5&&reveal.points.every(point=>point.inside&&point.clear)&&reveal.rect.left>=scroll.left-1&&reveal.rect.right<=scroll.right+1&&reveal.rect.top>=scroll.top-1&&reveal.rect.bottom<=scroll.bottom+1;
 report.revealAfterWheel={ready,button:reveal};
 check('ordinary native wheel exposes all five reveal hit points',ready,{wheel:report.wheel,button:reveal});
 report.nativeClicks=0;
 if(ready){await host.click('[data-meme-id="revision"] [data-meme-action="reveal"]');report.nativeClicks=1;await host.waitForFunction(()=>document.querySelector('[data-meme-id="revision"]')?.dataset.memeState==='concept',undefined,{timeout:4000});await stable(host);report.afterClick=await host.evaluate(buttonGeometry);check('one ready native click opens the actual concept panel',report.afterClick.memeState==='concept'&&report.nativeClicks===1,{state:report.afterClick.memeState,nativeClicks:report.nativeClicks});}
 await save();
}catch(error){check('native-scroll probe completes',false,{message:String(error.stack||error)});}
finally{
 if(roomCreated){try{const owner=await host.evaluate(()=>location.pathname.split('/').at(-1));if(owner!==roomCode)throw Error('Refusing to close a room not created by this probe');for(const page of [host,student]){await viewport(page,1366,768);await media(page,'light','reduce');}await foreground(host);if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');await stable(host);await host.waitForSelector('#end-class',{state:'visible'});await host.click('#end-class');await host.click('#confirm-end');await student.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.',undefined,{timeout:8000});check('probe ends only its own class',true);}catch(error){check('probe ends only its own class',false,{message:String(error.message||error)});}}
 try{await host.evaluate(()=>{window.__round20Preflight3Socket?.close();delete window.__round20Preflight3Socket});}catch{}
 report.product_sha256_after=await snapshot();const changed=Object.keys(sourceBefore).filter(file=>sourceBefore[file]!==report.product_sha256_after[file]);check('probe source remains unchanged while observing',changed.length===0,{changed});report.finished=new Date().toISOString();await save();console.log(JSON.stringify({dir,files:report.files,buttons:report.before?.buttons.length,nativeClicks:report.nativeClicks,failures:report.failures.length}));
}
if(report.failures.length)throw Error('Probe collection/cleanup failed; inspect probe31.json');
