import {scrollAudit} from './scroll.mjs';
import {configurations as defaultConfigurations} from './matrix.mjs';

// Normal-motion states that are absent from the click-pulse matrix. Existing
// pages and the authenticated classroom are supplied by the suite.
export async function runMidpoints({host,student,move,control,viewport,media,foreground,stable,check,report,layoutAudit,cursorAudit,typographyAudit,openDemo,configurations=defaultConfigurations,probeConfigurations}) {
 report.midpoints ||= [];report.modalLayouts ||= [];
 const defects=a=>a.failures.length+a.clipped.length+a.imageErrors.length+(a.occluded?.length||0)+a.contrast.filter(x=>!x.gradient).length+(a.typography?.failures.length||0);
 const presentation=async enabled=>{
  if(await host.evaluate(()=>document.body.classList.contains('presenting'))!==enabled)await host.click('#presentation');
 };
 const inspect=async(page,context,collection)=>{
  const stability=await stable(page),audit={...await page.evaluate(layoutAudit),typography:await page.evaluate(typographyAudit)},scrolls=await page.evaluate(scrollAudit);
  const record={...context,stability,...audit,scrolls};collection.push(record);
  check('normal midpoint text and geometry',defects(audit)===0&&audit.textNodes>0,{...context,defects:defects(audit),textNodes:audit.textNodes,pseudoTextNodes:audit.pseudoTextNodes});
  check('normal midpoint scroll content reachable',scrolls.every(item=>item.reachable),{...context,scrolls});
  return record;
 };
 for(const config of configurations){
   const {width,height,theme,role}=config;
   if(probeConfigurations&&!probeConfigurations.some(probe=>probe.width===width&&probe.theme===theme&&probe.role===role))continue;
   for(const page of [host,student]){await viewport(page,width,height);await media(page,theme,'no-preference');}
   const page=role==='student'?student:host;
   await foreground(page);await presentation(role==='presentation');
   for(const [index,id] of [[23,'practice1'],[31,'practice3b']]){
    await move(index);await openDemo(page);await stable(page,{entry:true});
    const points=await page.evaluate(async()=>{
     const {demoDurations}=await import('/block-data.js'),data=JSON.parse(document.querySelector('.demo-player').dataset.demo),durations=demoDurations(data);
     const stages=data.fields.id[0]==='practice3b'?['open','folder','skill','type','log','result']:['open','folder','instruction','type','send','log','result'];
     let start=0;return stages.flatMap((stage,i)=>{const point={stage,position:start+durations[i]*.6,duration:durations[i]};start+=durations[i];return ['instruction','log'].includes(stage)?[point]:[];});
    });
    for(const point of points){
     await control({type:'demo',id,position:point.position,playing:false,speed:1});
     await page.waitForFunction(position=>document.querySelector('.demo-player')?.dataset.position===position.toFixed(3),point.position);
     const content=await page.evaluate(()=>{
      const player=document.querySelector('.demo-player'),stage=player.dataset.stage;
      const panel=player.querySelector(stage==='instruction'?'.demo-instruction':'.demo-log');
      return {stage,playing:player.dataset.playing,panelVisible:panel.checkVisibility({checkVisibilityCSS:true}),text:panel.textContent.trim(),visibleLogLines:[...player.querySelectorAll('.demo-log li')].filter(el=>!el.hidden).length};
     });
     const context={slide:index+1,...config,id,speed:1,...point};
     check('midpoint exposes its authored panel',content.stage===point.stage&&content.playing==='false'&&content.panelVisible&&content.text.length>0&&(point.stage!=='log'||content.visibleLogLines>0),{...context,...content});
     await inspect(page,context,report.midpoints);
    }
   }
   await presentation(false);
 }

 // The replay dialog has a distinct container and local controls. Exercise a
 // real pause and next-shot click; pulse timing is covered by the main matrix.
 for(const config of [{role:'host',width:1366,theme:'light'},{role:'student',width:390,theme:'dark'}]){
  const {role,width,theme}=config,page=role==='host'?host:student;
  await foreground(page);await presentation(false);await viewport(page,width);await media(page,theme,'no-preference');
  await move(24);await stable(page,{entry:true});
  if(await page.evaluate(()=>!!document.querySelector('.practice-tabs')))await page.click('.practice-tabs button >> nth=0');
  await page.click('[data-practice-id="A"] .open-demo');
  await page.waitForSelector('.demo-modal .demo-player',{state:'visible'});
  if(await page.evaluate(()=>document.querySelector('.demo-modal .demo-player').dataset.playing==='true'))await page.click('.demo-modal [data-demo-action="play"]');
  await page.waitForFunction(()=>document.querySelector('.demo-modal .demo-player')?.dataset.playing==='false');
  // A slow UI receipt may have let the opening shot advance. Return through
  // visible controls so the next button still has an unambiguous expected shot.
  const shot=await page.evaluate(()=>Number(document.querySelector('.demo-modal .demo-player').dataset.shot));
  for(let remaining=shot;remaining>0;remaining--){
   await page.click('.demo-modal [data-demo-action="previous"]');
   await page.waitForFunction(expected=>Number(document.querySelector('.demo-modal .demo-player').dataset.shot)===expected,remaining-1,{timeout:4000});
  }
  await page.click('.demo-modal [data-demo-action="next"]');
  await page.waitForFunction(()=>document.querySelector('.demo-modal .demo-player')?.dataset.stage==='folder'&&document.querySelector('.demo-modal .demo-player').dataset.playing==='false');
  for(const resized of [false,true]){
   const actualWidth=width+(resized?13:0);if(resized)await viewport(page,actualWidth);
   const context={...config,width:actualWidth,resized,slide:25,id:'practice1',stage:'folder',surface:'replay modal'};
   await stable(page);
   const cursor=await page.evaluate(cursorAudit),geometry=await page.evaluate(()=>{
    const player=document.querySelector('.demo-modal .demo-player'),view=player.querySelector('.demo-viewport'),camera=player.querySelector('.demo-camera'),svg=player.querySelector('.demo-cursor');
    const tip=new DOMPoint(0,0).matrixTransform(svg.getScreenCTM()),bounds=view.getBoundingClientRect();
    return {camera:[camera.clientWidth,camera.clientHeight],viewport:[view.clientWidth,view.clientHeight],tipInside:tip.x>=bounds.left&&tip.x<=bounds.right&&tip.y>=bounds.top&&tip.y<=bounds.bottom,playing:player.dataset.playing};
   });
   check('modal cursor remains aligned after UI step and resize',!cursor.missing&&cursor.outsidePx<.6&&cursor.pulseOffset<.1&&cursor.visible&&geometry.tipInside&&geometry.playing==='false'&&geometry.camera.every((n,i)=>Math.abs(n-geometry.viewport[i])<=1),{...context,cursor,geometry});
   const record=await inspect(page,context,report.modalLayouts);record.cursor=cursor;record.geometry=geometry;
  }
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.demo-modal'));
  check('replay modal closes with Escape',true,config);await viewport(page,width);
 }
 await foreground(host);await presentation(false);
}
