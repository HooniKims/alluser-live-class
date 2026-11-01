// PREPARED ONLY. This bundled runner creates, joins and ends a fresh test class
// AFTER the selected formal full suite finishes. The embedded keyboard helper
// below accepts that active class; the helper itself does not create/join/end it.
// No timeline seek, DOM focus(), click(), or state mutation is used to activate
// the meme controls. The only activation input is native Enter / Space.
// The temporary capture listeners observe trusted native events and are removed
// in finally; no application handler is replaced.

const memes = [[6,'compare'],[12,'autonomy'],[14,'sort'],[19,'watch'],[20,'rules'],[26,'findings'],[29,'skill'],[31,'revision']];
const configurations = ['light','dark'].flatMap(theme => ['no-preference','reduce'].map(motion => ({role:'student',width:1366,height:768,theme,motion})));

// Self-contained browser callback. Text/geometry is read from the actual target,
// including five hit-test points so a thin overlay is not missed by a center test.
function keyboardState({id,action}) {
 const wrapper=document.querySelector(`[data-meme-id="${id}"]`);
 const target=wrapper?.querySelector(`[data-meme-action="${action}"]`);
 const scroll=document.querySelector('.slide-scroll'),active=document.activeElement;
 const describe=el=>el?{tag:el.tagName,id:el.id||null,className:typeof el.className==='string'?el.className:null,
  action:el.dataset?.memeAction||null,meme:el.closest?.('[data-meme-id]')?.dataset.memeId||null,
  text:el.textContent?.trim().slice(0,120)||'',tabIndex:el.tabIndex}:null;
 const rect=el=>{const r=el?.getBoundingClientRect();return r?{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}:null;};
 const visible=el=>!!el?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
 const opacity=el=>{let result=1;for(let node=el;node;node=node.parentElement)result*=Number(getComputedStyle(node).opacity);return result;};
 const bounds=rect(target),sb=rect(scroll),port=sb?{
  left:Math.max(0,sb.left+scroll.clientLeft),top:Math.max(0,sb.top+scroll.clientTop),
  right:Math.min(innerWidth,sb.left+scroll.clientLeft+scroll.clientWidth),bottom:Math.min(innerHeight,sb.top+scroll.clientTop+scroll.clientHeight)
 }:null;
 const inside=!!bounds&&!!port&&bounds.width>0&&bounds.height>0&&bounds.left>=port.left-1&&bounds.right<=port.right+1&&bounds.top>=port.top-1&&bounds.bottom<=port.bottom+1;
 const points=inside?[[.5,.5],[.15,.15],[.85,.15],[.15,.85],[.85,.85]].map(([x,y])=>{
  const px=bounds.left+bounds.width*x,py=bounds.top+bounds.height*y,hit=document.elementFromPoint(px,py);
  return {x:px,y:py,clear:!!hit&&(hit===target||target.contains(hit)),hit:describe(hit)};
 }):[];
 const concept=wrapper?.querySelector('[data-meme-concept]'),image=wrapper?.querySelector('[data-meme-image]'),caption=wrapper?.querySelector('[data-meme-caption]');
 const actualSlide=Number(document.querySelector('#slide')?.dataset.slide)||Number(document.querySelector('#slide-counter')?.textContent?.split('/')[0]);
 return {actualViewport:{width:innerWidth,height:innerHeight},motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'reduce':'no-preference',
  theme:{selected:document.documentElement.dataset.theme||null,preferred:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'},
  actualSlide,missing:!wrapper||!target,state:wrapper?.dataset.memeState||null,action,
  conceptVisible:visible(concept),imageVisible:visible(image),imageLoaded:!!image?.complete&&image.naturalWidth>0,captionVisible:visible(caption),
  focused:!!target&&active===target,documentFocused:document.hasFocus(),active:describe(active),target:describe(target),
  buttonVisible:visible(target),buttonOpacity:target?opacity(target):0,buttonDisabled:!!target?.disabled,bounds,port,inside,hitPoints:points,
  ready:!!target&&visible(target)&&opacity(target)>=.99&&!target.disabled&&inside&&points.length===5&&points.every(point=>point.clear),
  scrollTop:scroll?.scrollTop??null};
}

function installKeyboardProbe(id) {
 const key='__round20KeyboardMemeProbe';
 if(window[key])return {installed:false,reason:'A keyboard meme probe already exists'};
 const events=[];
 const observe=event=>{
  const control=event.target?.closest?.(`[data-meme-id="${id}"] [data-meme-action]`);
  if(!control)return;
  if(event.type!=='click'&&!['Enter',' ','Spacebar','Space'].includes(event.key))return;
  events.push({type:event.type,key:event.key||null,code:event.code||null,repeat:!!event.repeat,
   trusted:event.isTrusted,detail:event.detail,action:control.dataset.memeAction,
   activeAction:document.activeElement?.dataset?.memeAction||null,at:performance.now()});
 };
 for(const type of ['keydown','keyup','click'])document.addEventListener(type,observe,true);
 window[key]={id,events,observe};return {installed:true};
}

function removeKeyboardProbe() {
 const key='__round20KeyboardMemeProbe',probe=window[key];
 if(!probe)return {removed:false,events:[]};
 for(const type of ['keydown','keyup','click'])document.removeEventListener(type,probe.observe,true);
 const events=probe.events.slice();delete window[key];return {removed:true,events};
}

/**
 * ctx signature:
 * { student, host, move(zeroBasedIndex), viewport(page,width,height),
 *   media(page,theme,motion), foreground(page), stable(page), waitFinal(page),
 *   check(name,ok,detail), report, save(), inspect(page,record), shot? }
 * inspect owns layout/typography/first-screen checks and problem screenshots.
 * This fragment adds report.keyboardMemes and report.keyboardMemeSummary.
 * Configurations: 8 memes x 2 themes x 2 motion policies = 32 UI journeys.
 * Each journey: initial inspection -> native Tab -> Enter -> concept inspection
 * -> Space on the product-focused replay button -> replay inspection.
 */
async function runKeyboardMemes(ctx) {
 const {student,host,move,viewport,media,foreground,waitFinal,check,report,save,inspect}=ctx;
 for(const name of ['move','viewport','media','foreground','waitFinal','check','inspect'])if(typeof ctx[name]!=='function')throw Error(`runKeyboardMemes requires ctx.${name}`);
 if(!student||!host||!report)throw Error('runKeyboardMemes requires active student/host pages and a report');
 report.keyboardMemes ||= [];
 const initialCount=report.keyboardMemes.length;
 const state=action=>student.evaluate(keyboardState,action);
 const inspectPhase=async(record,phase)=>{
  const evidence=await inspect(student,{slide:record.slide,id:record.id,role:record.role,width:record.width,height:record.height,theme:record.theme,motion:record.motion,surface:'keyboard meme',phase});
  record.inspects.push({phase,...evidence});return evidence;
 };
 const tabTo=async id=>{
  const path=[];let current=await state({id,action:'reveal'});
  path.push({tabs:0,active:current.active,focused:current.focused});
  for(let tabs=1;!current.focused&&tabs<=100;tabs++){
   await student.keyboard.press('Tab');current=await state({id,action:'reveal'});
   path.push({tabs,active:current.active,focused:current.focused});
  }
  return {found:current.focused,tabs:path.length-1,path,state:current};
 };
 const assertSurface=(record,phase,s)=>{
  const expected=phase==='concept'?'concept':'meme';
  const visible=s.state===expected&&(expected==='concept'?s.conceptVisible&&!s.imageVisible:s.imageLoaded&&s.imageVisible&&s.captionVisible&&!s.conceptVisible);
  const effectiveTheme=['light','dark'].includes(s.theme.selected)?s.theme.selected:s.theme.preferred;
  check('keyboard meme keeps its authored state and visible surface',!s.missing&&s.actualSlide===record.slide&&visible,{...identity(record),phase,state:s});
  check('keyboard meme uses the actual required viewport, theme and motion policy',s.actualViewport.width===record.width&&s.actualViewport.height===record.height&&s.motion===record.motion&&effectiveTheme===record.theme,{...identity(record),phase,effectiveTheme,state:s});
 };
 const identity=record=>({slide:record.slide,id:record.id,role:record.role,width:record.width,height:record.height,theme:record.theme,motion:record.motion});
 const activate=async(record,key,action,nextAction,phase)=>{
  const before=await state({id:record.id,action});
  const ready=before.focused&&before.documentFocused&&before.ready;
  check('keyboard meme activation targets the focused unobscured button',ready,{...identity(record),key,action,before});
  if(!ready)throw Error(`Cannot activate ${record.id} ${action}: target is not focused and ready`);
  const offset=await student.evaluate(()=>window.__round20KeyboardMemeProbe.events.length);
  const entry={key,action,before,after:null,events:[]};record.actions.push(entry);
  // Exactly one native key press; no retry and no pointer fallback.
  await student.keyboard.press(key);
  await student.waitForFunction(({id,expected})=>document.querySelector(`[data-meme-id="${id}"]`)?.dataset.memeState===expected,
   {id:record.id,expected:phase==='concept'?'concept':'meme'},{timeout:4000});
  await waitFinal(student);
  entry.after=await state({id:record.id,action:nextAction});
  entry.events=await student.evaluate(offset=>window.__round20KeyboardMemeProbe.events.slice(offset),offset);
  const clicks=entry.events.filter(event=>event.type==='click');
  const downs=entry.events.filter(event=>event.type==='keydown');
  const keyMatches=key==='Enter'?downs[0]?.key==='Enter':[' ','Spacebar','Space'].includes(downs[0]?.key);
  const exact=clicks.length===1&&clicks[0].action===action&&clicks[0].trusted&&clicks[0].detail===0&&
   downs.length===1&&keyMatches&&downs[0].action===action&&downs[0].trusted&&!downs[0].repeat&&entry.events.every(event=>!event.repeat);
  check('one native meme key produces exactly one trusted keyboard activation',exact,{...identity(record),key,action,events:entry.events});
  assertSurface(record,phase,entry.after);
  check('meme transition preserves visible keyboard focus on the next action',entry.after.focused&&entry.after.documentFocused&&entry.after.ready,{...identity(record),phase,state:entry.after});
  await inspectPhase(record,phase);
  return entry.after;
 };
 await foreground(host);
 if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');
 for(const config of configurations){
  for(const page of [host,student]){await viewport(page,config.width,config.height);await media(page,config.theme,config.motion);}
  for(const [slide,id] of memes){
   const record={...config,slide,id,started:new Date().toISOString(),before:null,focusPath:null,actions:[],after:null,inspects:[],completed:false};
   report.keyboardMemes.push(record);let probeInstalled=false;
   try{
    await move(slide-1);await foreground(student);await waitFinal(student);
    record.before=await state({id,action:'reveal'});assertSurface(record,'initial',record.before);
    await inspectPhase(record,'initial');
    const installed=await student.evaluate(installKeyboardProbe,id);
    check('keyboard meme observation installs without replacing application handlers',installed.installed,{...identity(record),...installed});
    if(!installed.installed)throw Error(installed.reason);probeInstalled=true;
    record.focusPath=await tabTo(id);
    check('native Tab reaches the meme reveal button within one hundred steps',record.focusPath.found,{...identity(record),...record.focusPath});
    if(!record.focusPath.found)throw Error(`Native Tab did not reach ${id} reveal`);
    await activate(record,'Enter','reveal','replay','concept');
    // The application itself focuses replay after Enter. Do not call focus()
    // or Tab here: either would conceal a broken focus handoff.
    record.after=await activate(record,'Space','replay','reveal','replay');
    record.completed=true;
   }catch(error){
    record.error=String(error?.message||error);
    check('keyboard meme journey completes without fallback input',false,{...identity(record),message:record.error});
   }finally{
    if(probeInstalled){
     record.probeCleanup=await student.evaluate(removeKeyboardProbe);
     check('keyboard meme observation removes all temporary listeners',record.probeCleanup.removed,{...identity(record),removed:record.probeCleanup.removed});
    }
    record.finished=new Date().toISOString();if(save)await save();
   }
  }
 }
 const records=report.keyboardMemes.slice(initialCount);
 report.keyboardMemeSummary={expectedJourneys:32,recordedJourneys:records.length,completedJourneys:records.filter(row=>row.completed).length,
  inspections:records.reduce((count,row)=>count+row.inspects.length,0),attemptedNativeKeys:records.reduce((count,row)=>count+row.actions.length,0),
  observedTrustedKeyboardClicks:records.reduce((count,row)=>count+row.actions.reduce((n,action)=>n+action.events.filter(event=>event.type==='click'&&event.trusted&&event.detail===0).length,0),0),
  configurations,slides:memes.map(([slide,id])=>({slide,id})),keyboardOnly:true};
 check('keyboard meme supplement covers eight scenes in both themes and motion policies',records.length===32&&records.every(row=>row.completed)&&new Set(records.map(row=>`${row.slide}:${row.theme}:${row.motion}`)).size===32,report.keyboardMemeSummary);
 if(save)await save();return report.keyboardMemeSummary;
}


// Runner entry: use globalThis.__round20Iteration (default 2). Run via ego-browser
// only AFTER that formal iteration finishes; this entry creates a fresh class.
// Reuses TaskSpace 4 p1/p2. Does not alter the current suite or product files.
// The resulting supplemental JSON is distinct from the original full manifest.
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const iteration=Number(globalThis.__round20Iteration ?? 2);
if(!Number.isInteger(iteration)||iteration<1)throw Error('globalThis.__round20Iteration must be a positive integer');
const dir=join(root,`verification/round20/iter-${iteration}`);
const {layoutAudit,practiceAuditPlan}=await import(pathToFileURL(join(root,'tests/ego/audit.mjs')).href);
const {typographyAudit}=await import(pathToFileURL(join(root,'tests/ego/typography.mjs')).href);
const {firstScreenAudit}=await import(pathToFileURL(join(root,'tests/ego/first-screen.mjs')).href);
const {settlePage}=await import(pathToFileURL(join(root,'tests/ego/settle.mjs')).href);
const {measureMemePaint}=await import(pathToFileURL(join(root,'tests/ego/visual-scenes.mjs')).href);
const {demoLength}=await import(pathToFileURL(join(root,'public/block-data.js')).href);
const {scrollAudit}=await import(pathToFileURL(join(root,'tests/ego/scroll.mjs')).href);
const {runTranscriptChecks,defaultTranscriptConfigurations:transcriptConfigurations}=await import(new URL('./transcript-open-checks.mjs',import.meta.url).href);
const full=JSON.parse(await readFile(join(dir,'manifest.json'),'utf8'));
const fatalFull=full.failures?.some(item=>item.name==='fatal');
const fullClassClosed=full.checks?.some(item=>item.name==='class end reaches participant'&&item.ok===true);
// The full suite writes completed/summary even after a fatal collector error.
// Such a failure can bypass its class-end UI; never navigate those pages away
// to create a fresh class. Ordinary failed assertions remain eligible here.
if(full.round!==20||full.iteration!==iteration||!Number.isInteger(full.space)||!full.completed||!full.summary||fatalFull||!fullClassClosed)throw Error(`Refusing to access the browser for formal iter-${iteration}: require its completed TaskSpace 4 manifest, no fatal collector error, and verified class closure. Assertion failures alone do not block this supplement.`);
const staticAudit=JSON.parse(await readFile(join(dir,'static-audit.json'),'utf8'));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const hashes=async()=>Object.fromEntries(await Promise.all(Object.keys(staticAudit.product_sha256).map(async file=>[file,digest(await readFile(join(root,file)))])));
const beforeHashes=await hashes();
const changedBefore=Object.keys(beforeHashes).filter(file=>beforeHashes[file]!==staticAudit.product_sha256[file]);
if(changedBefore.length)throw Error('Product changed after formal source snapshot: '+changedBefore.join(', '));
const report={round:20,iteration,supplement:'normal-final-keyboard-transcript-http-zip',space:full.space,started:new Date().toISOString(),fullManifest:{started:full.started,completed:full.completed,failures:full.failures.length},product_sha256:beforeHashes,checks:[],failures:[],mobileCaptionDiagnostics:[],normalLayouts:[],normalPracticeLayouts:[],keyboardMemes:[],downloads:[],screens:[],instrumentation:{registered:[],cleanup:[]},limitations:['Gradient contrast remains separately reviewed in contrast-audit.md; this supplement retains gradient entries but uses the same final-state defect policy as the formal suite.','This is additional web UI evidence, not an actual Codex account or school-PC rehearsal.']};
await mkdir(dir,{recursive:true});
const save=()=>writeFile(join(dir,'normal-supplement.json'),JSON.stringify(report,null,2)+'\n');
const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok){report.failures.push({name,...detail});console.log('FAIL',name,JSON.stringify(detail).slice(0,1400));}};
const task=await taskSpace(full.space),host=task.page('p1'),student=task.page('p2');
const base='http://127.0.0.1:8787';
const foreground=page=>page.cdp('Page.bringToFront');
const viewport=(page,width,height)=>page.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
const media=(page,theme,motion='no-preference')=>page.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]});
const stable=settlePage;
const shot=async(page,file,detail={})=>{const frame=await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});await writeFile(join(dir,file),Buffer.from(frame.data,'base64'));report.screens.push({file,...detail});return file;};
// Exact current suite openDemo helper; bounds and visible-surface checks preserved.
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

// Observe normal timelines; never seek/finish or change product state to pass.
// A transient CDP frame allows Ego to deliver paints/GSAP callbacks. Only actual
// problem images are retained, so a normal 74-slide pass creates no screenshot pile.
const waitFinal=async page=>{
 await foreground(page);
 const visibleIntros=await page.evaluate(()=>[...document.querySelectorAll('.intro-player')].filter(el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})).map(el=>({data:JSON.parse(el.dataset.intro),position:Number(el.dataset.position)||0})));
 const declaredIntros=visibleIntros.map(({data,position})=>({id:data.fields?.id?.[0]||null,durationSeconds:demoLength(data),observedPosition:position}));
 const declaredMs=Math.max(0,...declaredIntros.map(intro=>intro.durationSeconds*1000));
 // intro-everyday is authored as 18 seconds; normal final must wait naturally.
 // Non-intro scenes keep 16 seconds; intros get their full declaration + 8s,
 // capped at 30s. Record the actual chosen budget, not a generic constant.
 const deadlineMs=Math.min(30000,Math.max(16000,declaredMs+8000));
 const start=Date.now(),deadline=start+deadlineMs;let frames=0,last=null;
 const deadlineEvidence={deadlineMs,deadlineAt:new Date(deadline).toISOString(),declaredIntros,paddingMs:8000,maximumMs:30000};
 while(Date.now()<deadline){
  await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});frames++;
  last=await page.evaluate(()=>({
   actualViewport:{width:innerWidth,height:innerHeight},
   motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'reduce':'no-preference',
   scenes:[...document.querySelectorAll('.motion-scene')].filter(el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})).map(el=>({kind:el.dataset.scene,playing:el.dataset.playing||null,wowState:el.dataset.wowState||null,wowProgress:el.dataset.wowProgress||null})),
   finiteAnimations:document.getAnimations().filter(a=>(a.playState==='running'||a.pending)&&Number.isFinite(a.effect?.getComputedTiming().endTime)).length
  }));
  if(last.scenes.every(scene=>scene.playing!=='playing')&&last.finiteAnimations===0){
   const stability=await stable(page);
   const settled=await page.evaluate(()=>[...document.querySelectorAll('.motion-scene')].filter(el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})).every(el=>el.dataset.playing!=='playing'));
   if(settled&&Date.now()<=deadline)return {...deadlineEvidence,elapsedMs:Date.now()-start,frames,...last,stability};
  }
 }
 throw Error('Normal final-state deadline without timeline mutation: '+JSON.stringify({...deadlineEvidence,elapsedMs:Date.now()-start,last}));
};
const defects=a=>a.failures.length+a.clipped.length+a.imageErrors.length+(a.occluded?.length||0)+a.contrast.filter(x=>!x.gradient).length+(a.typography?.failures.length||0)+(a.firstScreen?.failures.length||0);
const inspect=async(page,record)=>{
 const final=await waitFinal(page),layout=await page.evaluate(layoutAudit),typography=await page.evaluate(typographyAudit),firstScreen=await page.evaluate(firstScreenAudit,record);
 const state=await page.evaluate(()=>({actualViewport:{width:innerWidth,height:innerHeight},motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'reduce':'no-preference',theme:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light',explicitTheme:document.documentElement.dataset.theme||null,slide:document.querySelector('#slide-counter')?.textContent,sceneStates:[...document.querySelectorAll('.motion-scene')].filter(el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})).map(el=>({kind:el.dataset.scene,playing:el.dataset.playing||null,wowState:el.dataset.wowState||null}))}));
 const audit={...record,state,final,...layout,typography,firstScreen};
 check('supplement actual viewport and motion match request',state.actualViewport.width===record.width&&state.actualViewport.height===record.height&&state.motion===record.motion&&state.theme===record.theme,{...record,state});
 check('supplement final layout typography and first-screen contract',defects(audit)===0&&layout.textNodes>0&&typography.tokensMeasured>0,{...record,defects:defects(audit),textNodes:layout.textNodes,tokensMeasured:typography.tokensMeasured});
 if(defects(audit)>0&&report.screens.filter(x=>x.kind==='problem').length<20){const label=[record.theme,record.motion,record.slide,record.phase||'final',record.card||''].join('-').replace(/[^a-zA-Z0-9-]/g,'');await shot(page,`supplement-problem-${label}.jpg`,{kind:'problem',...record});}
 return audit;
};
let roomCode=null,lastControl=0,roomCreated=false;
const connect=async()=>host.evaluate(async code=>{
 window.__round20SupplementSocket?.close();window.__round20SupplementSocket=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('supplement control socket timeout')),10000);window.__round20SupplementSocket.onmessage=e=>{if(e.data==='pong')return;const data=JSON.parse(e.data);if(data.type==='state'){clearTimeout(timer);resolve()}};window.__round20SupplementSocket.onerror=()=>reject(Error('supplement control socket failed'));});
},roomCode);
const control=async message=>{const wait=Math.max(0,230-(Date.now()-lastControl));if(wait)await new Promise(resolve=>setTimeout(resolve,wait));lastControl=Date.now();if(!await host.evaluate(()=>window.__round20SupplementSocket?.readyState===WebSocket.OPEN))await connect();await host.evaluate(message=>window.__round20SupplementSocket.send(JSON.stringify(message)),message);};
const move=async index=>{await control({type:'move',index});await Promise.all([host,student].map(page=>page.waitForFunction(index=>document.querySelector('#slide-counter')?.textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index,{timeout:12000})));};
const runtimeRegistrations=[];
const runtimeMonitor=`(()=>{if(window.__round20SupplementMonitor)return;const errors=[];const onError=e=>errors.push(String(e.message));const onRejection=e=>errors.push(String(e.reason));window.__round20SupplementErrors=errors;window.__round20SupplementMonitor={errors,onError,onRejection};window.addEventListener('error',onError);window.addEventListener('unhandledrejection',onRejection);})();`;
try{
 for(const page of [host,student]){
  const registration=await page.cdp('Page.addScriptToEvaluateOnNewDocument',{source:runtimeMonitor});
  if(!registration?.identifier)throw Error('Runtime monitor registration returned no removable identifier');
  runtimeRegistrations.push({page,identifier:registration.identifier});
  report.instrumentation.registered.push({page:page.label,identifier:registration.identifier});
  await viewport(page,1366,768);await media(page,'light','no-preference');
 }
 await foreground(host);await host.goto(base+'/host');await host.waitForSelector('#password, #create-class',{state:'visible'});
 if(await host.evaluate(()=>!!document.querySelector('#password'))){
  const vars=await readFile(join(root,'.dev.vars'),'utf8'),match=vars.match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m);if(!match)throw Error('HOST_PASSWORD missing; no value logged');let password=match[1];if((password[0]==='"'&&password.at(-1)==='"')||(password[0]==="'"&&password.at(-1)==="'"))password=password.slice(1,-1);await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class',{state:'visible'});
 }
 await host.click('#create-class');await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');roomCode=new URL(await host.url()).pathname.split('/').at(-1);roomCreated=true;await connect();
 check('supplement creates a fresh class after full completion',/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode),{role:'host'});
 await foreground(student);await student.goto(base+'/');await student.fill('#class-code',roomCode);await student.fill('#student-name','가상 보충 검증 교사');await student.click('#join-form button');await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');await host.waitForFunction(()=>Number(document.querySelector('#online-count')?.textContent)>=1);
 check('supplement reuses TaskSpace4 p1 and p2 for the new class',host.label==='p1'&&student.label==='p2',{space:full.space,host:host.label,student:student.label});
 const total=await host.evaluate(()=>Number(document.querySelector('#slide-counter').textContent.split('/')[1]));check('supplement observes 37 slides',total===37,{total});
 if(total!==37)throw Error('Unexpected lecture count; refusing an incomplete normal-state sweep');
 // Preserve the actual small-screen caption failure before any later fixes.
 // No caption size, viewport, image geometry or scroll position is modified to
 // make this diagnostic pass. Retain JPEG80 only for a failed measured state.
 try{
  for(const page of [host,student]){await viewport(page,390,844);await media(page,'light','reduce');}
  if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');
  for(const [slide,id] of [[6,'compare'],[12,'autonomy'],[19,'watch'],[29,'skill']]){
   await move(slide-1);await foreground(host);const final=await waitFinal(host);
   const paint=await host.evaluate(measureMemePaint,id);
   const actual=await host.evaluate(()=>({width:innerWidth,height:innerHeight,motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'reduce':'no-preference',theme:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light',presenting:document.body.classList.contains('presenting'),scrollTop:document.querySelector('.slide-scroll')?.scrollTop,slide:document.querySelector('#slide-counter')?.textContent}));
   const record={slide,id,role:'host',width:390,height:844,theme:'light',motion:'reduce',phase:'initial',actual,final,state:paint};
   report.mobileCaptionDiagnostics.push(record);
   const configured=actual.width===390&&actual.height===844&&actual.motion==='reduce'&&actual.theme==='light'&&!actual.presenting&&Math.abs(actual.scrollTop)<=1;
   const captionOk=!paint.missing&&paint.state==='meme'&&paint.captionVisible&&paint.captionFullyVisible;
   check('mobile caption diagnostic uses the actual initial host viewport',configured,{slide,id,actual});
   check('mobile meme caption is fully visible in its first host screen',captionOk,{slide,id,role:'host',width:390,height:844,theme:'light',motion:'reduce',state:paint});
   if(!configured||!captionOk)record.file=await shot(host,`supplement-mobile-caption-${String(slide).padStart(2,'0')}-${id}-host-390x844-light-reduce.jpg`,{kind:'problem',reason:'mobile-caption-first-screen',slide,id,role:'host',width:390,height:844,theme:'light',motion:'reduce'});
   await save();
  }
 }finally{
  for(const page of [host,student]){await viewport(page,1366,768);await media(page,'light','no-preference');}
  await foreground(student);
 }
 for(const theme of ['light','dark']){
  for(const page of [host,student]){await viewport(page,1366,768);await media(page,theme,'no-preference');}
  for(let index=0;index<37;index++){
   await move(index);await foreground(student);
   const record={slide:index+1,role:'student',width:1366,height:768,theme,motion:'no-preference',phase:'normal-final'};
   report.normalLayouts.push(await inspect(student,record));
   // All practice-card instruction states get the same normal final contract;
   // the existing full suite still owns detailed prep/help/scroll coverage.
   const plan=await student.evaluate(practiceAuditPlan);
   const states=plan.states?.filter(state=>state.view==='지시문')||[];
   for(const state of states){
    const controls=await student.evaluate(state=>{const card=[...document.querySelectorAll('.practice-card')][state.cardIndex];return {track:card?.dataset.track||null,card:card?.dataset.practiceId||null,hasTabs:!!document.querySelector('.practice-tabs'),panelIndex:state.panelIndex}},state);
    if(controls.track)await student.click(`[data-track-choice="${controls.track}"]`);else if(controls.hasTabs)await student.click(`.practice-tabs button >> nth=${state.cardIndex}`);
    await student.click(`[data-practice-id="${controls.card}"] .practice-sections button >> nth=${controls.panelIndex}`);
    report.normalPracticeLayouts.push(await inspect(student,{...record,phase:'normal-practice-instruction',card:controls.card,cardIndex:state.cardIndex,panelIndex:state.panelIndex}));
   }
   await save();
  }
 }
 const normalKeys=new Set(report.normalLayouts.map(x=>`${x.theme}:${x.slide}`));
 check('normal final sweep covers every slide in both themes',report.normalLayouts.length===74&&normalKeys.size===74,{cases:report.normalLayouts.length,unique:normalKeys.size});
 // runKeyboardMemes is the embedded prepared helper above.
 await runKeyboardMemes({host,student,move,viewport,media,foreground,stable,waitFinal,inspect,check,report,save,shot,measureMemePaint});
 const transcriptResult=await runTranscriptChecks({host,student,move,control,viewport,media,foreground,stable,check,report,shot,save,openDemo,scrollAudit,layoutAudit,typographyAudit,configurations:transcriptConfigurations});
 check('transcript supplement covers the complete twenty-configuration matrix',transcriptResult.mode==='full'&&transcriptResult.configurations===20&&transcriptResult.cases===40&&transcriptResult.contentBlocks===300,transcriptResult);
 for(const id of ['A','B','C','E1','E2','M1','M2']){
  const temporary=join(dir,`supplement-download-${id}.zip`);
  try{
   const response=await student.fetch(`/downloads/${id}.zip`,{saveAs:temporary});
   const delivered=await readFile(temporary),local=await readFile(join(root,'public/downloads',`${id}.zip`));
   const zip=JSON.parse(execFileSync('python3',['-c',`import sys,zipfile,json\nwith zipfile.ZipFile(sys.argv[1]) as z:\n bad=z.testzip(); names=z.namelist(); print(json.dumps({'crcOk':bad is None,'badEntry':bad,'files':len(names),'names':names}))`,temporary],{encoding:'utf8'}));
   const record={id,url:`/downloads/${id}.zip`,httpOk:response.ok,status:response.status??null,bytes:delivered.length,localBytes:local.length,sha256:digest(delivered),localSha256:digest(local),exactLocalBytes:delivered.equals(local),crcOk:zip.crcOk,badEntry:zip.badEntry,files:zip.files,names:zip.names};
   report.downloads.push(record);check('real HTTP ZIP bytes exactly match CRC-checked local archive',response.ok&&delivered.length>0&&delivered[0]===80&&delivered[1]===75&&record.exactLocalBytes&&record.crcOk&&record.files>0,record);
  }catch(error){check('real HTTP ZIP bytes exactly match CRC-checked local archive',false,{id,message:String(error.message||error)});}finally{await rm(temporary,{force:true});await save();}
 }
 check('all seven delivered ZIPs have exact-byte and CRC records',report.downloads.length===7&&new Set(report.downloads.map(x=>x.id)).size===7,{ids:report.downloads.map(x=>x.id)});
 for(const [role,page] of [['host',host],['student',student]]){const errors=await page.evaluate(()=>window.__round20SupplementErrors||[]);check('supplement has no browser runtime errors',errors.length===0,{role,errors});}
}catch(error){check('supplement completes its requested scope',false,{message:String(error.stack||error)});}
finally{
 if(roomCreated){
  try{const owner=await host.evaluate(()=>location.pathname.split('/').at(-1));if(owner!==roomCode)throw Error('Refusing to end a class not created by this supplement');for(const page of [host,student]){await viewport(page,1366,768);await media(page,'light','reduce');}await foreground(host);if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');await stable(host);await host.waitForSelector('#end-class',{state:'visible'});await host.click('#end-class');await host.click('#confirm-end');await student.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.',undefined,{timeout:8000});check('supplement ends only its newly created class',true);}catch(error){check('supplement ends only its newly created class',false,{message:String(error.message||error)});}
 }
 try{await host.evaluate(()=>{window.__round20SupplementSocket?.close();delete window.__round20SupplementSocket});}catch{}
 // Remove both future-document CDP registrations and current-document handlers.
 // Cleanup is attempted even after a partial setup or failed UI assertion.
 for(const {page,identifier} of runtimeRegistrations){
  const cleanup={page:page.label,identifier,registrationRemoved:false,currentDocumentRemoved:false};
  try{await page.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier});cleanup.registrationRemoved=true;}
  catch(error){cleanup.registrationError=String(error.message||error);}
  try{cleanup.currentDocument=await page.evaluate(()=>{const monitor=window.__round20SupplementMonitor;if(monitor){window.removeEventListener('error',monitor.onError);window.removeEventListener('unhandledrejection',monitor.onRejection);}delete window.__round20SupplementMonitor;delete window.__round20SupplementErrors;return {hadMonitor:!!monitor,absent:!window.__round20SupplementMonitor&&!window.__round20SupplementErrors};});cleanup.currentDocumentRemoved=cleanup.currentDocument.absent;}
  catch(error){cleanup.currentDocumentError=String(error.message||error);}
  report.instrumentation.cleanup.push(cleanup);
  check('supplement removes its temporary runtime instrumentation',cleanup.registrationRemoved&&cleanup.currentDocumentRemoved,cleanup);
 }
 const afterHashes=await hashes(),changed=Object.keys(beforeHashes).filter(file=>beforeHashes[file]!==afterHashes[file]);report.product_sha256_after=afterHashes;check('supplement leaves the frozen product source unchanged',changed.length===0,{changed});
 report.completed=new Date().toISOString();report.summary={mobileCaptionCases:report.mobileCaptionDiagnostics.length,normalFinalCases:report.normalLayouts.length,normalPracticeCases:report.normalPracticeLayouts.length,keyboardCases:report.keyboardMemes.length,transcriptCases:report.transcripts?.length||0,downloadCases:report.downloads.length,checks:report.checks.length,failures:report.failures.length};await save();console.log(JSON.stringify(report.summary));
}
if(report.failures.length)throw Error(`Supplement has ${report.failures.length} failed checks; inspect normal-supplement.json`);
