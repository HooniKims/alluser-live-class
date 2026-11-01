import {writeFile} from 'node:fs/promises';
import {layoutAudit,cursorAudit,practiceAuditPlan,setPracticeState} from '../../../tests/ego/audit.mjs';
import {settlePage} from '../../../tests/ego/settle.mjs';
import {typographyAudit,runTypographyControls} from '../../../tests/ego/typography.mjs';
import {firstScreenAudit,runFirstScreenControls} from '../../../tests/ego/first-screen.mjs';
import {runPracticeCopies} from '../../../tests/ego/practice-copy.mjs';
import {runMemeStates,runWowCaptures} from '../../../tests/ego/visual-scenes.mjs';
const root='/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class',dir=root+'/verification/round20/preflight-2';
const task=await taskSpace(4),host=task.page('p1'),student=task.page('p2'),report={checks:[],failures:[]};
const save=()=>writeFile(dir+'/critical.json',JSON.stringify(report,null,2));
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

 for(const config of [{width:1366,height:768,role:'host'},{width:1366,height:768,role:'student'},{width:1366,height:768,role:'presentation'},{width:760,height:860,role:'host'},{width:390,height:844,role:'student'}])for(const theme of ['light','dark']){
  for(const p of [host,student]){await viewport(p,config.width,config.height);await media(p,theme);}
  if(await host.evaluate(()=>document.body.classList.contains('presenting'))!==(config.role==='presentation'))await host.click('#presentation');
  const page=config.role==='student'?student:host;await foreground(page);
  const inspect=async record=>{await stable(page);const a=await page.evaluate(layoutAudit),ty=await page.evaluate(typographyAudit);const failures=[...a.failures,...a.clipped,...a.contrast.filter(x=>!x.gradient),...ty.failures];check('critical layout',failures.length===0,{...config,theme,...record,failures});};
  for(const slide of [21,25,29,30,32,33]){
   await move(slide-1);await inspect({slide,state:'initial'});
   if(await page.evaluate(()=>!!document.querySelector('.practice-card'))){const plan=await page.evaluate(practiceAuditPlan);for(const state of plan.states.filter(s=>s.view==='순서·자료'||s.view==='확인')){await page.evaluate(setPracticeState,{practiceState:state});await inspect({slide,state});}await page.evaluate(setPracticeState,{restorePractice:plan.saved});}
  }
  await move(25);await stable(page);await page.click('[data-meme-id="findings"] [data-meme-action="reveal"]');await inspect({slide:26,state:'concept'});await page.click('[data-meme-id="findings"] [data-meme-action="replay"]');await inspect({slide:26,state:'replay'});
  await save();console.log(config,theme,report.checks.length,report.failures.length);
 }
}catch(error){console.error('SMOKE ERROR',error.stack||String(error));report.abort=String(error.stack||error);throw error;}
finally{await save();console.log({checks:report.checks.length,failures:report.failures.length});}
