// Independent preflight attempt 3: phone meme states + full transcripts + review photos.
// Preserve attempts 1 and 2, then run source-audit.py preflight-3 after fixes.
// Copy that fresh static-audit.json into preflight-3/attempt-3/ before execution.
// Install this runner as verification/round20/preflight-3/run-attempt3.mjs.
// Execute through Ego TaskSpace4; this /tmp preparation copy is not runnable in place.
// This creates/joins/ends only its own fresh fictitious class. It never finishes
// the TaskSpace and does not read, fabricate, or update a formal full manifest.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const parentDir=dirname(fileURLToPath(import.meta.url));
const dir=join(parentDir,'attempt-3');
const priorArchive=JSON.parse(await readFile(join(parentDir,'attempt-1-failed/archive-receipt.json'),'utf8'));
if(priorArchive.kind!=='failed-preflight-archive'||priorArchive.attempt!==1)throw Error('Preserve the original failed preflight before attempt 3.');
const priorAttemptBytes=await readFile(join(parentDir,'attempt-2/preflight.json'));
const priorAttempt=JSON.parse(priorAttemptBytes.toString('utf8'));
if(priorAttempt.attempt!==2||!priorAttempt.finished||!priorAttempt.summary||!priorAttempt.checks?.some(entry=>entry.name==='preflight ends only its own freshly created class'&&entry.ok===true))throw Error('Preserve the completed attempt-2 report and its successful classroom cleanup before attempt 3.');
const staticAudit=JSON.parse(await readFile(join(dir,'static-audit.json'),'utf8'));
if(!staticAudit.product_sha256||!Object.keys(staticAudit.product_sha256).length)throw Error('Create preflight-3/attempt-3/static-audit.json after applying the intended patches.');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const snapshot=async paths=>Object.fromEntries(await Promise.all(paths.map(async file=>[file,hash(await readFile(join(root,file)))])));
const productPaths=Object.keys(staticAudit.product_sha256),productBefore=await snapshot(productPaths);
const stale=productPaths.filter(file=>productBefore[file]!==staticAudit.product_sha256[file]);
if(stale.length)throw Error('Preflight static source snapshot is stale: '+stale.join(', '));
const helperPaths=['tests/ego/audit.mjs','tests/ego/settle.mjs','tests/ego/typography.mjs','tests/ego/first-screen.mjs','tests/ego/visual-scenes.mjs','tests/ego/covers.mjs','tests/ego/scroll.mjs','tests/ego/matrix.mjs','tests/ego/native-visibility-controls.mjs','verification/round20/transcript-open-checks.mjs','verification/round20/preflight-3/run-attempt3.mjs'];
// This read fails before browser access while the native-visibility patch is
// unapplied. No /tmp fallback substitutes an unpatched product oracle.
const validationPaths=[...new Set([...Object.keys(staticAudit.validation_sha256||{}),...helperPaths])];
const validationBefore=await snapshot(validationPaths);
const staleValidation=Object.keys(staticAudit.validation_sha256||{}).filter(file=>validationBefore[file]!==staticAudit.validation_sha256[file]);
if(staleValidation.length)throw Error('Preflight validation snapshot is stale: '+staleValidation.join(', '));
// The source hash also busts an older helper import in a reused Node context.
const load=path=>{const url=pathToFileURL(join(root,path));url.searchParams.set('preflightSource',validationBefore[path]||productBefore[path]||'preflight-3');return import(url.href);};
const {layoutAudit}=await load('tests/ego/audit.mjs');
const {settlePage}=await load('tests/ego/settle.mjs');
const {typographyAudit}=await load('tests/ego/typography.mjs');
const {firstScreenAudit}=await load('tests/ego/first-screen.mjs');
const {runMemeStates,measureMemePaint}=await load('tests/ego/visual-scenes.mjs');
const {scrollAudit}=await load('tests/ego/scroll.mjs');
const {configurations:transcriptConfigurations}=await load('tests/ego/matrix.mjs');
const {runTranscriptChecks}=await load('verification/round20/transcript-open-checks.mjs');
const mobileConfigurations=['light','dark'].flatMap(theme=>['host','student','presentation'].map(role=>({role,width:390,height:844,theme})));
const report={round:20,kind:'preflight',stage:'preflight-3-attempt-3',attempt:3,priorArchive:'../attempt-1-failed/archive-receipt.json',priorAttempt:{file:'../attempt-2/preflight.json',sha256:hash(priorAttemptBytes),finished:priorAttempt.finished,summary:priorAttempt.summary},formalScore:false,space:4,started:new Date().toISOString(),scope:{mobileConfigurations,memeStates:144,transcriptStates:40,temporaryReviewSlides:[6,19,29],notRerun:['covers (attempt 1: 121 checks)','native visibility controls (attempt 1: 8 checks)']},product_sha256:productBefore,validation_sha256:validationBefore,checks:[],failures:[],phases:[],screens:[],phoneReviews:[],fatalCaptures:[],limitations:['Preflight evidence only; no formal iteration score or complete lecture claim.','Gradient contrast is retained in audit data and reviewed separately under the shared oracle policy.']};
await mkdir(dir,{recursive:true});
const save=()=>writeFile(join(dir,'preflight.json'),JSON.stringify(report,null,2)+'\n');
const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok){report.failures.push({name,...detail});console.log('FAIL',name,JSON.stringify(detail).slice(0,1600));}};
const task=await taskSpace(4),host=task.page('p1'),student=task.page('p2');
let activePage=host,lastFatalError=null,activePhase='classroom-setup';
const base='http://127.0.0.1:8787',stable=settlePage;
const viewport=(page,width,height)=>page.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
const media=(page,theme,motion='reduce')=>page.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]});
const foreground=async page=>{await page.cdp('Page.bringToFront');activePage=page;};
const shot=async(page,file,metadata={})=>{const frame=await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});await writeFile(join(dir,file),Buffer.from(frame.data,'base64'));report.screens.push({file,kind:'preflight-temporary-visual-review',formalScore:false,...metadata});return file;};

// Read-only fatal evidence. Do not settle, seek, resize, scroll, close a panel,
// or clean up the class before recording the state that blocked the operation.
// The browser callback inventories every button, including hidden controls, and
// records five hit-test stacks for each visible-size control.
function fatalSurfaceSnapshot(){
 const rect=el=>{const r=el?.getBoundingClientRect();return r?{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}:null;};
 const style=el=>{const s=getComputedStyle(el);return {display:s.display,visibility:s.visibility,opacity:s.opacity,pointerEvents:s.pointerEvents,position:s.position,zIndex:s.zIndex,overflowX:s.overflowX,overflowY:s.overflowY,transform:s.transform};};
 const describe=el=>el?{tag:el.tagName,id:el.id||null,className:typeof el.className==='string'?el.className:null,
  action:el.dataset?.memeAction||el.dataset?.demoAction||el.dataset?.wowAction||null,
  meme:el.closest?.('[data-meme-id]')?.dataset.memeId||null,text:el.textContent?.trim().slice(0,180)||'',bounds:rect(el)}:null;
 const opacity=el=>{let value=1;for(let node=el;node;node=node.parentElement)value*=Number(getComputedStyle(node).opacity);return value;};
 const controls=[...document.querySelectorAll('button,[role="button"],summary,input[type="button"],input[type="submit"],input[type="reset"]')].map((el,index)=>{
  const bounds=rect(el),visible=el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),points=[];
  if(bounds.width>0&&bounds.height>0)for(const [fx,fy] of [[.5,.5],[.15,.15],[.85,.15],[.15,.85],[.85,.85]]){
   const x=bounds.left+bounds.width*fx,y=bounds.top+bounds.height*fy,inside=x>=0&&y>=0&&x<innerWidth&&y<innerHeight;
   const stack=inside?document.elementsFromPoint(x,y):[],hit=stack[0]||null;
   points.push({x,y,insideBrowser:inside,clear:!!hit&&(hit===el||el.contains(hit)),hit:describe(hit),stack:stack.slice(0,8).map(node=>({...describe(node),style:style(node)}))});
  }
  const ancestors=[];for(let node=el.parentElement;node&&ancestors.length<8;node=node.parentElement)ancestors.push({...describe(node),style:style(node)});
  return {index,...describe(el),style:style(el),visible,effectiveOpacity:opacity(el),disabled:!!el.disabled,inert:!!el.closest('[inert]'),ariaHidden:el.getAttribute('aria-hidden'),tabIndex:el.tabIndex,focused:document.activeElement===el,
   insideBrowser:bounds.width>0&&bounds.height>0&&bounds.left>=0&&bounds.top>=0&&bounds.right<=innerWidth&&bounds.bottom<=innerHeight,points,ancestors};
 });
 const scroll=document.querySelector('.slide-scroll'),slide=document.querySelector('#slide');
 return {observedAt:new Date().toISOString(),url:location.origin+location.pathname,hasFocus:document.hasFocus(),visibilityState:document.visibilityState,
  actualViewport:{width:innerWidth,height:innerHeight},theme:{selected:document.documentElement.dataset.theme||null,preferred:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'},
  motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'reduce':'no-preference',presenting:document.body.classList.contains('presenting'),
  slide:Number(slide?.dataset.slide)||null,counter:document.querySelector('#slide-counter')?.textContent||null,demoView:slide?.dataset.demoView||null,
  memeStates:[...document.querySelectorAll('[data-meme-id]')].map(el=>({id:el.dataset.memeId,state:el.dataset.memeState})),
  activeElement:describe(document.activeElement),scroll:scroll?{top:scroll.scrollTop,left:scroll.scrollLeft,height:scroll.scrollHeight,clientHeight:scroll.clientHeight,bounds:rect(scroll)}:null,controls};
}
const captureFatal=async(name,error)=>{
 const entry={name,started:new Date().toISOString(),message:String(error?.message||error),beforeCleanup:true,trackedPage:activePage?.label||null,focusObservations:[],captureErrors:[]};
 report.fatalCaptures.push(entry);lastFatalError=error;
 // Inspect focus on both pages without foregrounding either. Prefer the page
 // actually focused at the failure; otherwise retain the phase's tracked page.
 for(const page of [host,student]){
  try{entry.focusObservations.push({page:page.label,...await page.evaluate(()=>({hasFocus:document.hasFocus(),visibilityState:document.visibilityState,viewport:{width:innerWidth,height:innerHeight},slide:document.querySelector('#slide-counter')?.textContent||null,presenting:document.body.classList.contains('presenting')}))});}
  catch(observationError){entry.captureErrors.push({stage:'focus-observation',page:page.label,message:String(observationError.message||observationError)});}
 }
 const focused=entry.focusObservations.filter(observation=>observation.hasFocus);
 const selected=focused.length===1?[host,student].find(page=>page.label===focused[0].page):activePage||host;
 entry.page=selected.label;entry.pageSelection=focused.length===1?'actual-document-focus':'last-successful-foreground';
 try{entry.before=await selected.evaluate(fatalSurfaceSnapshot);}
 catch(snapshotError){entry.captureErrors.push({stage:'before-snapshot',page:selected.label,message:String(snapshotError.message||snapshotError)});}
 const observed=entry.before||entry.focusObservations.find(observation=>observation.page===selected.label)||{};
 entry.role=selected===student?'student':observed.presenting?'presentation':'host';
 entry.viewport=observed.actualViewport||observed.viewport||null;entry.slide=entry.before?.slide||null;
 const label=[String(report.fatalCaptures.length).padStart(2,'0'),name,entry.role,entry.slide||'unknown'].join('-').replace(/[^a-zA-Z0-9-]/g,'');
 try{
  // CDP captures the selected target directly; no focus/scroll/viewport fix is
  // introduced to improve the failing screenshot or hit-test evidence.
  entry.file=await shot(selected,`preflight-fatal-${label}.jpg`,{kind:'phase-fatal-before-cleanup',name,role:entry.role,page:selected.label,viewport:entry.viewport,slide:entry.slide,beforeCleanup:true});
 }catch(captureError){entry.captureErrors.push({stage:'jpeg80-capture',page:selected.label,message:String(captureError.message||captureError)});}
 try{entry.after=await selected.evaluate(fatalSurfaceSnapshot);}
 catch(snapshotError){entry.captureErrors.push({stage:'after-snapshot',page:selected.label,message:String(snapshotError.message||snapshotError)});}
 entry.finished=new Date().toISOString();
 check('preflight phase fatal evidence is recorded before classroom cleanup',!!entry.file&&!!entry.before&&!!entry.after,{name,page:entry.page,role:entry.role,viewport:entry.viewport,slide:entry.slide,file:entry.file,captureErrors:entry.captureErrors});
 try{await save();}catch(saveError){entry.captureErrors.push({stage:'save-fatal-evidence',message:String(saveError.message||saveError)});}
 return entry;
};
 // The opener deliberately fades in after the wow animation. Never skip the
 // transition just because its first frame is transparent: hidden legacy demos
 // still receive socket positions, which is not proof of a visible UI surface.
 const openDemo=async page=>{
  const started=Date.now(),deadline=started+8000;let expired=false,timer,clicked=false,frames=0,scrolled=false,last=null;
  const guard=()=>{if(expired||Date.now()>=deadline)throw Error('Visible legacy demo handoff deadline: '+JSON.stringify({page:page.label,clicked,frames,scrolled,last}));};
  const step=async operation=>{guard();const value=await operation();guard();return value;};
  const observe=()=>page.evaluate(()=>{
   const button=document.querySelector('.wow-open-demo'),player=document.querySelector('.scene-demo .demo-player'),scroll=document.querySelector('.slide-scroll'),view=player?.querySelector('.demo-viewport');
   const visible=el=>!!el?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
   const opacity=el=>{if(!el)return 0;let result=1;for(let p=el;p;p=p.parentElement)result*=Number(getComputedStyle(p).opacity);return result;};
   const rect=el=>{const r=el?.getBoundingClientRect();return r?{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}:null;};
   const b=rect(button),p=rect(player),v=rect(view),s=rect(scroll);
   const port=s?{left:Math.max(0,s.left+scroll.clientLeft),top:Math.max(0,s.top+scroll.clientTop),right:Math.min(innerWidth,s.left+scroll.clientLeft+scroll.clientWidth),bottom:Math.min(innerHeight,s.top+scroll.clientTop+scroll.clientHeight)}:null;
   const inside=!!b&&!!port&&b.left>=port.left&&b.right<=port.right&&b.top>=port.top&&b.bottom<=port.bottom;
   const hit=inside?document.elementFromPoint(b.left+b.width/2,b.top+b.height/2):null;
   const buttonPainted=visible(button)&&opacity(button)>=.99&&b.width>0&&b.height>0;
   const playerVisible=visible(player)&&visible(view)&&opacity(player)>=.99&&p.width>0&&p.height>0&&v.width>0&&v.height>0&&!!port&&v.right>port.left&&v.left<port.right&&v.bottom>port.top&&v.top<port.bottom;
   return {slide:document.querySelector('#slide-counter')?.textContent,demoView:document.querySelector('#slide')?.dataset.demoView,buttonExists:!!button,playerExists:!!player,buttonPainted,buttonInside:inside,buttonOpacity:opacity(button),buttonReady:buttonPainted&&inside&&!button.disabled&&!!hit&&(hit===button||button.contains(hit)),playerVisible,button:b,player:p,viewport:v,port};
  });
  const work=async()=>{
   await step(()=>foreground(page));
   while(true){
    last=await step(observe);
    if(!last.playerExists||!last.buttonExists)throw Error('Expected wow opener and legacy demo are missing: '+JSON.stringify(last));
    if(last.demoView==='demo'&&last.playerVisible){
     const result={page:page.label,clicked,frames,scrolled,elapsedMs:Date.now()-started,...last};
     (report.demoHandoffs||=[]).push(result);check('wow handoff exposes the actual legacy demo viewport',true,result);return result;
    }
    if(!clicked&&last.buttonReady){await step(()=>page.click('.wow-open-demo'));clicked=true;}
    else if(!clicked&&last.buttonPainted&&!last.buttonInside){
     await step(()=>page.evaluate(()=>document.querySelector('.wow-open-demo').scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})));scrolled=true;
    }
    // A long waitForFunction can itself postpone the render needed for GSAP
    // opacity and ResizeObserver delivery. Observe actual frames instead.
    await step(()=>foreground(page));
    await step(()=>page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true}));frames++;
   }
  };
  try{return await Promise.race([work(),new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error('Visible legacy demo handoff deadline: '+JSON.stringify({page:page.label,clicked,frames,scrolled,last})));},Math.max(1,deadline-Date.now()));})]);}
  finally{clearTimeout(timer);}
 };

let roomCode=null,roomCreated=false,lastControl=0;
const connect=async()=>host.evaluate(async code=>{
 window.__round20Preflight3Socket?.close();window.__round20Preflight3Socket=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('preflight control socket timeout')),10000);window.__round20Preflight3Socket.onmessage=e=>{if(e.data==='pong')return;const data=JSON.parse(e.data);if(data.type==='state'){clearTimeout(timer);resolve()}};window.__round20Preflight3Socket.onerror=()=>reject(Error('preflight control socket failed'));});
},roomCode);
const control=async message=>{const delay=Math.max(0,230-(Date.now()-lastControl));if(delay)await new Promise(resolve=>setTimeout(resolve,delay));lastControl=Date.now();if(!await host.evaluate(()=>window.__round20Preflight3Socket?.readyState===WebSocket.OPEN))await connect();await host.evaluate(message=>window.__round20Preflight3Socket.send(JSON.stringify(message)),message);};
const move=async index=>{await control({type:'move',index});await Promise.all([host,student].map(page=>page.waitForFunction(index=>document.querySelector('#slide-counter')?.textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index,{timeout:12000})));};
const phase=async(name,operation)=>{activePhase=name;const entry={name,started:new Date().toISOString(),checksBefore:report.checks.length,failuresBefore:report.failures.length};report.phases.push(entry);try{entry.result=await operation();entry.completed=true;return entry.result;}catch(error){entry.completed=false;entry.error=String(error.message||error);entry.fatalCapture=await captureFatal(name,error);throw error;}finally{entry.finished=new Date().toISOString();entry.checksAdded=report.checks.length-entry.checksBefore;entry.failuresAdded=report.failures.length-entry.failuresBefore;await save();}};
try{
 for(const page of [host,student]){await viewport(page,1366,768);await media(page,'light','reduce');}
 await foreground(host);await host.goto(base+'/host');await host.waitForSelector('#password, #create-class',{state:'visible'});
 if(await host.evaluate(()=>!!document.querySelector('#password'))){const vars=await readFile(join(root,'.dev.vars'),'utf8'),match=vars.match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m);if(!match)throw Error('HOST_PASSWORD missing; no value logged');let password=match[1];if((password[0]==='"'&&password.at(-1)==='"')||(password[0]==="'"&&password.at(-1)==="'"))password=password.slice(1,-1);await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class',{state:'visible'});}
 await host.click('#create-class');await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');roomCode=new URL(await host.url()).pathname.split('/').at(-1);roomCreated=true;await connect();
 check('preflight creates its own fresh class through host UI',/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode));
 await foreground(student);await student.goto(base+'/');await student.fill('#class-code',roomCode);await student.fill('#student-name','가상 사전 검증 교사');await student.click('#join-form button');await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');await host.waitForFunction(()=>Number(document.querySelector('#online-count')?.textContent)>=1);
 check('preflight reuses TaskSpace4 p1 and p2',host.label==='p1'&&student.label==='p2',{space:4,host:host.label,student:student.label});
 const total=await host.evaluate(()=>Number(document.querySelector('#slide-counter').textContent.split('/')[1]));check('preflight observes the expected 37-slide source',total===37,{total});if(total!==37)throw Error('Unexpected lecture count');
 const context={host,student,move,control,viewport,media,foreground,stable,check,report,shot,save,dir,openDemo,layoutAudit,typographyAudit,firstScreenAudit,scrollAudit};
 await phase('mobile-meme-states',async()=>{
  await runMemeStates({...context,configurations:mobileConfigurations});
  const cases=report.memeLayouts||[],keys=new Set(cases.map(x=>`${x.role}:${x.theme}:${x.slide}:${x.phase}`));
  check('preflight covers all six phone configurations and eight meme three-state journeys',cases.length===144&&keys.size===144&&cases.every(x=>x.width===390&&x.height===844),{cases:cases.length,uniqueStates:keys.size,configurations:mobileConfigurations});
  return {configurations:6,cases:cases.length};
 });
 await phase('temporary-phone-visual-review',async()=>{
  for(const page of [host,student]){await viewport(page,390,844);await media(page,'light','reduce');}
  await foreground(host);if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');
  for(const [slide,id] of [[6,'compare'],[19,'watch'],[29,'skill']]){
   await move(slide-1);await foreground(host);const stability=await stable(host);
   const state=await host.evaluate(measureMemePaint,id),actual=await host.evaluate(()=>({width:innerWidth,height:innerHeight,motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'reduce':'no-preference',theme:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light',presenting:document.body.classList.contains('presenting'),scrollTop:document.querySelector('.slide-scroll')?.scrollTop}));
   const record={slide,id,role:'host',width:390,height:844,theme:'light',motion:'reduce',phase:'initial',formalScore:false,state,actual,stability};
   check('preflight visual review captures the actual initial phone host state',actual.width===390&&actual.height===844&&actual.motion==='reduce'&&actual.theme==='light'&&!actual.presenting&&Math.abs(actual.scrollTop)<=1&&!state.missing&&state.state==='meme',record);
   record.file=await shot(host,`preflight-phone-host-${String(slide).padStart(2,'0')}-${id}-390x844-light-reduce.jpg`,record);report.phoneReviews.push(record);
  }
  return {captures:report.phoneReviews.length,formalScore:false};
 });
 await phase('expanded-transcripts',async()=>{const result=await runTranscriptChecks({...context,configurations:transcriptConfigurations});check('preflight opens both transcripts across the complete matrix',result.mode==='full'&&result.configurations===20&&result.cases===40&&result.contentBlocks===300,result);return result;});
}catch(error){if(lastFatalError!==error)await captureFatal(activePhase,error);check('preflight finishes its requested independent scope',false,{message:String(error.stack||error)});}
finally{
 if(roomCreated){try{const owner=await host.evaluate(()=>location.pathname.split('/').at(-1));if(owner!==roomCode)throw Error('Refusing to end a class not created by this attempt');for(const page of [host,student]){await viewport(page,1366,768);await media(page,'light','reduce');}await foreground(host);if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');await stable(host);await host.waitForSelector('#end-class',{state:'visible'});await host.click('#end-class');await host.click('#confirm-end');await student.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.',undefined,{timeout:8000});check('preflight ends only its own freshly created class',true);}catch(error){check('preflight ends only its own freshly created class',false,{message:String(error.message||error)});}}
 try{await host.evaluate(()=>{window.__round20Preflight3Socket?.close();delete window.__round20Preflight3Socket});}catch{}
 try{const after=await snapshot(productPaths),changed=productPaths.filter(file=>after[file]!==productBefore[file]);report.product_sha256_after=after;check('preflight leaves product source unchanged',changed.length===0,{changed});}catch(error){check('preflight records final product hashes',false,{message:String(error.message||error)});}
 try{const after=await snapshot(validationPaths),changed=validationPaths.filter(file=>after[file]!==validationBefore[file]);report.validation_sha256_after=after;check('preflight uses unchanged validation source throughout',changed.length===0,{changed});}catch(error){check('preflight records final validation hashes',false,{message:String(error.message||error)});}
 report.finished=new Date().toISOString();report.summary={kind:'preflight',formalScore:false,memeStateCases:report.memeLayouts?.length||0,transcriptCases:report.transcripts?.length||0,temporaryReviewCaptures:report.phoneReviews.length,fatalCaptures:report.fatalCaptures.length,checks:report.checks.length,failures:report.failures.length};await save();console.log(JSON.stringify(report.summary));
}
if(report.failures.length)throw Error(`Preflight-3 attempt 3 has ${report.failures.length} failed checks; see preflight.json. This is not a formal score.`);
