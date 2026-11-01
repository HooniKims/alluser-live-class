// Standalone regression module: callers supply their existing authenticated
// host/student pages. No classroom, browser or participant is created here.
function installObserver(){
 if(window.__egoSharedDemoObserver)return;
 const Original=window.WebSocket,send=Original.prototype.send;
 const state={Original,send,sockets:new Map(),connections:0,received:0,outgoing:[],latest:null,studentSocket:null};
 const attach=ws=>{
  if(state.sockets.has(ws)||!ws.url.includes('/api/rooms/'))return;
  state.connections++;if(new URL(ws.url).searchParams.get('role')==='student')state.studentSocket=ws;
  const listener=event=>{let data;try{data=JSON.parse(event.data);}catch{return;}if(data.type!=='state')return;state.received++;state.latest={index:data.index,demoView:data.demoView,demo:data.demo,timerActive:!!data.timer,connected:data.connected};};
  ws.addEventListener('message',listener);state.sockets.set(ws,listener);
 };
 const wrapped=function(data){attach(this);try{const item=JSON.parse(data);state.outgoing.push({type:item.type,index:item.index,id:item.id,view:item.view});}catch{}return send.call(this,data);};
 const ProxySocket=new Proxy(Original,{construct(target,args,newTarget){const ws=Reflect.construct(target,args,newTarget);attach(ws);return ws;}});
 state.wrapped=wrapped;state.ProxySocket=ProxySocket;Original.prototype.send=wrapped;window.WebSocket=ProxySocket;window.__egoSharedDemoObserver=state;
}
function observerSnapshot(){const state=window.__egoSharedDemoObserver;return state?{connections:state.connections,received:state.received,outgoing:state.outgoing.slice(),latest:state.latest}:null;}
function removeObserver(){const s=window.__egoSharedDemoObserver;if(!s)return false;for(const [ws,listener] of s.sockets)ws.removeEventListener('message',listener);if(s.Original.prototype.send===s.wrapped)s.Original.prototype.send=s.send;if(window.WebSocket===s.ProxySocket)window.WebSocket=s.Original;delete window.__egoSharedDemoObserver;return true;}

export function sharedDemoSurface(){
 const player=document.querySelector('.scene-demo .demo-player'),wow=document.querySelector('.scene-assembly,.scene-reuse'),scroll=document.querySelector('.slide-scroll'),view=player?.querySelector('.demo-viewport'),cursor=player?.querySelector('.demo-cursor');
 const visible=el=>!!el?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
 const b=scroll?.getBoundingClientRect(),port=b?{left:Math.max(0,b.left+scroll.clientLeft),right:Math.min(innerWidth,b.left+scroll.clientLeft+scroll.clientWidth),top:Math.max(0,b.top+scroll.clientTop),bottom:Math.min(innerHeight,b.top+scroll.clientTop+scroll.clientHeight)}:null;
 const painted=el=>{if(!visible(el)||!port)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.right>port.left&&r.left<port.right&&r.bottom>port.top&&r.top<port.bottom;};
 return {at:performance.now(),index:Number(document.querySelector('#slide')?.dataset.slide)-1,view:document.querySelector('#slide')?.dataset.demoView,connected:document.querySelector('#connection')?.textContent==='연결됨',following:document.querySelector('#follow')?.getAttribute('aria-pressed')==='true',donePressed:document.querySelector('#check-done')?.getAttribute('aria-pressed'),playerVisible:painted(player)&&painted(view),playerRendered:visible(player),wowVisible:painted(wow),playing:player?.dataset.playing,position:Number(player?.dataset.position),duration:Number(player?.dataset.duration),reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,cursorVisible:visible(cursor),pulse:cursor?Number(getComputedStyle(cursor.querySelector('circle')).opacity):null,detached:visible(player?.querySelector('[data-demo-action="follow"]')),sameDetachedPlayer:window.__egoSharedDemoObserver?.detachedPlayer===player};
}
const matchesSurface=(s,view)=>s.connected&&s.view===view&&(view==='demo'?s.playerVisible&&!s.wowVisible:s.wowVisible&&!s.playerRendered);

// Reused by the existing live-playback test: it never clicks a student opener.
export async function waitForSharedDemoSurface({foreground,check},page,view,detail={}){
 const deadline=Date.now()+8000;let state,frames=0;
 do{
  await foreground(page);await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});frames++;
  state=await page.evaluate(sharedDemoSurface);
  if(matchesSurface(state,view)&&(detail.index===undefined||state.index===detail.index)){
   check('shared demo surface is actually visible',true,{...detail,page:page.label,expectedView:view,frames,state});return state;
  }
 }while(Date.now()<deadline);
 check('shared demo surface is actually visible',false,{...detail,page:page.label,expectedView:view,frames,state});
 throw Error('Shared demo surface deadline: '+JSON.stringify({page:page.label,expectedView:view,detail,state}));
}

export async function runSharedDemoView(context){
 const {host,student,move,viewport,media,foreground,check,report}=context;
 report.sharedDemoViews ||= [];report.sharedDemoMotion ||= [];report.sharedDemoMessages ||= [];
 const startChecks=report.checks?.length||0,registrations=[],studentSegments=[];
 const frame=async page=>{await foreground(page);await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});};
 const wait=async(page,label,predicate,detail={})=>{
  const deadline=Date.now()+8000;let observation;
  do{await frame(page);observation={surface:await page.evaluate(sharedDemoSurface),observer:await page.evaluate(observerSnapshot)};if(predicate(observation)){check(label,true,{...detail,...observation});return observation;}}while(Date.now()<deadline);
  check(label,false,{...detail,...observation});throw Error(label+' deadline: '+JSON.stringify(observation));
 };
 const click=async(page,selector)=>{
  const deadline=Date.now()+8000;let last;
  do{
   await frame(page);
   last=await page.evaluate(selector=>{
    const el=document.querySelector(selector);if(!el)return {ready:false,missing:true};
    let opacity=1;for(let p=el;p;p=p.parentElement)opacity*=Number(getComputedStyle(p).opacity);
    const visible=el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});if(!visible||opacity<.99)return {ready:false,opacity,visible};
    el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return {ready:!el.disabled&&r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&!!hit&&(hit===el||el.contains(hit)),opacity,visible};
   },selector);
   if(last.ready){await page.click(selector);return;}
  }while(Date.now()<deadline);
  throw Error('Shared demo UI control deadline: '+JSON.stringify({page:page.label,selector,last}));
 };
 const surface=async(page,view,detail)=>{const state=await waitForSharedDemoSurface(context,page,view,detail);report.sharedDemoViews.push({...detail,page:page.label,expectedView:view,...state});return state;};
 const both=async(view,detail)=>{const h=await surface(host,view,{...detail,role:'host'}),s=await surface(student,view,{...detail,role:'student'});return {host:h,student:s};};
 const server=page=>page.evaluate(observerSnapshot);
 const policy=async(page,detail)=>{
  await frame(page);const before=await page.evaluate(sharedDemoSurface),deadline=Date.now()+4000;let after;
  do{await frame(page);after=await page.evaluate(sharedDemoSurface);}while(after.at-before.at<600&&Date.now()<deadline);
  const seconds=(after.at-before.at)/1000,rate=(after.position-before.position)/seconds;
  const ok=before.reduced?before.playing==='false'&&after.playing==='false'&&before.position===before.duration&&after.position===after.duration&&before.position===after.position&&!before.cursorVisible&&!after.cursorVisible&&before.pulse===0&&after.pulse===0:before.playing==='true'&&after.playing==='true'&&after.position>before.position&&rate>=.7&&rate<=1.3;
  report.sharedDemoMotion.push({...detail,page:page.label,before,after,seconds,rate});
  check('shared view respects each page motion policy',seconds>=.6&&ok,{...detail,page:page.label,before,after,seconds,rate});
 };
 const assertRevision=async(before,view,detail)=>{
  const result=await wait(student,'host view revision reaches participant snapshot',o=>o.observer?.latest?.demoView?.view===view&&o.observer.latest.demoView.revision>before,detail);
  const remote=result.observer.latest;
  check('shared view snapshot carries matching playback policy',view==='demo'?remote.demo?.playing===true&&remote.demo.position===0&&remote.demo.speed===1:remote.demo?.playing===false,{...detail,remote});
  return remote.demoView.revision;
 };
 const open=async(detail)=>{
  const previous=(await server(student))?.latest?.demoView?.revision??-1;
  await click(host,'.wow-open-demo');const openedAt=Date.now(),surfaces=await both('demo',detail),elapsed=(Date.now()-openedAt)/1000;
  check('normal shared opening starts near the new zero position',Object.values(surfaces).every(s=>s.reduced||s.position>=0&&s.position<=elapsed+1.5),{...detail,elapsed,surfaces});
  return assertRevision(previous,'demo',detail);
 };
 const back=async(detail)=>{
  const previous=(await server(student))?.latest?.demoView?.revision??-1;
  await click(host,'.wow-back');await both('wow',detail);return assertRevision(previous,'wow',detail);
 };
 const checkin=async detail=>{
  const before=(await server(student))?.received||0,pressed=(await student.evaluate(sharedDemoSurface)).donePressed;await click(student,'#check-done');
  return wait(student,'unrelated check-in snapshot is received',o=>o.observer?.received>before&&o.surface.donePressed!==pressed,detail);
 };
 const timer=async(active,detail)=>{
  if(active){await foreground(host);await host.fill('#timer-minutes','1');await click(host,'#timer-form button');}
  else await click(host,'#timer-stop');
  return wait(student,'unrelated timer snapshot is received',o=>o.observer?.latest?.timerActive===active,detail);
 };
 const localNavigation=async(index,detail)=>{
  await click(student,'#prev');await wait(student,'participant enters a previous slide locally',o=>o.surface.index===index-1&&!o.surface.following,detail);
  await click(student,'#next');return wait(student,'participant returns to the same slide while detached',o=>o.surface.index===index&&!o.surface.following&&o.surface.view==='wow',detail);
 };
 const following=async()=>{if(!await student.evaluate(()=>document.querySelector('#follow')?.getAttribute('aria-pressed')==='true'))await click(student,'#follow');};
 try{
  for(const page of [host,student]){
   const registration=await page.cdp('Page.addScriptToEvaluateOnNewDocument',{source:'('+installObserver.toString()+')()'});registrations.push({page,identifier:registration.identifier});await page.evaluate(installObserver);
   await viewport(page,1366,768);await media(page,'light','no-preference');
  }
  await foreground(host);if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');
  await following();
  // Existing sockets become observable on their next real UI send. A pair of
  // check-ins returns the fictitious participant's original answer unchanged.
  await checkin({phase:'attach observer'});await checkin({phase:'restore initial check-in'});
  for(const [index,id] of [[23,'practice1'],[31,'practice3b']]){
   const detail={slide:index+1,index,id,hostMotion:'no-preference',studentMotion:'no-preference'};
   for(const page of [host,student])await media(page,'light','no-preference');
   await following();await move(index-1);await move(index);await both('wow',{...detail,phase:'initial'});
   const originalDone=await student.evaluate(()=>document.querySelector('#check-done').getAttribute('aria-pressed'));
   const revision=await open({...detail,phase:'host only open'});
   await policy(host,{...detail,role:'host'});await policy(student,{...detail,role:'student'});
   // Reload restores the server's already-open surface without a student click.
   studentSegments.push(await server(student));await student.reload();
   await both('demo',{...detail,phase:'student reload while open'});
   check('reload restores the current shared revision without a student opener',(await server(student))?.latest?.demoView?.revision===revision,{...detail,revision,observer:await server(student)});
   const connectionBefore=(await server(student)).connections;
   const closed=await student.evaluate(()=>{const s=window.__egoSharedDemoObserver,ws=s?.studentSocket;if(!ws||ws.readyState!==WebSocket.OPEN)return false;ws.close(4000,'Ego shared-view reconnect probe');return true;});
   check('reconnect probe closes the observed participant socket',closed,detail);
   await wait(student,'participant reconnects and receives the open shared surface',o=>o.observer?.connections>connectionBefore&&o.observer.latest?.demoView?.revision===revision&&matchesSurface(o.surface,'demo'),detail);
   await localNavigation(index,detail);await click(student,'#follow');
   await surface(student,'demo',{...detail,phase:'same-index follow restores shared view'});
   check('same-index follow is active',await student.evaluate(()=>document.querySelector('#follow').getAttribute('aria-pressed')==='true'),detail);
   // A following student may preview locally until a NEW host view revision.
   await click(student,'.wow-back');await surface(student,'wow',{...detail,phase:'student local wow'});
   const localRevision=(await server(student)).latest.demoView.revision;
   await checkin(detail);await timer(true,detail);
   const local=await surface(student,'wow',{...detail,phase:'local view after unrelated broadcasts'}),remote=(await server(student)).latest;
   check('check-in and timer preserve local view and shared revision',local.following&&remote.demoView.revision===localRevision&&remote.demoView.view==='demo',detail);
   await timer(false,detail);
   await back({...detail,phase:'host revision resets following local view'});
   await open({...detail,phase:'new host revision overrides following local preview'});
   // Local route navigation stops following shared view changes. Returning via
   // #follow at the same index must explicitly reapply the latest snapshot.
   await localNavigation(index,detail);await click(host,'.wow-back');await surface(host,'wow',{...detail,phase:'host back while student detached'});
   const beforeDetached=(await server(student)).latest.demoView.revision;
   await click(host,'.wow-open-demo');await surface(host,'demo',{...detail,phase:'host reopen while student detached'});
   await wait(student,'detached participant receives new host revision without changing local view',o=>o.observer?.latest?.demoView?.revision>beforeDetached&&o.observer.latest.demoView.view==='demo'&&!o.surface.following&&matchesSurface(o.surface,'wow'),detail);
   await click(student,'#follow');await surface(student,'demo',{...detail,phase:'same-index follow after new host revision'});
   // Individual playback pause is distinct from slide following and survives
   // view-only changes without remounting the demo controller.
   await wait(student,'normal participant is playing before private pause',o=>o.surface.playing==='true',detail);
   await click(student,'.scene-demo [data-demo-action="play"]');
   const paused=await wait(student,'participant privately pauses the demo',o=>o.surface.playing==='false'&&o.surface.detached,detail);
   await student.evaluate(()=>{window.__egoSharedDemoObserver.detachedPlayer=document.querySelector('.scene-demo .demo-player');});
   await click(host,'.scene-demo [data-demo-action="play"]');await click(host,'.scene-demo [data-demo-action="play"]');
   await checkin(detail);await back({...detail,phase:'back with student privately paused'});await open({...detail,phase:'reopen with student privately paused'});
   const retained=await surface(student,'demo',{...detail,phase:'private pause survives shared revision'});
   check('view revisions preserve private pause and the demo element',retained.sameDetachedPlayer&&retained.detached&&retained.playing==='false'&&retained.position===paused.surface.position,{...detail,paused:paused.surface,retained});
   await click(student,'.scene-demo [data-demo-action="follow"]');await policy(student,{...detail,phase:'demo follow resumes remote playback'});
   await back({...detail,phase:'host back closes both surfaces'});
   if(await student.evaluate(()=>document.querySelector('#check-done').getAttribute('aria-pressed'))!==originalDone)await checkin({...detail,phase:'restore check-in'});
   if(context.save)await context.save();
  }
  // Opening is a server action even when the host requests reduced motion.
  for(const [index,id] of [[23,'practice1'],[31,'practice3b']])for(const [hostMotion,studentMotion] of [['reduce','no-preference'],['no-preference','reduce']]){
   const detail={slide:index+1,index,id,hostMotion,studentMotion};
   await following();await media(host,'light',hostMotion);await media(student,'light',studentMotion);await move(index-1);await move(index);await both('wow',{...detail,phase:'mixed initial'});
   await open({...detail,phase:'mixed host-only open'});await policy(host,{...detail,role:'host'});await policy(student,{...detail,role:'student'});await back({...detail,phase:'mixed host back'});
   if(context.save)await context.save();
  }
 }finally{
  // Preserve all observer segments across reloads, then remove only this
  // module's instrumentation; the suite's existing monitors remain installed.
  studentSegments.push(await student.evaluate(observerSnapshot));
  report.sharedDemoMessages=studentSegments.filter(Boolean).map(({outgoing,received,connections})=>({outgoing,received,connections}));
  const sent=report.sharedDemoMessages.flatMap(segment=>segment.outgoing).filter(message=>message.type==='demoView');
  check('participant UI sends no shared demoView commands',sent.length===0,{commands:sent,segments:report.sharedDemoMessages.length});
  for(const {page,identifier} of registrations){if(identifier)await page.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier});await page.evaluate(removeObserver);}
 }
 report.sharedDemoSummary={surfaceCases:report.sharedDemoViews.length,motionCases:report.sharedDemoMotion.length,messageSegments:report.sharedDemoMessages.length,checksAdded:(report.checks?.length||0)-startChecks};
 if(context.save)await context.save();return report.sharedDemoSummary;
}
