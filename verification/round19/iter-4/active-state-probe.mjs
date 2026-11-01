import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {settlePage} from '../../../tests/ego/settle.mjs';
import {layoutAudit} from '../../../tests/ego/audit.mjs';
import {runColorControls} from '../../../tests/ego/color-controls.mjs';
import {runActiveStates} from '../../../tests/ego/active-states.mjs';
const root=fileURLToPath(new URL('../../../',import.meta.url)),task=await taskSpace(2),host=task.page('p1'),student=task.page('p3');
const report={iteration:4,started:new Date().toISOString(),checks:[],failures:[],activeLayouts:[]};
const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok)report.failures.push({name,...detail});console.log({name,ok,...(!ok?detail:{})});};
const foreground=p=>p.cdp('Page.bringToFront'),viewport=(p,width)=>p.cdp('Emulation.setDeviceMetricsOverride',{width,height:width===1366?900:860,deviceScaleFactor:1,mobile:false}),media=(p,theme,motion='reduce')=>p.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]}),stable=(p,o={})=>settlePage(p,o);
try{
 await foreground(host);await viewport(host,1366);await media(host,'light');await host.goto('http://127.0.0.1:8787/host');await host.reload();await host.waitForSelector('#password, #create-class',{state:'visible'});
 if(await host.evaluate(()=>!!document.querySelector('#password'))){let password=(await readFile(root+'.dev.vars','utf8')).match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m)[1];if(/^['"]/.test(password))password=password.slice(1,-1);await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class',{state:'visible'});}
 await host.click('#create-class');await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');const code=new URL(await host.url()).pathname.split('/').at(-1);report.code=code;
 await foreground(student);await viewport(student,1366);await media(student,'light');await student.goto('http://127.0.0.1:8787/');await student.reload();await student.fill('#class-code',code);await student.fill('#student-name','가상 활성 상태 교사');await student.click('#join-form button');await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
 await host.evaluate(async code=>{window.__probe=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);await new Promise(resolve=>{window.__probe.onmessage=e=>{if(e.data!=='pong'&&JSON.parse(e.data).type==='state')resolve();};});},code);
 let last=0;const control=async message=>{const delay=Math.max(0,220-(Date.now()-last));if(delay)await new Promise(r=>setTimeout(r,delay));last=Date.now();await host.evaluate(message=>window.__probe.send(JSON.stringify(message)),message);};
 const move=async index=>{await control({type:'move',index});await Promise.all([host,student].map(p=>p.waitForFunction(index=>document.querySelector('#slide-counter').textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index)));};
 const context={host,student,move,control,viewport,media,foreground,stable,check,report,layoutAudit};
 await stable(host);await runColorControls(context);await runActiveStates(context);
}catch(error){report.failures.push({name:'fatal',message:String(error.message)});console.log({fatal:String(error.message)});}
report.completed=new Date().toISOString();await writeFile(root+'verification/round19/iter-4/active-state-probe.json',JSON.stringify(report,null,2));console.log({checks:report.checks.length,states:report.activeLayouts.length,failures:report.failures.length});
