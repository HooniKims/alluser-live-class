import {readFile,mkdir,writeFile,readFile as read,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {layoutAudit,cursorAudit,practiceAuditPlan,setPracticeState} from './audit.mjs';
import {settlePage} from './settle.mjs';
import {scrollAudit} from './scroll.mjs';
import {runInteractions} from './interactions.mjs';
import {runMidpoints} from './midpoints.mjs';
import {runMeasurementControls} from './measurement-controls.mjs';
import {runColorControls} from './color-controls.mjs';
import {runActiveStates} from './active-states.mjs';
import {configurations,requiredHeight} from './matrix.mjs';
import {typographyAudit,runTypographyControls} from './typography.mjs';
import {runNativeVisibilityControls} from './native-visibility-controls.mjs';
import {firstScreenAudit,runFirstScreenControls} from './first-screen.mjs';
import {runVisualScenes} from './visual-scenes.mjs';
import {runCovers} from './covers.mjs';
import {runSharedDemoView} from './shared-view.mjs';
import {runPracticeCopies} from './practice-copy.mjs';
const base='http://127.0.0.1:8787';
export async function run({root,dir,space,iteration}){
 const report={round:20,iteration,firstScreens:[],started:new Date().toISOString(),space,checks:[],layouts:[],practiceLayouts:[],cursors:[],midpoints:[],scrolls:[],failures:[],screens:[]};
 await mkdir(dir,{recursive:true});
 const task=await taskSpace(space),host=task.page('p1');
 // The browser belongs to the larger goal. Keep the same participant page on
 // later iterations, without adopting any unrelated page from the workspace.
 const handle=join(root,'verification/round20/participant-page.json');let student;
 try{const {label}=JSON.parse(await read(handle,'utf8'));if((await task.pages()).some(p=>p.label===label))student=task.page(label);}catch{}
 if(!student){student=await task.newPage();await writeFile(handle,JSON.stringify({label:student.label}));}
 console.log({space,host:host.label,student:student.label,iteration});
 const defects=a=>a.failures.length+a.clipped.length+a.imageErrors.length+(a.occluded?.length||0)+a.contrast.filter(x=>!x.gradient).length+(a.typography?.failures.length||0)+(a.firstScreen?.failures.length||0);
 const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok)report.failures.push({name,...detail});};
 const save=()=>writeFile(join(dir,'manifest.json'),JSON.stringify(report,null,2));
 const stable=(page,options={})=>settlePage(page,options);
 const auditPage=async(page,options={})=>{
  if(options.practiceState||options.restorePractice)await page.evaluate(setPracticeState,options);
  const stability=options.stabilize||options.practiceState||options.restorePractice?await stable(page):null;
  const audit=await page.evaluate(layoutAudit),typography=await page.evaluate(typographyAudit);
  const firstScreen=options.firstScreen?await page.evaluate(firstScreenAudit,options.firstScreen):null;
  return {...audit,typography,...(stability?{stability}:{}),...(firstScreen?{firstScreen}:{})};
 };
 const foreground=async p=>p.cdp('Page.bringToFront');
 const metrics=new Map();
 const viewport=async(p,width,height=requiredHeight(width)||metrics.get(p.label)?.height)=>{if(!height)throw Error('Explicit viewport height required');metrics.set(p.label,{width,height});return p.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});};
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
     await step(()=>page.evaluate(()=>document.querySelector('.wow-open-demo').scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})));scrolled=true;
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
 const media=async(p,theme,motion='reduce')=>p.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]});
 const shot=async(p,file)=>{const data=await p.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});await writeFile(join(dir,file),Buffer.from(data.data,'base64'));return file;};
 const monitor=`(()=>{if(window.__egoMonitoring)return;window.__egoMonitoring=true;window.__egoErrors=[];window.addEventListener('error',e=>window.__egoErrors.push(String(e.message)));window.addEventListener('unhandledrejection',e=>window.__egoErrors.push(String(e.reason)));window.__egoOutbound=[];const egoSend=WebSocket.prototype.send;WebSocket.prototype.send=function(data){window.__egoOutbound.push(String(data));return egoSend.call(this,data)};})();`;
 for(const p of [host,student])await p.cdp('Page.addScriptToEvaluateOnNewDocument',{source:monitor});
 let code,lastControl=0;
 const connect=async()=>host.evaluate(async code=>{
  window.__egoControl?.close();window.__egoControl=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);
  await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('control socket timeout')),10000);window.__egoControl.onmessage=e=>{if(e.data==='pong')return;const data=JSON.parse(e.data);if(data.type==='state'){window.__egoState=data;clearTimeout(timeout);resolve();}};window.__egoControl.onerror=()=>reject(Error('control connection failed'));});
 },code);
 const control=async message=>{
  const delay=Math.max(0,220-(Date.now()-lastControl));if(delay)await new Promise(r=>setTimeout(r,delay));lastControl=Date.now();
  if(!await host.evaluate(()=>window.__egoControl?.readyState===WebSocket.OPEN))await connect();
  await host.evaluate(message=>window.__egoControl.send(JSON.stringify(message)),message);
 };
 const move=async index=>{await control({type:'move',index});await Promise.all([host,student].map(p=>p.waitForFunction(index=>document.querySelector('#slide-counter')?.textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index,{timeout:15000})));};
 try{
  await foreground(host);await viewport(host,1366);await media(host,'light');await host.goto(base+'/host');
  await host.waitForSelector('#password, #create-class',{state:'visible'});console.log(await host.snapshot());
  if(await host.evaluate(()=>!!document.querySelector('#password'))){
   const vars=await readFile(join(root,'.dev.vars'),'utf8');const match=vars.match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m);
   if(!match)throw Error('HOST_PASSWORD missing in .dev.vars');let password=match[1];if((password[0]==='"'&&password.at(-1)==='"')||(password[0]==="'"&&password.at(-1)==="'"))password=password.slice(1,-1);
   await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class',{state:'visible'});
  }
  await host.click('#create-class');await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');code=new URL(await host.url()).pathname.split('/').at(-1);await connect();
  check('host creates a live class',/^[A-HJ-NP-Z2-9]{6}$/.test(code));
  await foreground(student);await viewport(student,1366);await media(student,'light');await student.goto(base+'/');console.log(await student.snapshot());
  await student.fill('#class-code',code);await student.fill('#student-name','가상 검증 교사');await student.click('#join-form button');await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
  await host.waitForFunction(()=>Number(document.querySelector('#online-count')?.textContent)>=1);check('participant joins and host roster updates',true);
  await host.click('#next');await student.waitForFunction(()=>document.querySelector('#slide-counter')?.textContent.startsWith('02 /'));check('UI navigation synchronizes',true);
  await student.click('#check-done');await host.waitForFunction(()=>Number(document.querySelector('#done-count')?.textContent)===1);check('UI check-in synchronizes',true);
  await student.reload();await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');check('participant reconnect preserves class and check-in',await student.evaluate(()=>document.querySelector('#check-done').getAttribute('aria-pressed')==='true'));
  const total=await host.evaluate(()=>Number(document.querySelector('#slide-counter').textContent.split('/')[1]));check('lecture has 37 slides',total===37,{total});
  // Required viewport heights are part of the matrix. Preserve all 18 prior
  // role/theme combinations and add both full-HD presentation themes.
  for(const config of configurations){
   const {width,height,theme,role}=config;
   for(const p of [host,student]){await viewport(p,width,height);await media(p,theme);}
   const page=role==='student'?student:host;await foreground(page);
   if(role==='presentation')await host.click('#presentation');
   check('viewport matches required matrix',await page.evaluate(({width,height})=>innerWidth===width&&innerHeight===height,config),config);
   let wheelChecked=false;
   const wheel=async slide=>{
    const before=await page.evaluate(()=>{const el=document.querySelector('.slide-scroll'),r=el.getBoundingClientRect();return {top:el.scrollTop,x:r.left+8,y:Math.max(1,Math.min(innerHeight-1,r.top+r.height/2))};});
    await page.evaluate(()=>{document.querySelector('.slide-scroll').scrollTop=0;});
    await page.mouse.move(before.x,before.y,{label:'슬라이드 스크롤 확인'});await page.mouse.wheel(0,360,{label:'아래 내용으로 이동'});
    await page.waitForFunction(()=>document.querySelector('.slide-scroll').scrollTop>1,undefined,{timeout:3000});
    check('native wheel reveals overflowing slide content',true,{...config,slide});
    await page.evaluate(top=>{document.querySelector('.slide-scroll').scrollTop=top;},before.top);await stable(page);wheelChecked=true;
   };
   for(let index=0;index<total;index++){
    await move(index);
    const context={slide:index+1,...config},audit=await auditPage(page,{stabilize:true,firstScreen:context}),record={...context,...audit};report.layouts.push(record);
    if(audit.firstScreen?.applies)report.firstScreens.push({...context,...audit.firstScreen});
    const defectCount=defects(audit);
    if(defectCount){report.failures.push({name:'layout',...context,defects:defectCount});if(report.screens.filter(x=>x.kind==='problem').length<18){const file=await shot(page,`problem-${role}-${width}x${height}-${theme}-${index+1}.jpg`);report.screens.push({kind:'problem',file,...context});}}
    const group=role==='student'&&width===1366&&height===768&&theme==='light'?'participant-1366x768':role==='presentation'&&width===1920&&height===1080&&theme==='light'?'presentation-1920x1080':null;
    if(group){const file=await shot(page,`contact-source-${group}-${String(index+1).padStart(2,'0')}.jpg`);report.screens.push({kind:'contact-source',file,group,...context});}
    if(audit.scrollable&&!wheelChecked)await wheel(index+1);
    if(audit.practiceCards){
     const plan=await page.evaluate(practiceAuditPlan);
     for(const state of plan.states){
      const audit=await auditPage(page,{practiceState:state,...(state.view==='지시문'?{firstScreen:context}:{})});
      report.practiceLayouts.push({...context,...state,...audit});
      if(audit.firstScreen?.applies)report.firstScreens.push({...context,card:state.card,...audit.firstScreen});
      if(state.view==='지시문'){const scrolls=await page.evaluate(scrollAudit);report.scrolls.push({...context,card:state.card,scrolls});if(scrolls.some(x=>!x.reachable))report.failures.push({name:'unreachable scroll content',...context,card:state.card,scrolls});}
      if(defects(audit))report.failures.push({name:'practice panel layout',...context,card:state.card,view:state.view,help:state.help,expandedFolders:state.expandedFolders});
      if(audit.scrollable&&!wheelChecked)await wheel(index+1);
     }
     await auditPage(page,{restorePractice:plan.saved});
    }
   }
   check('scroll coverage for configuration',wheelChecked,config);
   if(role==='presentation')await host.click('#presentation');
   await save();console.log(`layout ${width}x${height} ${theme} ${role}: ${total} slides`);
  }
  // Prove the clipping detector sees a real cut line, instead of merely running.
  await foreground(host);await move(0);await host.evaluate(()=>{const test=document.createElement('div');test.id='ego-clipping-control';test.style.cssText='width:20px;height:9px;overflow:hidden;font-size:20px;white-space:nowrap';test.textContent='NEGATIVE CONTROL';document.querySelector('#slide').append(test);});
  const negative=await host.evaluate(layoutAudit);check('negative control detects clipped text',negative.clipped.some(x=>x.text.includes('NEGATIVE CONTROL')));await host.evaluate(()=>document.querySelector('#ego-clipping-control').remove());
  // Personal track state: choose, enter a note, switch, reload, then inspect
  // actual outgoing socket payloads. No memo text is written to the manifest.
  await foreground(student);await viewport(student,1366);await move(32);await stable(student);console.log(await student.snapshot());
  const memo='EGO_PRIVATE_NOTE_'+iteration;
  await student.evaluate(()=>{window.__egoOutbound=[];window.__egoHttp=[];const original=window.fetch;window.fetch=function(url,options){window.__egoHttp.push(String(url)+' '+String(options?.body||''));return original.apply(this,arguments);};});
  await student.click('[data-track-choice="elementary"]');
  await student.click('[data-practice-id="E1"] .practice-sections button >> nth=2');
  await student.fill('[data-track-memo="E1"]',memo);
  await student.click('[data-track-choice="secondary"]');
  check('secondary track selects matching card and ZIP',await student.evaluate(()=>{const p=document.querySelector('[data-practice-id="M1"]');return p?.checkVisibility()&&!!p.querySelector('a[href="/downloads/M1.zip"]');}));
  await student.click('[data-track-choice="elementary"]');
  check('track switching preserves private memo',await student.evaluate(value=>document.querySelector('[data-track-memo="E1"]').value===value,memo));
  const outgoing=await student.evaluate(()=>[...window.__egoOutbound,...window.__egoHttp]);check('track selection and memo produce no private network payload',outgoing.every(x=>!x.includes(memo)&&!x.includes('elementary')&&!x.includes('secondary')&&!x.includes('practice-memo')),{messages:outgoing.length});
  await student.reload();await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');await stable(student);
  check('reload restores selected track and memo',await student.evaluate(value=>document.querySelector('[data-track-choice="elementary"]').getAttribute('aria-pressed')==='true'&&document.querySelector('[data-track-memo="E1"]').value===value,memo));
  // The real download control must dispatch a browser download, not just expose
  // a URL whose bytes can be fetched by an automated client.
  await move(24);await stable(student);
  await student.click('.practice-tabs button >> nth=0');
  await student.click('[data-practice-id="A"] .practice-sections button >> nth=1');
  console.log(await student.snapshot());
  if(!await student.evaluate(()=>document.querySelector('[data-practice-id="A"] .folder-card').open))await student.click('[data-practice-id="A"] .folder-card summary');
  const downloadPromise=student.waitForEvent('download',{timeout:30000});
  await student.click('[data-practice-id="A"] a[href="/downloads/A.zip"]');
  const download=await downloadPromise,uiFile=join(dir,'ui-download-A.zip');
  await download.saveAs(uiFile);
  const uiBytes=await read(uiFile),originalBytes=await read(join(root,'public/downloads/A.zip'));
  const uiZip=JSON.parse(execFileSync('python3',['-c','import sys,zipfile,json; z=zipfile.ZipFile(sys.argv[1]); print(json.dumps({"crcOk":z.testzip() is None,"files":len(z.namelist())}))',uiFile],{encoding:'utf8'}));
  check('UI anchor downloads the complete A ZIP',uiBytes.equals(originalBytes)&&uiZip.crcOk&&uiZip.files>0,{bytes:uiBytes.length,files:uiZip.files});
  await rm(uiFile);
  // Confirm delivered bytes are valid ZIPs and contain the real required inputs.
  for(const id of ['A','B','C','E1','E2','M1','M2']){
   const result=await student.fetch(`/downloads/${id}.zip`,{saveAs:join(dir,`download-${id}.zip`)});const bytes=await read(join(dir,`download-${id}.zip`));
   check(`download ${id}`,result.ok&&bytes[0]===80&&bytes[1]===75,{bytes:bytes.length});
   const listing=execFileSync('python3',['-c','import sys,zipfile,json; z=zipfile.ZipFile(sys.argv[1]); print(json.dumps(z.namelist()))',join(dir,`download-${id}.zip`)],{encoding:'utf8'});
   const files=JSON.parse(listing);check(`download ${id} includes inputs and next-input`,files.some(x=>x.includes('/inputs/'))&&files.some(x=>/next|다음/i.test(x)),{files:files.length});await rm(join(dir,`download-${id}.zip`));
  }
  // Normal-motion click moments, both speeds, all roles/themes/sizes. Test the
  // tip against measured target bounds and ripple center against the tip.
  for(const config of configurations){
   const {width,height,theme,role}=config;
   for(const p of [host,student]){await viewport(p,width,height);await media(p,theme,'no-preference');}
   const page=role==='student'?student:host;await foreground(page);if(role==='presentation')await host.click('#presentation');
   for(const [index,id] of [[23,'practice1'],[31,'practice3b']]){
    await move(index);await openDemo(page);await stable(page,{entry:true});
    const points=await page.evaluate(async()=>{const {demoDurations}=await import('/block-data.js'),data=JSON.parse(document.querySelector('.demo-player').dataset.demo),durations=demoDurations(data),mode3=data.fields.id[0]==='practice3b',stages=mode3?['open','folder','skill','type','log','result']:['open','folder','instruction','type','send','log','result'];let start=0;return stages.flatMap((stage,i)=>{const values=['folder','skill'].includes(stage)?[2.7,5.5]:stage==='send'?[2.7]:mode3&&stage==='type'?[7.3]:[];const points=values.filter(t=>t<durations[i]).map(t=>({stage,position:start+t}));start+=durations[i];return points;});});
    for(const speed of [1,2])for(const point of points){
     await control({type:'demo',id,position:point.position,playing:false,speed});await page.waitForFunction(position=>document.querySelector('.demo-player')?.dataset.position===position.toFixed(3),point.position);await stable(page);
     for(const shifted of [false,true]){
      if(shifted){await viewport(page,width+13,height);await stable(page);}
      const measured=await page.evaluate(cursorAudit),record={...config,width:width+(shifted?13:0),id,speed,...point,...measured};report.cursors.push(record);
      check('cursor tip and click ripple',!measured.missing&&measured.outsidePx<.6&&measured.pulseOffset<.1&&measured.visible&&measured.pulse>0,record);
      const audit=await auditPage(page);record.textAudit=audit;
      if(defects(audit))report.failures.push({name:'motion text layout',...config,id,point,audit});
     }
     await viewport(page,width,height);
    }
   }
   if(role==='presentation')await host.click('#presentation');
   console.log(`cursor ${width}x${height} ${theme} ${role}`);await save();
  }
  check('negative control detects cursor displacement',(await host.evaluate(cursorAudit,{shiftCursor:true})).outsidePx>100);
  check('negative control detects ripple displacement',(await host.evaluate(cursorAudit,{shiftCircle:true})).pulseOffset>10);
  const context={host,student,move,control,viewport,media,foreground,stable,check,report,layoutAudit,cursorAudit,typographyAudit,firstScreenAudit,openDemo,configurations,shot,dir,save};
  await runTypographyControls(context);await runNativeVisibilityControls(context);await runFirstScreenControls(context);await runPracticeCopies(context);await save();
  await runVisualScenes(context);await save();
  await runCovers(context);await save();
  await runSharedDemoView(context);await save();
  await runMidpoints(context);await save();
  await runMeasurementControls(context);await save();
  await runInteractions(context);await save();
  // Exercise actual replay, speed and next/previous controls.
  await foreground(host);await viewport(host,1366);await media(host,'light','no-preference');await move(24);await host.click('.open-demo');await host.waitForSelector('.demo-modal .demo-player',{state:'visible'});await host.click('.demo-modal [data-demo-action="speed"]');check('replay speed control',await host.evaluate(()=>document.querySelector('.demo-modal [data-demo-action="speed"]').textContent==='2×'));
  await host.click('.demo-modal [data-demo-action="next"]');check('replay next shot',await host.evaluate(()=>Number(document.querySelector('.demo-modal .demo-player').dataset.shot)>0));await host.click('.demo-modal [data-demo-action="previous"]');check('replay previous shot',await host.evaluate(()=>document.querySelector('.demo-modal .demo-player').dataset.shot==='0'));await host.keyboard.press('Escape');
  await foreground(host);await move(4);await media(host,'dark','reduce');await stable(host);check('reduced motion shows final scene',await host.evaluate(()=>document.querySelector('.scene-secretary')?.dataset.playing==='final'));
  await move(23);await openDemo(host);await stable(host);check('reduced motion shows complete demo',await host.evaluate(()=>{const p=document.querySelector('.demo-player');return p.dataset.playing==='false'&&Number(p.dataset.position)===Number(p.dataset.duration);}));
  // Reduced motion remains a static reading mode even after user controls.
  // Observe positions at two real times at least 30 ms apart; a fleeting stopped state cannot pass.
  const reducedState=async()=>host.evaluate(async()=>{
   const p=document.querySelector('.demo-player');
   const before=Number(p.dataset.position),beforePlaying=p.dataset.playing,beforePulse=Number(getComputedStyle(p.querySelector('.demo-cursor circle')).opacity);
   const observedAt=performance.now();await new Promise(r=>setTimeout(r,32));
   return {observationMs:performance.now()-observedAt,before,beforePlaying,beforePulse,position:Number(p.dataset.position),duration:Number(p.dataset.duration),shot:Number(p.dataset.shot),playing:p.dataset.playing,pulse:Number(getComputedStyle(p.querySelector('.demo-cursor circle')).opacity),speedDisabled:p.querySelector('[data-demo-action="speed"]').disabled};
  });
  for(const [index,id] of [[23,'practice1'],[31,'practice3b']]){
   await move(index);await openDemo(host);await stable(host);
   const durations=await host.evaluate(async()=>{const {demoDurations}=await import('/block-data.js');return demoDurations(JSON.parse(document.querySelector('.demo-player').dataset.demo));});
   const endAt=shot=>durations.slice(0,shot+1).reduce((sum,value)=>sum+value,0);
   for(const action of ['play','restart']){
    await host.click(`[data-demo-action="${action}"]`);
    const state=await reducedState();
    check(`reduced motion ${action} remains at final result`,state.beforePlaying==='false'&&state.beforePulse===0&&state.playing==='false'&&state.position===state.duration&&state.before===state.position&&state.observationMs>=30&&state.pulse===0,{id,...state});
   }
   let state=await reducedState();check('reduced motion disables meaningless speed control',state.speedDisabled,{id});
   const finalShot=durations.length-1;
   await host.click('[data-demo-action="previous"]');state=await reducedState();
   check('reduced previous shows static end of previous shot',state.shot===finalShot-1&&Math.abs(endAt(finalShot-1)-state.position)<.02&&state.beforePlaying==='false'&&state.beforePulse===0&&state.playing==='false'&&state.before===state.position&&state.observationMs>=30&&state.pulse===0,{id,...state});
   await host.click('[data-demo-action="next"]');state=await reducedState();
   check('reduced next shows static final shot',state.shot===finalShot&&Math.abs(endAt(finalShot)-state.position)<.02&&state.beforePlaying==='false'&&state.beforePulse===0&&state.playing==='false'&&state.before===state.position&&state.observationMs>=30&&state.pulse===0,{id,...state});
  }
  await runColorControls(context);await runActiveStates(context);await save();
  await foreground(host);await viewport(host,1366);await stable(host);
  for(const [role,p] of [['host',host],['student',student]])check('no browser runtime errors',(await p.evaluate(()=>window.__egoErrors||[])).length===0,{role,errors:await p.evaluate(()=>window.__egoErrors||[])});
  await host.click('#end-class');await host.click('#confirm-end');await student.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.');check('class end reaches participant',true);
 }catch(error){report.failures.push({name:'fatal',message:String(error?.message||error)});console.error('UI verification interrupted:',String(error?.message||error));}
 finally{
  report.completed=new Date().toISOString();
  const sources=report.screens.filter(x=>x.kind==='contact-source');
  if(sources.length){
   await writeFile(join(dir,'contact-input.json'),JSON.stringify(sources));
   execFileSync('python3',[join(root,'tests/ego/contact.py'),dir],{stdio:'inherit'});
   for(const x of sources)await rm(join(dir,x.file));await rm(join(dir,'contact-input.json'));
   report.contacts=['participant-1366x768','presentation-1920x1080'].map(group=>({file:`contact-${group}.jpg`,group,slides:sources.filter(x=>x.group===group).length,...(group.startsWith('participant')?{role:'student',width:1366,height:768}:{role:'presentation',width:1920,height:1080}),theme:'light'}));
   for(const contact of report.contacts)check('required contact sheet covers all 37 slides',contact.slides===37,contact);
   report.screens=report.screens.filter(x=>x.kind!=='contact-source');
  }
  report.summary={nativeVisibilityControlChecks:report.nativeVisibilityControls?.checks||0,sharedDemoSurfaceCases:report.sharedDemoViews?.length||0,sharedDemoMotionCases:report.sharedDemoMotion?.length||0,sharedDemoMessageSegments:report.sharedDemoMessages?.length||0,coverImageAreaCases:report.coverAreas?.length||0,coverLayoutCases:report.coverLayouts?.length||0,coverReducedReplayCases:report.coverReducedReplay?.length||0,coverNormalReplayCases:report.coverNormalReplay?.length||0,firstScreenCases:report.firstScreens.length,memeStateCases:report.memeLayouts?.length||0,wowCaptureCases:report.wowCaptures?.length||0,wowLayoutCases:report.wowLayouts?.length||0,practiceCopyCases:report.practiceCopies?.length||0,layoutCases:report.layouts.length,practicePanelCases:report.practiceLayouts.length,cursorCases:report.cursors.length,midpointCases:report.midpoints.length,interactionCases:report.interactions?.length||0,modalCases:report.modalLayouts?.length||0,shellCases:report.shellLayouts?.length||0,activeStateCases:report.activeLayouts?.length||0,colorControlChecks:report.colorControls?.checks||0,colorFixtureCases:report.colorControls?.computed.length||0,scrollCases:report.scrolls.length,checks:report.checks.length,failures:report.failures.length};await save();console.log(report.summary);
 }
 if(report.failures.length)throw Error(`${report.failures.length} UI checks failed; inspect ${join(dir,'manifest.json')}`);
}
