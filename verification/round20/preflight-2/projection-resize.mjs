import {writeFile} from 'node:fs/promises';
import {layoutAudit,cursorAudit} from '../../../tests/ego/audit.mjs';
import {settlePage} from '../../../tests/ego/settle.mjs';
import {typographyAudit,runTypographyControls} from '../../../tests/ego/typography.mjs';
import {firstScreenAudit,runFirstScreenControls} from '../../../tests/ego/first-screen.mjs';
import {runPracticeCopies} from '../../../tests/ego/practice-copy.mjs';
import {runMemeStates,runWowCaptures} from '../../../tests/ego/visual-scenes.mjs';
import {runCovers} from '../../../tests/ego/covers.mjs';
import {runSharedDemoView} from '../../../tests/ego/shared-view.mjs';
const root='/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class',dir=root+'/verification/round20/preflight-2';
const task=await taskSpace(4),host=task.page('p1'),student=task.page('p2'),report={checks:[],failures:[]};
const save=()=>writeFile(dir+'/projection-resize.json',JSON.stringify(report,null,2));
const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok){report.failures.push({name,...detail});console.log('FAIL',name,JSON.stringify(detail).slice(0,1500));}};
const viewport=async(p,width,height)=>p.cdp('Emulation.setDeviceMetricsOverride',{width,height:height||({1366:768,760:860,390:844,1920:1080}[width]),deviceScaleFactor:1,mobile:false});
const media=async(p,theme,motion='reduce')=>p.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]});
const foreground=async p=>p.cdp('Page.bringToFront'),stable=settlePage;
const shot=async(p,file)=>{const data=await p.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});await writeFile(dir+'/'+file,Buffer.from(data.data,'base64'));return file;};
for(const p of [host,student]){await viewport(p,1366,768);await media(p,'light');await p.reload();await p.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');}
const connect=async()=>host.evaluate(async()=>{const code=location.pathname.split('/').at(-1);window.__probeSocket?.close();window.__probeSocket=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('socket timeout')),8000);window.__probeSocket.onmessage=()=>{clearTimeout(timer);resolve()};});});
await connect();let lastMove=0;
const control=async message=>{const wait=Math.max(0,260-(Date.now()-lastMove));if(wait)await new Promise(r=>setTimeout(r,wait));lastMove=Date.now();if(!await host.evaluate(()=>window.__probeSocket?.readyState===WebSocket.OPEN))await connect();await host.evaluate(message=>window.__probeSocket.send(JSON.stringify(message)),message);};
const move=async i=>{await control({type:'move',index:i});await Promise.all([host,student].map(p=>p.waitForFunction(i=>document.querySelector('#slide-counter')?.textContent.startsWith(String(i+1).padStart(2,'0')+' /'),i,{timeout:10000})));};
const context={host,student,move,control,viewport,media,foreground,stable,check,report,layoutAudit,cursorAudit,typographyAudit,firstScreenAudit,shot,dir,save,configurations:[{width:1366,height:768,theme:'light',role:'student'}]};
try{

 report.projection=[];
 for(const size of [{width:1920,height:1080},{width:1600,height:900}])for(const theme of ['light','dark']){
  await viewport(host,size.width,size.height);await media(host,theme);
  if(!await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');
  for(const slide of [9]){
   await move(slide-1);await foreground(host);await stable(host);
   const inspect=async state=>{await stable(host);const before=await host.evaluate(()=>{const d=document.querySelector('.anatomy-device');return {key:d.dataset.layout,width:d.clientWidth,slide:document.querySelector('#slide').scrollWidth,window:innerWidth};});await host.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});await stable(host);const after=await host.evaluate(()=>{const d=document.querySelector('.anatomy-device');return {key:d.dataset.layout,width:d.clientWidth,slide:document.querySelector('#slide').scrollWidth,window:innerWidth};});report.resizeEvidence??=[];report.resizeEvidence.push({state,before,after});const a=await host.evaluate(layoutAudit),ty=await host.evaluate(typographyAudit),scroll=await host.evaluate(()=>{const p=document.querySelector('.slide-scroll');return {scrollHeight:p.scrollHeight,clientHeight:p.clientHeight};});const failures=[...a.failures,...a.clipped,...a.contrast.filter(x=>!x.gradient),...ty.failures];if(scroll.scrollHeight>scroll.clientHeight+1)failures.push({kind:'projection-needs-scroll',...scroll});const r={...size,theme,slide,state,failures,scroll};report.projection.push(r);check('projection fills and fits',failures.length===0,r);};
   await inspect('final');if(size.width===1920&&theme==='light')await shot(host,'projection-'+slide+'.jpg');
   if(slide===9){await host.click('.anatomy-toggle');await inspect('expanded');}
  }
  await save();
 }


}catch(error){console.error('SMOKE ERROR',error.stack||String(error));report.abort=String(error.stack||error);throw error;}
finally{await save();console.log({checks:report.checks.length,failures:report.failures.length});}
