import {scrollAudit} from './scroll.mjs';

// The supplied classroom contains only the suite's fictitious participant.
// Exercise real submitted help and active timer states, not just their controls.
export async function runActiveStates({host,student,move,viewport,media,foreground,stable,check,report,layoutAudit,typographyAudit,control}) {
 report.activeLayouts ||= [];
 const defects=a=>a.failures.length+a.clipped.length+a.imageErrors.length+(a.occluded?.length||0)+a.contrast.filter(x=>!x.gradient).length+a.typography.failures.length;
 const wait=async(page,name,fn,arg,timeout=5000)=>{
  try{await page.waitForFunction(fn,arg,{timeout});check(name,true);return true;}
  catch(error){check(name,false,{message:String(error.message||error)});return false;}
 };
 const desk=async open=>{
  const actual=await host.evaluate(()=>document.body.classList.contains('desk-open'));
  if(actual!==open)await host.click('#desk-toggle');
 };
 const inspect=async(page,context)=>{
  let stability;
  try{stability=await stable(page);}
  catch(error){
   // The oracle's own bounded geometry deadline is a measured failure. An
   // unrelated browser error is still propagated rather than silently retried.
   if(!String(error.message||error).includes('UI settling deadline'))throw error;
   stability={error:String(error.message||error)};check('active state layout settles',false,{...context,...stability});
  }
  const state=await page.evaluate(({kind,role})=>{
   if(kind==='help')return role==='host'?{
    visible:document.querySelector('#help-alert').checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),open:document.querySelector('#help-alert').open,
    count:Number(document.querySelector('#help-count').textContent),hasRequests:document.querySelector('#help-stat').classList.contains('has-requests'),statVisible:document.querySelector('#help-stat').checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),
    reason:document.querySelector('#help-requests').textContent.includes('실행')
   }:{visible:document.querySelector('#help-sent').checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),pressed:document.querySelector('#check-help').getAttribute('aria-pressed')};
   const timer=document.querySelector('#timer-display');return {visible:timer.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),urgent:timer.classList.contains('urgent'),finished:timer.classList.contains('finished'),text:document.querySelector('#timer-text').textContent};
  },context);
  const active=context.kind==='help'?(context.role==='host'?state.visible&&state.open&&state.count===1&&state.hasRequests&&state.statVisible&&state.reason:state.visible&&state.pressed==='true'):state.visible&&state.urgent&&!state.finished&&/^(01:00|00:[0-5]\d)$/.test(state.text);
  check('submitted state is active during layout audit',active,{...context,...state});
  const styleSamples=await page.evaluate(()=>{
   const samples=[];
   for(const selector of ['.help-alert','.help-alert summary','#help-stat','.timer-display','.timer-display small','.timer-display b'])for(const el of document.querySelectorAll(selector)){
    if(!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
    const style=getComputedStyle(el);samples.push({selector,text:el.textContent.trim().slice(0,180),color:style.color,backgroundColor:style.backgroundColor,fontSize:style.fontSize});
   }
   return samples;
  });
  const audit={...await page.evaluate(layoutAudit),typography:await page.evaluate(typographyAudit)},scrolls=await page.evaluate(scrollAudit);
  report.activeLayouts.push({...context,state,stability,styleSamples,...audit,scrolls});
  // Actual text/contrast failures are data, so all 16 states are still collected.
  check('active help or timer layout',defects(audit)===0&&audit.textNodes>0,{...context,defects:defects(audit),textNodes:audit.textNodes});
  check('active help or timer scroll content reachable',scrolls.every(item=>item.reachable),{...context,scrolls});
 };
 const matrix=async kind=>{
  for(const width of [1366,390])for(const theme of ['light','dark']){
   for(const page of [host,student]){await viewport(page,width);await media(page,theme,'reduce');}
   for(const role of ['host','student']){
    const page=role==='host'?host:student;await foreground(page);
    if(role==='host'&&width===390)await desk(true);
    await inspect(page,{kind,role,width,theme,slide:1});
    if(role==='host'&&width===390)await desk(false);
   }
  }
 };

 await foreground(host);
 if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');
 for(const page of [host,student]){await viewport(page,1366);await media(page,'light','reduce');}
 await move(0);await stable(student);
 await foreground(student);
 if(await student.evaluate(()=>!document.querySelector('#help-sent').hidden)){
  await student.click('#withdraw-help');await wait(student,'existing test help request clears',()=>document.querySelector('#help-sent').hidden);
 }
 if(await student.evaluate(()=>document.querySelector('#help-reasons').hidden))await student.click('#check-help');
 await student.waitForSelector('#help-reasons',{state:'visible'});
 await student.click('#help-reasons [data-reason="실행"]');
 await Promise.all([
  wait(student,'participant sees submitted help request',()=>!document.querySelector('#help-sent').hidden&&document.querySelector('#check-help').getAttribute('aria-pressed')==='true'),
  wait(host,'host receives one help request and highlighted count',()=>!document.querySelector('#help-alert').hidden&&Number(document.querySelector('#help-count').textContent)===1&&document.querySelector('#help-stat').classList.contains('has-requests'))
 ]);
 await foreground(host);
 if(!await host.evaluate(()=>document.querySelector('#help-alert').open))await host.click('#help-alert > summary');
 const request=await host.evaluate(()=>({open:document.querySelector('#help-alert').open,count:document.querySelectorAll('#help-requests [data-resolve-help]').length,text:document.querySelector('#help-requests').textContent}));
 check('expanded help request shows reason and slide',request.open&&request.count===1&&request.text.includes('실행')&&request.text.includes('1장'),request);
 await matrix('help');
 await foreground(host);await viewport(host,1366);await stable(host);
 if(!await host.evaluate(()=>document.querySelector('#help-alert').open))await host.click('#help-alert > summary');
 await host.click('#help-requests [data-resolve-help]');
 await Promise.all([
  wait(host,'host resolution clears help alert and count',()=>document.querySelector('#help-alert').hidden&&Number(document.querySelector('#help-count').textContent)===0&&!document.querySelector('#help-stat').classList.contains('has-requests')),
  wait(student,'host resolution reaches participant',()=>document.querySelector('#help-sent').hidden&&document.querySelector('#check-help').getAttribute('aria-pressed')==='false')
 ]);

 await foreground(host);await media(host,'light','reduce');await host.fill('#timer-minutes','1');await host.click('#timer-form button');
 await Promise.all([host,student].map(page=>wait(page,'one-minute UI timer becomes urgent on '+page.label,()=>document.querySelector('#timer-display').classList.contains('urgent')&&!document.querySelector('#timer-display').hidden&&/^(01:00|00:[0-5]\d)$/.test(document.querySelector('#timer-text').textContent))));
 const before=await host.evaluate(()=>document.querySelector('#timer-text').textContent);
 await wait(host,'timer decrements a real numeric second',previous=>{const value=document.querySelector('#timer-text').textContent;return /^00:[0-5]\d$/.test(value)&&value!==previous;},before,3000);
 const clocks=await Promise.all([host,student].map(page=>page.evaluate(()=>document.querySelector('#timer-text').textContent)));
 const seconds=value=>/^\d{2}:\d{2}$/.test(value)?Number(value.slice(0,2))*60+Number(value.slice(3)):NaN;
 check('host and participant countdowns stay synchronized',clocks.every(value=>Number.isFinite(seconds(value)))&&Math.abs(seconds(clocks[0])-seconds(clocks[1]))<=1,{before,host:clocks[0],student:clocks[1]});
 await matrix('timer');
 await foreground(host);await viewport(host,1366);await stable(host);await host.click('#timer-stop');
 await Promise.all([
  wait(host,'host UI stops the countdown',()=>document.querySelector('#timer-text').textContent==='대기'&&!document.querySelector('#timer-display').classList.contains('urgent')&&document.querySelector('#timer-stop').disabled),
  wait(student,'stopped countdown disappears for participant',()=>document.querySelector('#timer-display').hidden&&!document.querySelector('#timer-display').classList.contains('urgent'))
 ]);
 // Matrix closes the mobile toolbox after each host record; help resolution
 // closes the alert. Explicitly confirm that no active test UI remains.
 const clean=await Promise.all([
  host.evaluate(()=>!document.body.classList.contains('desk-open')&&document.querySelector('#help-alert').hidden&&Number(document.querySelector('#help-count').textContent)===0&&document.querySelector('#timer-text').textContent==='대기'),
  student.evaluate(()=>document.querySelector('#help-reasons').hidden&&document.querySelector('#help-sent').hidden&&document.querySelector('#timer-display').hidden)
 ]);
 check('active-state test restores closed panels and stopped timer',clean.every(Boolean),{host:clean[0],student:clean[1]});
}
