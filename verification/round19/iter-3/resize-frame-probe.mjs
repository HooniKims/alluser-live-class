import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {settlePage} from '../../../tests/ego/settle.mjs';
import {layoutAudit,cursorAudit} from '../../../tests/ego/audit.mjs';
const root=fileURLToPath(new URL('../../../',import.meta.url)),task=await taskSpace(2),host=task.page('p1'),student=task.page('p3'),records=[];
for(const p of [host,student]){await p.reload();await p.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');}
const code=new URL(await host.url()).pathname.split('/').at(-1);
await host.evaluate(async code=>{window.__probe=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);await new Promise(resolve=>{window.__probe.onmessage=e=>{if(e.data!=='pong'&&JSON.parse(e.data).type==='state')resolve();};});},code);
let last=0;const control=async message=>{const delay=Math.max(0,220-(Date.now()-last));if(delay)await new Promise(r=>setTimeout(r,delay));last=Date.now();await host.evaluate(message=>window.__probe.send(JSON.stringify(message)),message);};
const move=async index=>{await control({type:'move',index});await Promise.all([host,student].map(p=>p.waitForFunction(index=>document.querySelector('#slide-counter').textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index)));};
const viewport=(page,width,height)=>page.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
const defectCount=a=>a.failures.length+a.clipped.length+a.imageErrors.length+a.occluded.length+a.contrast.filter(x=>!x.gradient).length;
try{
 for(const [page,role,width,theme] of [[host,'host',1366,'light'],[student,'student',390,'dark']]){
  for(const p of [host,student])await p.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
  await page.cdp('Page.bringToFront');await viewport(page,width,900);await move(0);
  for(const [index,id] of [[23,'practice1'],[31,'practice3b']]){
   await move(index);await settlePage(page,{entry:true});
   const points=await page.evaluate(async()=>{const {demoDurations}=await import('/block-data.js'),data=JSON.parse(document.querySelector('.demo-player').dataset.demo),durations=demoDurations(data),mode3=data.fields.id[0]==='practice3b',stages=mode3?['open','folder','skill','type','log','result']:['open','folder','instruction','type','send','log','result'];let start=0;return stages.flatMap((stage,i)=>{const values=['folder','skill'].includes(stage)?[2.7,5.5]:stage==='send'?[2.7]:mode3&&stage==='type'?[7.3]:[];const points=values.filter(t=>t<durations[i]).map(t=>({stage,position:start+t}));start+=durations[i];return points;});});
   for(const speed of [1,2])for(const point of points){
    await viewport(page,width,900);await control({type:'demo',id,position:point.position,playing:false,speed});await page.waitForFunction(position=>document.querySelector('.demo-player')?.dataset.position===position.toFixed(3),point.position);
    for(const shifted of [false,true]){
     const actualWidth=width+(shifted?13:0),height=shifted?860:900;
     if(shifted)await viewport(page,actualWidth,height);
     const before=await page.evaluate(cursorAudit),stability=await settlePage(page),after=await page.evaluate(cursorAudit),audit=await page.evaluate(layoutAudit);
     const ok=after.outsidePx<.6&&after.pulseOffset<.1&&after.visible&&after.pulse>0&&stability.geometry.demoReady&&defectCount(audit)===0;
     records.push({role,width:actualWidth,height,theme,id,speed,...point,ok,before,after,stability,audit});
     console.log({role,width:actualWidth,height,id,speed,stage:point.stage,position:point.position,before:before.outsidePx,after:after.outsidePx,ok,defects:defectCount(audit)});
    }
   }
  }
 }
}catch(error){records.push({fatal:String(error.message)});console.log({fatal:String(error.message)});}
const report={records,passed:records.filter(x=>x.ok).length,failures:records.filter(x=>x.ok===false||x.fatal).length,staleBeforeRender:records.filter(x=>x.before?.outsidePx>=.6).length};
await writeFile(root+'verification/round19/iter-3/resize-frame-probe.json',JSON.stringify(report,null,2));console.log({passed:report.passed,failures:report.failures,staleBeforeRender:report.staleBeforeRender});
