import {writeFile} from 'node:fs/promises';
import {layoutAudit} from '../../../tests/ego/audit.mjs';
const root='/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class';
const t=await taskSpace(4),host=t.page('p1'),student=t.page('p2');
for(const p of [host,student]){
 await p.cdp('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
 await p.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]});
}
await host.reload();await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
await student.reload();await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
await student.cdp('Page.bringToFront');
await host.evaluate(async()=>{const code=location.pathname.split('/').at(-1);window.__probeSocket?.close();window.__probeSocket=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('socket timeout')),8000);window.__probeSocket.onmessage=()=>{clearTimeout(timer);resolve()};});});
const results=[];let lastMove=0;
try {
for(const i of [1,15,21,33,34,35,36,5,11,13,18,19,25,28,30]){
 const wait=Math.max(0,260-(Date.now()-lastMove));if(wait)await new Promise(r=>setTimeout(r,wait));lastMove=Date.now();
 await host.evaluate(i=>window.__probeSocket.send(JSON.stringify({type:'move',index:i})),i);
 await student.waitForFunction(i=>document.querySelector('#slide-counter')?.textContent.startsWith(String(i+1).padStart(2,'0')+' /'),i,{timeout:10000});
 await student.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('#slide img')].map(img=>img.decode().catch(()=>{})));});
 if([5,11,13,18,19,25,28,30].includes(i))await student.click('[data-meme-action="reveal"]');
 const screenshot=await student.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});
 const a=await student.evaluate(layoutAudit);
 const sizing=await student.evaluate(()=>{const s=document.querySelector('.slide-scroll'),a=document.querySelector('#slide'),r=s.getBoundingClientRect();return {available:[r.width,r.height],slideHeight:a.scrollHeight,scroll:s.scrollHeight-s.clientHeight,kind:a.dataset.slideKind};});
 const row={slide:i+1,...sizing,failures:a.failures,clipped:a.clipped,contrast:a.contrast,imageErrors:a.imageErrors,occluded:a.occluded};results.push(row);await writeFile(root+'/verification/round20/preflight/layout-05.json',JSON.stringify(results,null,2));
 if([1,15,21,33,34,35,36,5,11,13,18,19,25,28,30].includes(i))await writeFile(root+`/verification/round20/preflight/slide-${i+1}.jpg`,Buffer.from(screenshot.data,'base64'));
 console.log(JSON.stringify({slide:i+1,...sizing,defects:a.failures.length+a.clipped.length+a.contrast.length+a.imageErrors.length+(a.occluded?.length||0)}));
}
await writeFile(root+'/verification/round20/preflight/layout-05.json',JSON.stringify(results,null,2));

}catch(error){console.error("PREFLIGHT ERROR",String(error),error?.stack);throw error;}
