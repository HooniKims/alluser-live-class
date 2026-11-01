import {readFile,writeFile} from 'node:fs/promises';
const root='/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class';
const t=await taskSpace(4),host=t.page('p1');
await host.cdp('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
await host.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]});
await host.goto('http://127.0.0.1:8787/host');
await host.waitForSelector('#password, #create-class',{state:'visible'});
if(await host.evaluate(()=>!!document.querySelector('#password'))){
 const vars=await readFile(root+'/.dev.vars','utf8');let password=vars.match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m)[1];if((password.startsWith('"')&&password.endsWith('"'))||(password.startsWith("'")&&password.endsWith("'")))password=password.slice(1,-1);
 await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class',{state:'visible'});
}
await host.click('#create-class');await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');const code=new URL(await host.url()).pathname.split('/').at(-1);
const student=await t.newPage();await writeFile(root+'/verification/round20/participant-page.json',JSON.stringify({label:student.label}));
await student.cdp('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
await student.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]});
await student.goto('http://127.0.0.1:8787');await student.fill('#class-code',code);await student.fill('#student-name','가상 검증 교사');await student.click('#join-form button');await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
console.log({space:4,host:host.label,student:student.label,code});console.log(await student.snapshot());
