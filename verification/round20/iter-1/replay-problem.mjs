import {writeFile} from 'node:fs/promises';
import {layoutAudit,cursorAudit} from '../../../tests/ego/audit.mjs';
import {settlePage} from '../../../tests/ego/settle.mjs';
import {typographyAudit,runTypographyControls} from '../../../tests/ego/typography.mjs';
import {firstScreenAudit,runFirstScreenControls} from '../../../tests/ego/first-screen.mjs';
import {runPracticeCopies} from '../../../tests/ego/practice-copy.mjs';
import {runMemeStates,runWowCaptures} from '../../../tests/ego/visual-scenes.mjs';
const root='/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class',dir=root+'/verification/round20/iter-1';
const task=await taskSpace(4),host=task.page('p1'),student=task.page('p2'),report={checks:[],failures:[]};
const save=()=>writeFile(dir+'/replay-problem.json',JSON.stringify(report,null,2));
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
 await move(25);if(!await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');await foreground(host);await stable(host);
 await host.click('[data-meme-id="findings"] [data-meme-action="reveal"]');await stable(host);
 report.replayOcclusion=await host.evaluate(()=>{const b=document.querySelector('[data-meme-id="findings"] [data-meme-action="replay"]'),r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {presenting:document.body.classList.contains('presenting'),slide:document.querySelector('#slide-counter')?.textContent,state:document.querySelector('[data-meme-id="findings"]').dataset.memeState,button:{left:r.left,top:r.top,right:r.right,bottom:r.bottom},hit:hit?.outerHTML.slice(0,1500),clickable:hit===b||b.contains(hit)};});
 check('replay button receives input',report.replayOcclusion.clickable,report.replayOcclusion);
 await shot(host,'problem-meme-26-replay-presentation.jpg');
}catch(error){console.error('SMOKE ERROR',error.stack||String(error));report.abort=String(error.stack||error);throw error;}
finally{await save();console.log({checks:report.checks.length,failures:report.failures.length});}
