import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {settleLayout} from '../../../tests/ego/settle.mjs';
import {layoutAudit} from '../../../tests/ego/audit.mjs';
const root=fileURLToPath(new URL('../../../',import.meta.url)),task=await taskSpace(2),host=task.page('p1'),student=task.page('p3'),records=[];
const stable=async page=>{await page.cdp('Page.bringToFront');return page.evaluate(settleLayout);};
for(const p of [host,student]){await p.reload();await p.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');}
const code=new URL(await host.url()).pathname.split('/').at(-1);
await host.evaluate(async code=>{window.__probe=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);await new Promise(resolve=>{window.__probe.onmessage=e=>{if(e.data!=='pong'&&JSON.parse(e.data).type==='state')resolve();};});},code);
let last=0;const control=async message=>{const delay=Math.max(0,220-(Date.now()-last));if(delay)await new Promise(r=>setTimeout(r,delay));last=Date.now();await host.evaluate(message=>window.__probe.send(JSON.stringify(message)),message);};
const move=async index=>{await control({type:'move',index});await Promise.all([host,student].map(p=>p.waitForFunction(index=>document.querySelector('#slide-counter').textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index)));};
try{
 for(const motion of ['reduce','no-preference']){
  for(const [p,width] of [[host,1366],[student,390]]){await p.cdp('Emulation.setDeviceMetricsOverride',{width,height:width===1366?900:860,deviceScaleFactor:1,mobile:false});await p.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:motion}]});}
  await move(0);
  for(const [index,id] of [[23,'practice1'],[31,'practice3b']]){
   await move(index);
   const duration=await host.evaluate(()=>Number(document.querySelector('.demo-player').dataset.duration));
   await control({type:'demo',id,position:duration,playing:false,speed:1});
   await Promise.all([host,student].map(p=>p.waitForFunction(position=>document.querySelector('.demo-player')?.dataset.position===position.toFixed(3),duration)));
   for(const [page,role,width] of [[host,'host',1366],[student,'student',390]]){
    const stability=await stable(page),audit=await page.evaluate(layoutAudit),geometry=stability.geometry.demos[0];
    const ok=geometry.ready&&geometry.sizeReady&&geometry.cursorPolicyReady&&geometry.cursorAligned&&(motion==='reduce'?!geometry.cursorVisible&&geometry.cursorOutside===null:geometry.cursorVisible&&geometry.cursorOutside<.6)&&audit.failures.length+audit.clipped.length+audit.imageErrors.length+audit.occluded.length+audit.contrast.filter(x=>!x.gradient).length===0;
    records.push({motion,slide:index+1,role,width,ok,stability,audit});console.log({motion,slide:index+1,role,width,ok,geometry});
   }
  }
 }
 await host.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]});await move(23);await stable(host);
 const saved=await host.evaluate(()=>{const el=document.querySelector('.demo-cursor'),saved={value:el.style.getPropertyValue('display'),priority:el.style.getPropertyPriority('display')};el.style.setProperty('display','block','important');return saved;});
 let detail='';try{await stable(host);}catch(error){detail=String(error.message);}
 finally{await host.evaluate(saved=>{const el=document.querySelector('.demo-cursor');if(saved.value)el.style.setProperty('display',saved.value,saved.priority);else el.style.removeProperty('display');},saved);await stable(host);}
 const ok=detail.includes('cursorPolicyReady":false');records.push({kind:'negative reduced cursor visibility',ok,detail});console.log({negativeReducedVisibility:ok});
}catch(error){records.push({fatal:String(error.message)});console.log({fatal:String(error.message)});}
await writeFile(root+'verification/round19/iter-3/result-cursor-probe.json',JSON.stringify({records,passed:records.filter(x=>x.ok).length,failures:records.filter(x=>x.ok===false||x.fatal).length},null,2));
