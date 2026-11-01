import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

// Prepare only. Root runs this after full-3 and its supplement are complete.
// A fresh synthetic class is the only class this probe may close. No finish().
export async function run({dir,space=4,root='/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class',base='http://127.0.0.1:8787'}={}){
 if(!dir)throw Error('A unique output dir is required');
 const [{layoutAudit},{typographyAudit},{scrollAudit},{settlePage}]=await Promise.all(['audit','typography','scroll','settle'].map(name=>import(pathToFileURL(join(root,`tests/ego/${name}.mjs`)))));
 const output=resolve(root,dir),manifest=join(output,'result-card-manifest.json');await mkdir(output,{recursive:true});
 const report={started:new Date().toISOString(),space,scope:'760 and 1366 student / light / reduced / actual final results',checks:[],failures:[],states:[],screens:[]};
 await writeFile(manifest,JSON.stringify(report,null,2),{flag:'wx'});
 const save=()=>writeFile(manifest,JSON.stringify(report,null,2));
 const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok)report.failures.push({name,...detail});};
 const viewport=(page,width,height)=>page.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 const media=page=>page.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]});
 const foreground=page=>page.cdp('Page.bringToFront');
 const capture=async(page,file,clip)=>{const result=await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true,...(clip?{clip}: {})});await writeFile(join(output,file),Buffer.from(result.data,'base64'));report.screens.push({file,clip:clip||null});return file;};
 let host,student,code=null,joined=false,fatal=null;
 try{
  const task=await taskSpace(space);host=task.page('p1');student=task.page('p2');
  for(const page of [host,student]){await viewport(page,1366,768);await media(page);}
  await foreground(host);await host.goto(base+'/host');await host.waitForSelector('#password, #create-class',{state:'visible'});
  if(await host.evaluate(()=>!!document.querySelector('#password'))){
   const vars=await readFile(join(root,'.dev.vars'),'utf8'),match=vars.match(/^\s*HOST_PASSWORD\s*=\s*(.*?)\s*$/m);if(!match)throw Error('HOST_PASSWORD missing; value is not logged');
   let password=match[1];if((password.startsWith('"')&&password.endsWith('"'))||(password.startsWith("'")&&password.endsWith("'")))password=password.slice(1,-1);
   await host.fill('#password',password);await host.click('#login-form button');await host.waitForSelector('#create-class',{state:'visible'});
  }
  await host.click('#create-class');await host.waitForFunction(()=>/^\/host\/[A-HJ-NP-Z2-9]{6}$/.test(location.pathname));code=new URL(await host.url()).pathname.split('/').at(-1);report.classCode=code;
  await host.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');
  await foreground(student);await student.goto(base+'/');await student.fill('#class-code',code);await student.fill('#student-name','가상 결과 화면 검증 교사');await student.click('#join-form button');
  await student.waitForFunction(()=>document.querySelector('#connection')?.textContent==='연결됨');joined=true;await host.waitForFunction(()=>Number(document.querySelector('#online-count')?.textContent)===1);
  await host.evaluate(async code=>{window.__resultCardProbeSocket=new WebSocket(`${location.origin.replace('http','ws')}/api/rooms/${code}/ws?role=host`);await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('result probe socket timeout')),8000);window.__resultCardProbeSocket.onmessage=event=>{if(event.data==='pong')return;const data=JSON.parse(event.data);if(data.type==='state'){clearTimeout(timer);resolve();}};window.__resultCardProbeSocket.onerror=()=>reject(Error('result probe socket failed'));});},code);
  for(const size of [{width:760,height:860},{width:1366,height:768}])for(const [index,id] of [[23,'practice1'],[31,'practice3b']]){
   await viewport(student,size.width,size.height);await media(student);await foreground(host);
   await host.evaluate(index=>window.__resultCardProbeSocket.send(JSON.stringify({type:'move',index})),index);
   await Promise.all([host,student].map(page=>page.waitForFunction(index=>document.querySelector('#slide-counter')?.textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index,{timeout:10000})));
   await settlePage(host);await host.evaluate(()=>document.querySelector('.wow-open-demo').scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));await settlePage(host);
   await host.click('.wow-open-demo');
   const deadline=Date.now()+8000;let state;
   do{
    await foreground(student);await student.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});
    state=await student.evaluate(()=>{const p=document.querySelector('.scene-demo .demo-player');return {view:document.querySelector('#slide')?.dataset.demoView,id:p?JSON.parse(p.dataset.demo).fields.id?.[0]:null,stage:p?.dataset.stage,playing:p?.dataset.playing,visible:!!p?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})};});
    if(state.view==='demo'&&state.id===id&&state.stage==='result'&&state.playing==='false'&&state.visible)break;
   }while(Date.now()<deadline);
   if(state.view!=='demo'||state.id!==id||state.stage!=='result'||state.playing!=='false'||!state.visible)throw Error('Native host opener did not expose final shared results: '+JSON.stringify(state));
   await student.evaluate(()=>{document.querySelector('.demo-viewport').scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});const w=document.querySelector('.scene-demo .demo-workspace');w.scrollLeft=0;w.scrollTop=0;});
   const stability=await settlePage(student);
   const measure=()=>{
    const p=document.querySelector('.scene-demo .demo-player'),w=p.querySelector('.demo-workspace'),view=p.querySelector('.demo-viewport'),outer=document.querySelector('.slide-scroll');
    const plain=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height});
    const rect=el=>plain(el.getBoundingClientRect()),port=el=>{const r=el.getBoundingClientRect();return {left:r.left+el.clientLeft,top:r.top+el.clientTop,right:r.left+el.clientLeft+el.clientWidth,bottom:r.top+el.clientTop+el.clientHeight};};
    const styles=el=>{const s=getComputedStyle(el);return {fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,letterSpacing:s.letterSpacing,whiteSpace:s.whiteSpace,overflowX:s.overflowX,overflowY:s.overflowY,gridTemplateColumns:s.gridTemplateColumns,paddingLeft:s.paddingLeft,paddingRight:s.paddingRight};};
    const articles=[...p.querySelectorAll('.demo-results article')],range=document.createRange();
    const cards=articles.map((article,i)=>{const label=article.querySelector('strong'),css=getComputedStyle(article),card=rect(article);range.selectNodeContents(label);const text=plain(range.getBoundingClientRect()),textRects=[...range.getClientRects()].map(plain);return {index:i,text:label.textContent,nativeVisible:label.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),card,label:rect(label),textBounds:text,textRects,style:styles(label),cardStyle:styles(article),content:{left:card.left+parseFloat(css.borderLeftWidth)+parseFloat(css.paddingLeft),right:card.right-parseFloat(css.borderRightWidth)-parseFloat(css.paddingRight)},outsideCardPx:Math.max(0,card.left-text.left,text.right-card.right),overlapsOtherCards:articles.flatMap((other,j)=>{if(i===j)return [];const r=other.getBoundingClientRect(),width=Math.min(text.right,r.right)-Math.max(text.left,r.left),height=Math.min(text.bottom,r.bottom)-Math.max(text.top,r.top);return width>0&&height>0?[{index:j,width,height}]:[];})};});
    let clip={left:0,top:0,right:innerWidth,bottom:innerHeight};for(const el of [w,view,outer]){const r=port(el);clip={left:Math.max(clip.left,r.left),top:Math.max(clip.top,r.top),right:Math.min(clip.right,r.right),bottom:Math.min(clip.bottom,r.bottom)};}
    const x=Math.ceil(clip.left),y=Math.ceil(clip.top),right=Math.floor(clip.right),bottom=Math.floor(clip.bottom);
    return {viewport:{width:innerWidth,height:innerHeight},compact:p.dataset.compact,stage:p.dataset.stage,playing:p.dataset.playing,workspace:{bounds:rect(w),style:styles(w),clientWidth:w.clientWidth,scrollWidth:w.scrollWidth,scrollLeft:w.scrollLeft,maxX:w.scrollWidth-w.clientWidth,clientHeight:w.clientHeight,scrollHeight:w.scrollHeight,scrollTop:w.scrollTop,maxY:w.scrollHeight-w.clientHeight},gridStyle:styles(p.querySelector('.demo-results')),outer:{bounds:rect(outer),scrollTop:outer.scrollTop,maxX:outer.scrollWidth-outer.clientWidth,maxY:outer.scrollHeight-outer.clientHeight},cards,clip:right>x&&bottom>y?{x,y,width:right-x,height:bottom-y,scale:1}:null};
   };
   const initial=await student.evaluate(measure),layout=await student.evaluate(layoutAudit),typography=await student.evaluate(typographyAudit),scrolls=await student.evaluate(scrollAudit);
   const record={...size,role:'student',theme:'light',slide:index+1,id,stability,initial,layout,typography,scrolls};report.states.push(record);
   check('final result state uses requested viewport',initial.viewport.width===size.width&&initial.viewport.height===size.height&&initial.stage==='result'&&initial.playing==='false',{width:size.width,slide:index+1});
   check('three result cards are natively visible and measured',initial.cards.length===3&&initial.cards.every(card=>card.nativeVisible&&card.textBounds.width>0&&card.textRects.length>0),{width:size.width,slide:index+1,cards:initial.cards.length});
   const auditCount=layout.failures.length+layout.clipped.length+layout.imageErrors.length+(layout.occluded?.length||0)+layout.contrast.filter(x=>!x.gradient).length+typography.failures.length;
   check('existing layout and whole-token audits',auditCount===0,{width:size.width,slide:index+1,defects:auditCount});
   check('intentional scrolling remains reachable',scrolls.every(x=>x.reachable),{width:size.width,slide:index+1});
   if(size.width===1366)check('primary slide has no outer overflow',initial.outer.maxX<=1&&initial.outer.maxY<=1,{slide:index+1,outer:initial.outer});
   // Card-relative Range excess is evidence for visual review, not an invented
   // failure: intentional reachable workspace scrolling remains permitted.
   const stem=`result-${size.width}x${size.height}-student-light-${index+1}`;
   record.frame=await capture(student,stem+'-frame.jpg');if(initial.clip)record.workspaceImage=await capture(student,stem+'-workspace.jpg',initial.clip);
   if(initial.workspace.maxX>1){
    await student.evaluate(()=>{const w=document.querySelector('.scene-demo .demo-workspace');w.scrollLeft=w.scrollWidth;});await settlePage(student);record.atRight=await student.evaluate(measure);
    if(record.atRight.clip)record.rightImage=await capture(student,stem+'-workspace-right.jpg',record.atRight.clip);
    await student.evaluate(()=>{document.querySelector('.scene-demo .demo-workspace').scrollLeft=0;});
   }
   await save();
  }
 }catch(error){fatal=error;report.failures.push({name:'probe error',message:String(error.stack||error)});}
 finally{
  if(code&&host)try{
   const owned=await host.evaluate(code=>location.pathname===`/host/${code}`&&document.querySelector('#copy-code')?.textContent.trim()===code,code);if(!owned)throw Error('Host is not in probe-created class; no class was closed');
   await host.evaluate(()=>{window.__resultCardProbeSocket?.close();delete window.__resultCardProbeSocket;});await foreground(host);await viewport(host,1366,768);await settlePage(host);await host.click('#end-class');await host.click('#confirm-end');await host.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.');if(joined)await student.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.');check('only probe-created class closed',true);
  }catch(error){fatal||=error;report.failures.push({name:'probe cleanup',message:String(error.stack||error)});}
  report.completed=new Date().toISOString();report.summary={states:report.states.length,checks:report.checks.length,failures:report.failures.length,screens:report.screens.length};await save();console.log(report.summary);
 }
 if(fatal)throw fatal;return report;
}
