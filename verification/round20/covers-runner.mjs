import {readFile,writeFile} from 'node:fs/promises';
import {layoutAudit,cursorAudit} from '../../tests/ego/audit.mjs';
import {settlePage} from '../../tests/ego/settle.mjs';
import {typographyAudit} from '../../tests/ego/typography.mjs';
import {firstScreenAudit} from '../../tests/ego/first-screen.mjs';
import {runCovers} from '../../tests/ego/covers.mjs';

export async function run({root,dir,space=4}){
 const task=await taskSpace(space),host=task.page('p1'),student=task.page('p2');
 const report={started:new Date().toISOString(),checks:[],failures:[]};
 const save=()=>writeFile(dir+'/cover-manifest.json',JSON.stringify(report,null,2));
 const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok)report.failures.push({name,...detail});};
 const viewport=(p,width,height)=>p.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 const media=(p,theme,motion='reduce')=>p.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]});
 const foreground=p=>p.cdp('Page.bringToFront');
 try{
  for(const p of [host,student]){await viewport(p,1366,768);await media(p,'light');}
  await host.goto('http://127.0.0.1:8787/host');await host.waitForSelector('#password, #create-class',{state:'visible'});
  if(await host.evaluate(()=>!!document.querySelector('#password'))){
   const vars=await readFile(root+'/.dev.vars','utf8');let password=vars.match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m)[1];
   if((password.startsWith('"')&&password.endsWith('"'))||(password.startsWith("'")&&password.endsWith("'")))password=password.slice(1,-1);
   await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class',{state:'visible'});
  }
  await host.click('#create-class');await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
  const code=new URL(await host.url()).pathname.split('/').at(-1);
  await student.goto('http://127.0.0.1:8787');await student.fill('#class-code',code);await student.fill('#student-name','가상 검증 교사');await student.click('#join-form button');await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
  const connect=()=>host.evaluate(async()=>{window.__coverControl?.close();const code=location.pathname.split('/').at(-1);window.__coverControl=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('cover socket timeout')),8000);window.__coverControl.onmessage=()=>{clearTimeout(timer);resolve();};});});
  await connect();let lastMove=0;
  const control=async message=>{const delay=Math.max(0,240-(Date.now()-lastMove));if(delay)await new Promise(r=>setTimeout(r,delay));lastMove=Date.now();if(!await host.evaluate(()=>window.__coverControl?.readyState===WebSocket.OPEN))await connect();await host.evaluate(message=>window.__coverControl.send(JSON.stringify(message)),message);};
  const move=async index=>{await control({type:'move',index});await Promise.all([host,student].map(p=>p.waitForFunction(index=>document.querySelector('#slide-counter')?.textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index,{timeout:10000})));};
  await runCovers({host,student,move,control,viewport,media,foreground,stable:settlePage,check,report,layoutAudit,cursorAudit,typographyAudit,firstScreenAudit,save});
  if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');
  await host.click('#end-class');await host.click('#confirm-end');await student.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.');
 }catch(error){report.failures.push({name:'fatal',message:String(error.stack||error)});}
 finally{report.completed=new Date().toISOString();await save();console.log({checks:report.checks.length,failures:report.failures.length,summary:report.coverSummary});}
 if(report.failures.length)throw Error(report.failures.length+' cover checks failed');
}
