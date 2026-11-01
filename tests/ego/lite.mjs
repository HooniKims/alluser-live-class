import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {layoutAudit,cursorAudit} from './audit.mjs';
import {typographyAudit} from './typography.mjs';
import {firstScreenAudit} from './first-screen.mjs';
import {settlePage} from './settle.mjs';
import {scrollAudit} from './scroll.mjs';
export async function run({root,dir,space,iteration}){
 const task=await taskSpace(space),host=task.page('p1'),student=task.page('p2'),base='http://127.0.0.1:8787';
 const report={round:22,scope:'changed-slides-lite',iteration,space,started:new Date().toISOString(),checks:[],layouts:[],screens:[],copies:[],failures:[]};
 const save=()=>writeFile(join(dir,'lite-manifest.json'),JSON.stringify(report,null,2)+'\n');
 const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok){report.failures.push({name,...detail});console.log('FAIL',name,JSON.stringify(detail).slice(0,800));}};
 const source=JSON.parse(await readFile(join(dir,'static-audit.json'),'utf8'));
 const sha=b=>createHash('sha256').update(b).digest('hex');
 async function unchanged(){for(const [name,digest] of Object.entries({...source.product_sha256,...source.validation_sha256}))if(sha(await readFile(join(root,name)))!==digest)return name;return null;}
 check('source audit is current and passed',source.round===22&&source.iteration===iteration&&Object.values(source.checks).every(Boolean)&&!await unchanged());
 if(report.failures.length)throw Error('Source snapshot must pass immediately before lite verification');
 const contract=JSON.parse(await readFile(join(root,'content/round22-contract.json'),'utf8'));
 const viewport=async(p,width)=>p.cdp('Emulation.setDeviceMetricsOverride',{width,height:width===1366?768:844,deviceScaleFactor:1,mobile:false});
 const media=async(p,theme,motion='reduce')=>p.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]});
 const foreground=p=>p.cdp('Page.bringToFront');
 const stable=p=>settlePage(p);
 let code,created=false,lastMove=0;
 const move=async index=>{const delay=Math.max(0,230-(Date.now()-lastMove));if(delay)await new Promise(r=>setTimeout(r,delay));lastMove=Date.now();await host.evaluate(index=>window.__round22Control.send(JSON.stringify({type:'move',index})),index);await student.waitForFunction(i=>Number(document.querySelector('#slide')?.dataset.slide)===i+1,index,{timeout:12000});await foreground(student);await stable(student);};
 const shot=async(file,context)=>{await student.screenshot({path:join(dir,file)});report.screens.push({file,...context});};
 const audit=async(context,first=true)=>{const layout=await student.evaluate(layoutAudit),type=await student.evaluate(typographyAudit),firstScreen=first?await student.evaluate(firstScreenAudit,context):null,scrolls=await student.evaluate(scrollAudit);const row={...context,...layout,typography:type,firstScreen,scrolls};report.layouts.push(row);check('changed slide text and layout',!layout.failures.length&&!layout.clipped.length&&!layout.imageErrors.length&&!(layout.occluded||[]).length&&!layout.contrast.filter(x=>!x.gradient).length&&!type.failures.length&&!firstScreen?.failures.length&&scrolls.every(x=>x.reachable),{...context,failures:layout.failures,clipped:layout.clipped,contrast:layout.contrast.filter(x=>!x.gradient),occluded:layout.occluded,typography:type.failures,firstScreen:firstScreen?.failures,unreachable:scrolls.filter(x=>!x.reachable)});return row;};
 try{
  await foreground(host);await viewport(host,1366);await media(host,'light');await host.goto(base+'/host');await host.waitForSelector('#password, #create-class');
  if(await host.evaluate(()=>!!document.querySelector('#password'))){let password=(await readFile(join(root,'.dev.vars'),'utf8')).match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m)?.[1];if(!password)throw Error('Missing local host password');password=password.replace(/^(["'])(.*)\1$/,'$2');await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class');}
  await host.click('#create-class');await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');code=new URL(await host.url()).pathname.split('/').at(-1);created=true;
  await host.evaluate(async code=>{window.__round22Control=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('control connection timeout')),10000);window.__round22Control.onmessage=e=>{if(e.data==='pong')return;const d=JSON.parse(e.data);if(d.type==='state'){clearTimeout(timeout);resolve();}};});},code);
  await student.goto(base+'/');await student.fill('#class-code',code);await student.fill('#student-name','변경 장 검증 교사');await student.click('#join-form button');await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
  check('new lecture has 25 slides',await student.evaluate(()=>document.querySelector('#slide-counter').textContent.endsWith('/ 25')));
  for(const width of [1366,390])for(const theme of ['light','dark']){
   await viewport(student,width);await media(student,theme);
   for(let index=0;index<25;index++){
    await move(index);const context={slide:index+1,width,height:width===1366?768:844,theme,role:'student',state:'initial'};
    await audit(context);await shot(`slide-${String(index+1).padStart(2,'0')}-${width}-${theme}.png`,context);
    if(await student.evaluate(()=>!!document.querySelector('[data-meme-action="reveal"]'))){await student.click('[data-meme-action="reveal"]');await stable(student);await audit({...context,state:'concept'});await shot(`slide-${index+1}-${width}-${theme}-concept.png`,{...context,state:'concept'});}
    if(index===18){await student.click('[data-track-choice="secondary"]');await stable(student);await audit({...context,state:'secondary'});await shot(`slide-19-${width}-${theme}-secondary.png`,{...context,state:'secondary'});await student.click('[data-track-choice="elementary"]');}
   }
   console.log(`changed slides ${width} ${theme}: 25 captured`);await save();
  }
  // First-screen copying uses real handlers; intercept writes, never alter the OS clipboard.
  await viewport(student,1366);await media(student,'light');
  await student.evaluate(()=>{const own=Object.getOwnPropertyDescriptor(navigator.clipboard,'writeText'),original=navigator.clipboard.writeText;window.__r22Clipboard={own,original,calls:[]};Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:text=>{window.__r22Clipboard.calls.push(text);return Promise.resolve();}});});
  const copies=[[7,'promise',['promise']],[8,'A',['work']],[11,'revise',['fix']],[15,'skill',['skill']],[16,'reuse',['reuse']],[18,'E1',['promise','E1']],[18,'M1',['promise','M1']],[22,'B',['B']],[22,'C',['C']],[23,'E2',['E2']],[23,'M2',['M2']]];
  try{for(const [index,id,keys] of copies){
   await move(index);
   if(id==='E1'||id==='M1')await student.click(`[data-track-choice="${id==='E1'?'elementary':'secondary'}"]`);
   if(['B','C','E2','M2'].includes(id))await student.click(`.practice-tabs button >> nth=${['C','M2'].includes(id)?1:0}`);
   for(const [n,key] of keys.entries()){
    await student.evaluate(()=>window.__r22Clipboard.calls=[]);
    await student.click(`[data-practice-id="${id}"] ${keys.length===2?`.brief-copy[data-prompt-index="${n}"]`:'.practice-copy .copy-prompt'}`);
    const calls=await student.evaluate(()=>window.__r22Clipboard.calls);const exact=calls.length===1&&calls[0]===contract.prompts[key];report.copies.push({slide:index+1,id,key,exact});check('actual copy payload is approved text',exact,{slide:index+1,id,key});
   }
  }}finally{await student.evaluate(()=>{const x=window.__r22Clipboard;if(x.own)Object.defineProperty(navigator.clipboard,'writeText',x.own);else delete navigator.clipboard.writeText;delete window.__r22Clipboard;});}
  // New glossary, achieved badge, time comparison and final commitment are real local UI.
  await move(7);await student.click('.lesson-glossary summary');await stable(student);await audit({slide:8,width:1366,height:768,theme:'light',role:'student',state:'glossary'},false);check('eleven glossary entries visible',await student.evaluate(()=>document.querySelectorAll('.lesson-glossary dt').length===11));await shot('glossary-expanded.png',{slide:8,state:'glossary'});
  await move(17);for(let i=0;i<4;i++)if(!await student.evaluate(i=>document.querySelector(`[data-achievement="${i}"]`).checked,i))await student.click(`[data-achievement="${i}"]`);check('badge only after four checks',await student.evaluate(()=>document.querySelector('.completion-board').dataset.complete==='true'));await shot('aha-complete.png',{slide:18,state:'completed'});await student.click('[data-achievement="3"]');check('unchecked reuse withdraws badge',await student.evaluate(()=>document.querySelector('.completion-board').dataset.complete==='false'));
  await move(20);for(const [i,v] of ['3','2','5','1','2','3'].entries())await student.fill(`[data-efficiency="${i}"]`,v);check('first versus reuse includes review time',await student.evaluate(()=>document.querySelector('.efficiency-result').textContent==='처음 10분 · 다시 6분 · 4분 덜 걸렸어요'));await student.fill('[data-efficiency="5"]','9');check('slower reuse is not called a saving',await student.evaluate(()=>document.querySelector('.efficiency-result').textContent.includes('2분 더 걸렸어요')));await student.fill('[data-efficiency="0"]','');check('missing measurements do not fabricate savings',await student.evaluate(()=>document.querySelector('.efficiency-result').textContent.includes('실측값')));await shot('time-comparison.png',{slide:21,state:'measurement'});
  await move(24);await student.fill('[data-answer="0"]','다음 주 회의록');await student.fill('[data-answer="1"]','변경 공지부터 확인하기');await move(23);await move(24);check('next-week task and rule persist locally',await student.evaluate(()=>document.querySelector('[data-answer="1"]').value==='변경 공지부터 확인하기'));await shot('next-week-commitment.png',{slide:25,state:'commitment'});
  // Same authored demo, real motion, measured target alignment at both widths.
  for(const width of [1366,390]){
   await viewport(student,width);await media(student,'light','no-preference');await media(host,'light','no-preference');await move(1);await move(2);await foreground(host);await stable(host);await host.click('.wow-open-demo');await foreground(student);await student.waitForSelector('.scene-demo .demo-player',{state:'visible'});
   for(const position of [9.7,12.5,17.7,20.5,32.3]){
    await host.evaluate(position=>window.__round22Control.send(JSON.stringify({type:'demo',id:'practice3b',position,playing:false,speed:1})),position);await student.waitForFunction(p=>document.querySelector('.demo-player').dataset.position===p.toFixed(3),position);await stable(student);const cursor=await student.evaluate(cursorAudit);check('changed demo cursor aligns with actual target',!cursor.missing&&cursor.outsidePx<.6&&cursor.pulseOffset<.1&&cursor.visible,{width,position,cursor});
   }
   await shot(`opening-demo-${width}.png`,{slide:3,width,state:'normal-demo'});
  }
 }catch(error){check('fatal',false,{message:String(error.stack||error)});}
 finally{
  if(created){await foreground(host);await host.evaluate(()=>{window.__round22Control?.close();});await host.click('#end-class');await host.click('#confirm-end');await student.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.');check('lite-created class closed',true);}
  check('product and validation frozen throughout verification',!await unchanged());report.completed=new Date().toISOString();report.summary={layouts:report.layouts.length,screens:report.screens.length,copies:report.copies.length,checks:report.checks.length,failures:report.failures.length};await save();console.log(JSON.stringify(report.summary));
 }
 if(report.failures.length)throw Error(`Changed-slide verification: ${report.failures.length} failures; inspect ${dir}/lite-manifest.json`);
}
