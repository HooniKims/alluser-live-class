import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {layoutAudit} from '../../tests/ego/audit.mjs';
import {typographyAudit} from '../../tests/ego/typography.mjs';
import {scrollAudit} from '../../tests/ego/scroll.mjs';
import {settlePage} from '../../tests/ego/settle.mjs';

// Invoke through Ego after other users of space 4 are idle. Importing does not
// open a class. Every run requires a unique output directory and owns only the
// synthetic class it creates; p1, p2 and the TaskSpace remain available afterward.
export async function run({dir,space=4,root=resolve(dirname(fileURLToPath(import.meta.url)),'../..'),base='http://127.0.0.1:8787'}={}){
 if(!dir)throw Error('A unique output dir is required');
 const output=resolve(root,dir),manifest=join(output,'active-help-manifest.json');
 await mkdir(output,{recursive:true});
 const report={started:new Date().toISOString(),space,checks:[],failures:[],states:[],screens:[]};
 await writeFile(manifest,JSON.stringify(report,null,2),{flag:'wx'});
 const save=()=>writeFile(manifest,JSON.stringify(report,null,2));
 const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok)report.failures.push({name,...detail});};
 const viewport=(page,width,height)=>page.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 const media=(page,theme)=>page.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'reduce'}]});
 const foreground=page=>page.cdp('Page.bringToFront');
 const defects=(layout,typography)=>layout.failures.length+layout.clipped.length+layout.imageErrors.length+(layout.occluded?.length||0)+layout.contrast.filter(x=>!x.gradient).length+typography.failures.length;
 let host,student,code=null,fatal=null,joined=false;
 try{
  const task=await taskSpace(space);host=task.page('p1');student=task.page('p2');
  for(const page of [host,student]){await viewport(page,1366,768);await media(page,'light');}
  await foreground(host);await host.goto(base+'/host');await host.waitForSelector('#password, #create-class',{state:'visible'});
  if(await host.evaluate(()=>!!document.querySelector('#password'))){
   const vars=await readFile(join(root,'.dev.vars'),'utf8'),match=vars.match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m);
   if(!match)throw Error('HOST_PASSWORD missing in .dev.vars');
   let password=match[1];if((password.startsWith('"')&&password.endsWith('"'))||(password.startsWith("'")&&password.endsWith("'")))password=password.slice(1,-1);
   await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class',{state:'visible'});
  }
  await host.click('#create-class');await host.waitForFunction(()=>/^\/host\/[A-HJ-NP-Z2-9]{6}$/.test(location.pathname));
  code=new URL(await host.url()).pathname.split('/').at(-1);
  if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code))throw Error('Created class code is invalid');
  report.classCode=code;
  await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
  await foreground(student);await student.goto(base+'/');await student.fill('#class-code',code);await student.fill('#student-name','가상 도움 검증 교사');await student.click('#join-form button');
  await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');joined=true;
  await host.waitForFunction(()=>Number(document.querySelector('#online-count')?.textContent)===1);
  await student.waitForFunction(()=>document.querySelector('#slide-counter')?.textContent.startsWith('01 /'));
  check('fresh synthetic class has one participant',true,{code});
  await settlePage(student);
  await student.click('#check-help');await student.waitForSelector('#help-reasons',{state:'visible'});await student.click('#help-reasons [data-reason="실행"]');
  await Promise.all([
   student.waitForFunction(()=>!document.querySelector('#help-sent').hidden&&document.querySelector('#check-help').getAttribute('aria-pressed')==='true'),
   host.waitForFunction(()=>Number(document.querySelector('#help-count')?.textContent)===1&&document.querySelector('#help-stat').classList.contains('has-requests'))
  ]);
  check('real help submission reaches host and participant',true);
  for(const theme of ['light','dark']){
   await viewport(student,390,844);await media(student,theme);await foreground(student);
   const stability=await settlePage(student);
   const layout=await student.evaluate(layoutAudit),typography=await student.evaluate(typographyAudit),scrolls=await student.evaluate(scrollAudit);
   const geometry=await student.evaluate(()=>{
    const rect=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height});
    const describe=el=>el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(el.className&&typeof el.className==='string'?'.'+el.className.trim().replaceAll(' ','.'):'');
    const selectors=['.participant-dock','.checkin-group','#completion-hint','.checkin-actions','#check-done','#check-help','#help-sent','#help-sent > span','#withdraw-help','#help-reasons','#end-dialog'];
    const elements=selectors.map(selector=>{
     const el=document.querySelector(selector);if(!el)return {selector,missing:true};
     const css=getComputedStyle(el),nativeAncestors=[];
     for(let parent=el;parent;parent=parent.parentElement)if(parent.hidden||['DETAILS','DIALOG'].includes(parent.tagName)||parent.hasAttribute('popover'))nativeAncestors.push({element:describe(parent),hidden:parent.hidden,open:'open' in parent?parent.open:null,popover:parent.hasAttribute('popover')?parent.matches(':popover-open'):null});
     const range=document.createRange();range.selectNodeContents(el);
     return {selector,text:el.textContent.trim(),hidden:el.hidden,visible:el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),bounds:rect(el.getBoundingClientRect()),clientWidth:el.clientWidth,scrollWidth:el.scrollWidth,nativeAncestors,
      style:{display:css.display,visibility:css.visibility,opacity:css.opacity,flex:css.flex,flexWrap:css.flexWrap,gap:css.gap,minWidth:css.minWidth,fontSize:css.fontSize,lineHeight:css.lineHeight,wordBreak:css.wordBreak,overflowWrap:css.overflowWrap},
      textRects:selector==='#completion-hint'?[...range.getClientRects()].map(rect):undefined};
    });
    return {viewport:{width:innerWidth,height:innerHeight},theme:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light',explicitTheme:document.documentElement.dataset.theme||null,motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'reduce':'no-preference',slide:document.querySelector('#slide-counter').textContent,helpPressed:document.querySelector('#check-help').getAttribute('aria-pressed'),elements};
   });
   const record={kind:'help',role:'student',width:390,height:844,theme,slide:1,stability,geometry,layout,typography,scrolls};
   report.states.push(record);
   const active=geometry.helpPressed==='true'&&geometry.elements.find(x=>x.selector==='#help-sent')?.visible;
   const requestedState=active&&geometry.viewport.width===390&&geometry.viewport.height===844&&geometry.theme===theme&&geometry.motion==='reduce';
   check('requested mobile help state is painted',requestedState,{theme,active});
   const count=defects(layout,typography);
   const layoutPassed=count===0&&layout.textNodes>0&&typography.tokensMeasured>0,reachable=scrolls.every(x=>x.reachable);
   check('mobile active-help layout and typography',layoutPassed,{theme,defects:count});
   check('mobile active-help scroll content remains reachable',reachable,{theme});
   // Retain only actual failed states. The same probe after a fix should emit
   // its measured geometry and zero new image artifacts when both states pass.
   if(!requestedState||!layoutPassed||!reachable){
    const file=`active-help-problem-390x844-${theme}.jpg`;
    const capture=await student.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});
    await writeFile(join(output,file),Buffer.from(capture.data,'base64'));report.screens.push({file,theme,kind:'problem',width:390,height:844});
   }
   await save();
  }
 }catch(error){fatal=error;report.failures.push({name:'probe error',message:String(error.stack||error)});}
 finally{
  if(code&&host){
   try{
    const ownsRoom=await host.evaluate(expected=>location.pathname===`/host/${expected}`&&document.querySelector('#copy-code')?.textContent.trim()===expected,code);
    if(!ownsRoom)throw Error('Host no longer displays the class created by this probe; no class was closed');
    await viewport(host,1366,768);await media(host,'light');await foreground(host);await settlePage(host);
    await host.click('#end-class');await host.click('#confirm-end');
    await host.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.');
    if(joined)await student.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.');
    check('only probe-created class was closed',true,{code});
   }catch(error){fatal||=error;report.failures.push({name:'probe class cleanup',message:String(error.stack||error)});}
  }
  report.completed=new Date().toISOString();report.summary={states:report.states.length,checks:report.checks.length,failures:report.failures.length,problemScreens:report.screens.length};
  await save();console.log(report.summary);
 }
 if(fatal)throw fatal;
 return report;
}
