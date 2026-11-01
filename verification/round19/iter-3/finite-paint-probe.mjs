import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {layoutAudit,cursorAudit} from '../../../tests/ego/audit.mjs';
import {settlePage} from '../../../tests/ego/settle.mjs';
import {scrollAudit} from '../../../tests/ego/scroll.mjs';
import {runMeasurementControls} from '../../../tests/ego/measurement-controls.mjs';
import {runInteractions} from '../../../tests/ego/interactions.mjs';
const root=fileURLToPath(new URL('../../../',import.meta.url)),task=await taskSpace(2),host=task.page('p1'),student=task.page('p3');
const report={checks:[],failures:[],midpoints:[],scrolls:[]},check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok)report.failures.push({name,...detail});console.log({name,ok});};
const foreground=p=>p.cdp('Page.bringToFront'),viewport=(p,width)=>p.cdp('Emulation.setDeviceMetricsOverride',{width,height:width===1366?900:860,deviceScaleFactor:1,mobile:false}),media=(p,theme,motion='reduce')=>p.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]}),stable=(p,o={})=>settlePage(p,o);
for(const p of [host,student]){await p.reload();await p.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');}
const code=new URL(await host.url()).pathname.split('/').at(-1);
await host.evaluate(async code=>{window.__probe=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);await new Promise(resolve=>{window.__probe.onmessage=e=>{if(e.data!=='pong'&&JSON.parse(e.data).type==='state')resolve();};});},code);
let last=0;const control=async message=>{const delay=Math.max(0,220-(Date.now()-last));if(delay)await new Promise(r=>setTimeout(r,delay));last=Date.now();await host.evaluate(message=>window.__probe.send(JSON.stringify(message)),message);};
const move=async index=>{await control({type:'move',index});await Promise.all([host,student].map(p=>p.waitForFunction(index=>document.querySelector('#slide-counter').textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index)));};
try{
 const context={host,student,move,control,viewport,media,foreground,stable,check,report,layoutAudit,cursorAudit};
 await runMeasurementControls(context);
 report.toastTransitions=[];
 await media(student,'dark','no-preference');await viewport(student,390);await foreground(student);
 for(let trial=0;trial<3;trial++){
  await move(0);await move(23);await control({type:'demo',id:'practice1',position:8.7,playing:false,speed:2});
  const deadline=Date.now()+5000;let before;
  while(Date.now()<deadline){
   await student.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});
   before=await student.evaluate(()=>{const el=document.querySelector('#toast');return {text:el?.textContent,opacity:el?Number(getComputedStyle(el).opacity):0,animations:document.getAnimations().filter(a=>(a.playState==='running'||a.pending)&&Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a=>({target:a.effect?.target?.id,playState:a.playState}))};});
   if(before.opacity>.02&&before.opacity<.98)break;
  }
  const stability=await stable(student),audit=await student.evaluate(layoutAudit),after=await student.evaluate(()=>({text:document.querySelector('#toast')?.textContent,opacity:Number(getComputedStyle(document.querySelector('#toast')).opacity)}));
  const ok=before.opacity>.02&&before.opacity<.98&&audit.contrast.length===0&&stability.geometry.animationsReady;
  report.toastTransitions.push({trial,ok,before,after,stability,audit});check('toast fade settles before persistent contrast measurement',ok,{trial,before,after,renderedFrames:stability.renderedFrames});
  await student.cdp('Emulation.setDeviceMetricsOverride',{width:403,height:860,deviceScaleFactor:1,mobile:false});await stable(student);const resized=await student.evaluate(layoutAudit);check('same 2x mobile folder resize has no defects',resized.failures.length+resized.clipped.length+resized.imageErrors.length+resized.occluded.length+resized.contrast.length===0,{trial});
  await viewport(student,390);
 }
}catch(error){report.fatal=String(error.message);console.log({fatal:report.fatal});}
await writeFile(root+'verification/round19/iter-3/finite-paint-probe.json',JSON.stringify(report,null,2));console.log({checks:report.checks.length,failures:report.failures.length});
