import {scrollAudit} from './scroll.mjs';
import {configurations as defaultConfigurations} from './matrix.mjs';
import {waitForSharedDemoSurface} from './shared-view.mjs';

// UI-only interaction coverage. The caller owns the existing Ego pages and
// class lifecycle; this module never opens a browser, socket, or TaskSpace.
export async function runInteractions({host,student,move,control,viewport,media,foreground,stable,check,report,layoutAudit,cursorAudit,typographyAudit,openDemo,configurations=defaultConfigurations,probeConfigurations}) {
 report.interactions ||= [];
 const defects=a=>a.failures.length+a.clipped.length+a.imageErrors.length+(a.occluded?.length||0)+a.contrast.filter(x=>!x.gradient).length+(a.typography?.failures.length||0);
 const inspect=async(page,context,state)=>{
  const stability=await stable(page),audit={...await page.evaluate(layoutAudit),typography:await page.evaluate(typographyAudit)};
  const record={...context,state,stability,...audit};report.interactions.push(record);
  check('interactive state layout',defects(audit)===0,{...context,state,defects:defects(audit)});
 };
 const presentation=async enabled=>{
  if(await host.evaluate(()=>document.body.classList.contains('presenting'))!==enabled)await host.click('#presentation');
 };
 // All cards are opened, so this exercises the authored hidden copy as well
 // as the representative control transitions at every existing configuration.
 for(const config of configurations){
   const {width,height,theme,role}=config;
   if(probeConfigurations&&!probeConfigurations.some(probe=>probe.width===width&&probe.theme===theme&&probe.role===role))continue;
   for(const page of [host,student]){await viewport(page,width,height);await media(page,theme,'reduce');}
   const page=role==='student'?student:host,context={...config};
   await foreground(page);await presentation(role==='presentation');
   await move(7);await stable(page);
   await page.click('.lesson-glossary summary');
   check('glossary opens all eleven exact metaphors',await page.evaluate(()=>document.querySelector('.lesson-glossary').open&&document.querySelectorAll('.lesson-glossary dt').length===11),context);
   await inspect(page,{...context,slide:8},'glossary expanded');
   await page.click('.lesson-glossary summary');
   check('glossary folds without losing the practice',await page.evaluate(()=>!document.querySelector('.lesson-glossary').open&&!!document.querySelector('.practice-card')),context);
   await move(17);await stable(page);
   for(let i=0;i<4;i++)if(!await page.evaluate(i=>document.querySelector(`[data-achievement="${i}"]`).checked,i))await page.click(`[data-achievement="${i}"]`);
   check('completion badge requires all four checked artifacts',await page.evaluate(()=>document.querySelector('.completion-board').dataset.complete==='true'),context);
   await inspect(page,{...context,slide:18},'earned completion');
   await page.click('[data-achievement="3"]');
   check('completion badge withdraws when reuse is unchecked',await page.evaluate(()=>document.querySelector('.completion-board').dataset.complete==='false'),context);
   await inspect(page,{...context,slide:18},'incomplete reuse');
   await presentation(false);
 }

 // A normal-motion timeline must visibly reset and finish. Dataset changes
 // alone would pass a broken replay handler, so check the rendered opacity.
 await foreground(host);await presentation(false);
 for(const page of [host,student]){await viewport(page,1366);await media(page,'light','no-preference');}
 const renderFrame=page=>page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});
 const sceneFinal=async()=>{const deadline=Date.now()+12000;while(true){await foreground(host);await renderFrame(host);if(await host.evaluate(()=>document.querySelector('.scene-secretary')?.dataset.playing==='final'))return;if(Date.now()>=deadline)throw Error('GSAP did not finish after actual rendered frames');}};
 await move(3);await foreground(host);await sceneFinal();
 await host.click('.scene-secretary .replay-scene');
 const replayStart=await host.evaluate(()=>({playing:document.querySelector('.scene-secretary').dataset.playing,opacities:[...document.querySelectorAll('.secretary-cards article')].map(p=>Number(getComputedStyle(p).opacity))}));
 check('GSAP replay resets rendered scene',replayStart.playing==='playing'&&replayStart.opacities.length>0&&replayStart.opacities.some(n=>n<.8),replayStart);
 await sceneFinal();
 const replayEnd=await host.evaluate(()=>({playing:document.querySelector('.scene-secretary').dataset.playing,opacities:[...document.querySelectorAll('.secretary-cards article')].map(p=>Number(getComputedStyle(p).opacity))}));
 check('GSAP replay reaches visible final scene',replayEnd.playing==='final'&&replayEnd.opacities.length>0&&replayEnd.opacities.every(n=>n>=.99),replayEnd);
 report.interactions.push({kind:'GSAP replay',start:replayStart,end:replayEnd});
 await inspect(host,{width:1366,theme:'light',role:'host',slide:4},'normal replay final');

 // Actual play and speed buttons, with elapsed wall time as the rate oracle.
 // The participant may render less often in the background; test its actual
 // progress in front, then require exact shared position when both are paused.
 await move(2);await openDemo(host);await waitForSharedDemoSurface({foreground,check},student,'demo',{index:2,phase:'existing live playback follows host open'});await foreground(host);await stable(host,{entry:true});
 await control({type:'demo',id:'practice3b',position:1,playing:false,speed:1});
 await Promise.all([host,student].map(page=>page.waitForFunction(()=>document.querySelector('.demo-player')?.dataset.position==='1.000'&&document.querySelector('.demo-player').dataset.playing==='false')));
 await host.click('[data-demo-action="play"]');
 await host.waitForFunction(()=>document.querySelector('.demo-player')?.dataset.playing==='true');
 const observeRate=async page=>{
  await foreground(page);await renderFrame(page);
  const sample=()=>page.evaluate(()=>{const player=document.querySelector('.demo-player');return {position:Number(player.dataset.position),playing:player.dataset.playing,speed:player.querySelector('[data-demo-action="speed"]').textContent,visibility:document.visibilityState,focused:document.hasFocus(),at:performance.now()};});
  const start=await sample();
  // Timing measurement needs two real rendered frames. A background Chromium
  // may defer rAF while a single async evaluate is pending; render each frame
  // without changing animation position or advancing its clock synthetically.
  await new Promise(resolve=>setTimeout(resolve,800));await foreground(page);await renderFrame(page);
  const end=await sample(),seconds=(end.at-start.at)/1000;
  return {start,end,seconds,rate:(end.position-start.position)/seconds,renderOpportunity:'CDP JPEG frame'};
 };
 const normal=await observeRate(host);
 check('normal playback advances at 1x',normal.start.playing==='true'&&normal.end.playing==='true'&&normal.seconds>=.75&&normal.rate>=.75&&normal.rate<=1.25,{...normal});
 await host.click('[data-demo-action="speed"]');
 await host.waitForFunction(()=>document.querySelector('[data-demo-action="speed"]')?.textContent==='2×');
 const fast=await observeRate(host);
 check('speed control advances at 2x',fast.start.playing==='true'&&fast.end.playing==='true'&&fast.seconds>=.75&&fast.rate>=1.5&&fast.rate<=2.5,{...fast});
 await foreground(student);
 await student.waitForFunction(()=>document.querySelector('.demo-player')?.dataset.playing==='true'&&Number(document.querySelector('.demo-player').dataset.position)>2&&document.querySelector('[data-demo-action="speed"]').textContent==='2×',undefined,{timeout:8000});
 const following=await observeRate(student);
 check('participant receives live playback and speed',following.start.position>2&&following.start.playing==='true'&&following.end.position>following.start.position&&following.end.speed==='2×'&&following.rate>=1.5&&following.rate<=2.5,{...following});
 await foreground(host);await host.click('[data-demo-action="play"]');
 await Promise.all([host,student].map(page=>page.waitForFunction(()=>document.querySelector('.demo-player')?.dataset.playing==='false')));
 const paused=await Promise.all([host,student].map(observeRate));
 check('pause synchronizes exact participant position',Math.abs(paused[0].end.position-paused[1].end.position)<=.05&&paused.every(p=>p.start.playing==='false'&&p.end.playing==='false'&&p.start.position===p.end.position),{host:paused[0],student:paused[1]});
 report.interactions.push({kind:'live playback',slide:3,width:1366,theme:'light',normal,fast,following,paused});
 await runShellInteractions({host,student,move,viewport,media,foreground,stable,check,report,layoutAudit,typographyAudit});
}

// Exported separately so a collector probe can exercise just these four newly
// added shell states without repeating concepts or real-time playback.
export async function runShellInteractions({host,student,move,viewport,media,foreground,stable,check,report,layoutAudit,typographyAudit}) {
 report.shellLayouts ||= [];
 const defects=a=>a.failures.length+a.clipped.length+a.imageErrors.length+(a.occluded?.length||0)+a.contrast.filter(x=>!x.gradient).length+(a.typography?.failures.length||0);
 await foreground(host);
 if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');
 for(const page of [host,student]){await viewport(page,390);await media(page,'light','reduce');}
 await move(0);
 for(const theme of ['light','dark'])for(const role of ['host','student']){
  const page=role==='host'?host:student,context={slide:1,width:390,theme,role,surface:role==='host'?'mobile classroom toolbox':'participant help reasons'};
  await foreground(page);await media(page,theme,'reduce');await stable(page);
  if(role==='host'){
   if(await page.evaluate(()=>document.querySelector('#desk-toggle').getAttribute('aria-expanded')!=='true'))await page.click('#desk-toggle');
   await page.waitForFunction(()=>document.querySelector('#desk-toggle').getAttribute('aria-expanded')==='true'&&document.querySelector('.host-sidebar').checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
  }else{
   // A previously sent request has a separate cancel action; clear it before
   // testing the unsent reason chooser, without submitting a new request.
   if(await page.evaluate(()=>!document.querySelector('#help-sent').hidden)){
    await page.click('#withdraw-help');
    await page.waitForFunction(()=>document.querySelector('#help-sent').hidden);
   }
   if(await page.evaluate(()=>document.querySelector('#help-reasons').hidden))await page.click('#check-help');
   await page.waitForFunction(()=>document.querySelector('#check-help').getAttribute('aria-expanded')==='true'&&document.querySelector('#help-reasons').checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
  }
  const stability=await stable(page),visible=await page.evaluate(role=>{
   const panel=document.querySelector(role==='host'?'.host-sidebar':'#help-reasons'),r=panel.getBoundingClientRect();
   return {visible:panel.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),width:r.width,height:r.height,inViewport:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight};
  },role);
  check('mobile shell expansion is visible',visible.visible&&visible.width>0&&visible.height>0&&visible.inViewport,{...context,...visible});
  const audit={...await page.evaluate(layoutAudit),typography:await page.evaluate(typographyAudit)},scrolls=await page.evaluate(scrollAudit);
  report.shellLayouts.push({...context,stability,visible,...audit,scrolls});
  check('expanded mobile shell text and geometry',defects(audit)===0&&audit.textNodes>0,{...context,defects:defects(audit),textNodes:audit.textNodes});
  check('expanded mobile shell scroll content reachable',scrolls.every(item=>item.reachable),{...context,scrolls});
  await page.click(role==='host'?'#desk-toggle':'#cancel-help');
  await stable(page);
  const closed=await page.evaluate(role=>role==='host'?document.querySelector('#desk-toggle').getAttribute('aria-expanded')==='false'&&!document.querySelector('.host-sidebar').checkVisibility({checkVisibilityCSS:true}):document.querySelector('#check-help').getAttribute('aria-expanded')==='false'&&document.querySelector('#help-reasons').hidden,role);
  check('mobile shell expansion closes',closed,context);
 }
 await foreground(host);
}
