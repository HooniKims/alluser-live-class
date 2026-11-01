import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

// Prepared from iter-3/result-visual/probe.mjs; importing never runs a class.
// One fresh class, existing audits, native openers, and guarded cleanup; no finish().
export async function run({dir,space=4,root='/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class',base='http://127.0.0.1:8787',extensions=[],extensionSources=[]}={}){
 if(!dir)throw Error('A unique output dir is required');
 const [{layoutAudit},{typographyAudit},{scrollAudit},{settlePage},{firstScreenAudit}]=await Promise.all(['audit','typography','scroll','settle','first-screen'].map(name=>import(pathToFileURL(join(root,`tests/ego/${name}.mjs`)))));
 const output=resolve(root,dir),manifest=join(output,'preflight4-manifest.json');await mkdir(output,{recursive:true});
 const report={started:new Date().toISOString(),space,scope:{main:'24/32 at 760,601,900,1366 / student light reduced',modal:'practice1 via native slide25 opener at760,601',notExposed:'practice3b has no authored native modal opener; modal32 is outside scope',geometry:'unchanged 1.5px Range tolerance; partial x/y clips fail; wholly below workspace needs actual scroll reachability'},checks:[],failures:[],states:[],screens:[]};
 await writeFile(manifest,JSON.stringify(report,null,2),{flag:'wx'});
 const save=()=>writeFile(manifest,JSON.stringify(report,null,2));
 const check=(name,ok,detail={})=>{report.checks.push({name,ok,...detail});if(!ok)report.failures.push({name,...detail});};
 const viewport=(page,width,height)=>page.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 const media=(page,theme='light',motion='reduce')=>page.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]});
 const foreground=page=>page.cdp('Page.bringToFront');
 const capture=async(page,file,clip)=>{const result=await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true,...(clip?{clip}: {})});await writeFile(join(output,file),Buffer.from(result.data,'base64'));report.screens.push({file,clip:clip||null});return file;};
 const sources=['public/round20.css','public/round14.css','public/round19.css','public/round7.css','public/v5.css','public/styles.css','public/demo.js','public/app.js','public/markdown.js','public/fonts/Paperlogy-7Bold.woff2','public/fonts/Paperlogy-8ExtraBold.woff2','tests/ego/audit.mjs','tests/ego/typography.mjs','tests/ego/scroll.mjs','tests/ego/settle.mjs','tests/ego/first-screen.mjs',fileURLToPath(import.meta.url),...extensionSources];
 const snapshot=async()=>Object.fromEntries(await Promise.all(sources.map(async file=>[file,createHash('sha256').update(await readFile(resolve(root,file))).digest('hex')])));
 report.sourceSHA256=await snapshot();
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
  let lastMove=0;
  const move=async index=>{const delay=Math.max(0,240-(Date.now()-lastMove));if(delay)await new Promise(r=>setTimeout(r,delay));lastMove=Date.now();await host.evaluate(index=>window.__resultCardProbeSocket.send(JSON.stringify({type:'move',index})),index);await Promise.all([host,student].map(page=>page.waitForFunction(index=>document.querySelector('#slide-counter')?.textContent.startsWith(String(index+1).padStart(2,'0')+' /'),index,{timeout:10000})));};
  const cases=[...[760,601,900,1366].flatMap(width=>[23,31].map(index=>({surface:'main',width,height:width===1366?768:860,index,id:index===23?'practice1':'practice3b',sourceSlide:index+1}))),...[760,601].map(width=>({surface:'modal',width,height:860,index:24,id:'practice1',sourceSlide:24}))];
  for(const config of cases){
   const {surface,width,height,index,id}=config,selector=surface==='modal'?'.demo-modal[open] .demo-player':'#slide .scene-demo .demo-player',record={...config,role:'student',theme:'light',motion:'reduce'};report.states.push(record);
   const checkStart=report.failures.length,stem=`result-${surface}-${width}x${height}-${config.sourceSlide}`;
   try{
    await viewport(student,width,height);await media(student);await foreground(host);await move(index);
    const page=surface==='main'?host:student,opener=surface==='main'?'.wow-open-demo':'#slide [data-practice-id="A"] .open-demo[data-demo-id="practice1"]';
    await foreground(page);await settlePage(page);await page.evaluate(opener=>{const el=document.querySelector(opener);if(!el)throw Error('Native opener absent: '+opener);el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});},opener);await settlePage(page);await page.click(opener);
    const deadline=Date.now()+8000;let state;
    do{
     await foreground(student);await student.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});
     state=await student.evaluate(selector=>{const p=document.querySelector(selector);return {id:p?JSON.parse(p.dataset.demo).fields.id?.[0]:null,stage:p?.dataset.stage,playing:p?.dataset.playing,visible:!!p?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})};},selector);
     if(state.id===id&&state.stage==='result'&&state.playing==='false'&&state.visible)break;
    }while(Date.now()<deadline);
    if(state.id!==id||state.stage!=='result'||state.playing!=='false'||!state.visible)throw Error('Native opener did not expose final results: '+JSON.stringify(state));
    // Preserve the actual initial outer/workspace offsets: do not scroll a
    // half-visible filename into view before the first measurement/capture.
    record.stability=await settlePage(student);record.initial=await student.evaluate(resultGeometry,{selector});
    record.layout=await student.evaluate(layoutAudit);record.typography=await student.evaluate(typographyAudit,{rootSelector:surface==='modal'?'.demo-modal[open]':'body'});record.scrolls=await student.evaluate(scrollAudit);
    const g=record.initial,detail={surface,width,height,sourceSlide:config.sourceSlide};
    check('native final result uses requested viewport',g.viewport.width===width&&g.viewport.height===height&&g.stage==='result'&&g.playing==='false',detail);
    check('three native result cards have measured text',g.cards.length===3&&g.cards.every(c=>c.nativeVisible&&c.fragments.length>0),detail);
    check('result filename stays inside its own card',g.cards.every(c=>c.outsideCardPx<=1.5),{...detail,cards:g.cards.map(c=>({text:c.text,outsideCardPx:c.outsideCardPx}))});
    check('initial filename fragments are whole or entirely below an intentional workspace scrollport',g.cards.every(c=>c.fragments.every(f=>['fully-visible','below-workspace'].includes(f.placement))),{...detail,fragments:g.cards.flatMap(c=>c.fragments.filter(f=>!['fully-visible','below-workspace'].includes(f.placement)).map(f=>({file:c.text,...f})))});
    const count=record.layout.failures.length+record.layout.clipped.length+record.layout.imageErrors.length+(record.layout.occluded?.length||0)+record.layout.contrast.filter(x=>!x.gradient).length+record.typography.failures.length;
    check('existing layout and whole-token audits',count===0,{...detail,defects:count});check('permitted scrolling remains reachable',record.scrolls.every(x=>x.reachable),detail);
    if(surface==='main'&&width===1366)check('primary slide has no outer overflow',g.outer.maxX<=1&&g.outer.maxY<=1,{...detail,outer:g.outer});
    const selected=width===601||width===760||width===1366||report.failures.length>checkStart;
    if(selected){record.frame=await capture(student,stem+'-initial.jpg');if(g.clip)record.workspaceImage=await capture(student,stem+'-workspace-initial.jpg',g.clip);}
    record.reachability=await student.evaluate(resultGeometry,{selector,reach:true});
    check('every result fragment is fully reachable without cutting a word',record.reachability.reachability.every(x=>x.full&&x.hit),{...detail,failures:record.reachability.reachability.filter(x=>!x.full||!x.hit)});
    if(g.cards.some(c=>c.fragments.some(f=>f.placement==='below-workspace'))||report.failures.length>checkStart){
     const saved=await student.evaluate(selector=>{const w=document.querySelector(selector).querySelector('.demo-workspace'),saved={top:w.scrollTop,left:w.scrollLeft};w.scrollTop=w.scrollHeight;return saved;},selector);
     try{await settlePage(student);record.atBottom=await student.evaluate(resultGeometry,{selector});if(record.atBottom.clip)record.bottomImage=await capture(student,stem+'-workspace-bottom.jpg',record.atBottom.clip);}
     finally{await student.evaluate(({selector,saved})=>{const w=document.querySelector(selector).querySelector('.demo-workspace');w.scrollTop=saved.top;w.scrollLeft=saved.left;},{selector,saved});}
    }
   }catch(error){record.error=String(error.stack||error);check('result case completed',false,{...config,error:record.error});try{record.errorImage=await capture(student,stem+'-error.jpg');}catch{}}
   finally{if(surface==='modal'&&await student.evaluate(()=>!!document.querySelector('.demo-modal[open]'))){await foreground(student);await student.keyboard.press('Escape');await student.waitForFunction(()=>!document.querySelector('.demo-modal'));}await save();}
  }
  const context={root,dir:output,host,student,move,viewport,media,foreground,stable:settlePage,check,report,layoutAudit,typographyAudit,scrollAudit,firstScreenAudit,save,capture,shot:(page,file)=>capture(page,file)};
  for(const extension of extensions)await extension(context);
 }catch(error){fatal=error;report.failures.push({name:'probe error',message:String(error.stack||error)});}
 finally{
  if(code&&host)try{
   const owned=await host.evaluate(code=>location.pathname===`/host/${code}`&&document.querySelector('#copy-code')?.textContent.trim()===code,code);if(!owned)throw Error('Host is not in probe-created class; no class was closed');
   await host.evaluate(()=>{window.__resultCardProbeSocket?.close();delete window.__resultCardProbeSocket;});for(const page of [host,student])if(page&&await page.evaluate(()=>!!document.querySelector('.demo-modal[open]'))){await foreground(page);await page.keyboard.press('Escape');}await foreground(host);await viewport(host,1366,768);if(await host.evaluate(()=>document.body.classList.contains('presenting')))await host.click('#presentation');await settlePage(host);await host.click('#end-class');await host.click('#confirm-end');await host.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.');if(joined)await student.waitForFunction(()=>document.querySelector('h1')?.textContent==='오늘 수업이 끝났어요.');check('only probe-created class closed',true);
  }catch(error){fatal||=error;report.failures.push({name:'probe cleanup',message:String(error.stack||error)});}
  try{report.sourceSHA256After=await snapshot();check('selected product and audit sources stayed frozen',JSON.stringify(report.sourceSHA256)===JSON.stringify(report.sourceSHA256After));}catch(error){fatal||=error;report.failures.push({name:'final source snapshot',message:String(error.stack||error)});}
  report.completed=new Date().toISOString();report.summary={states:report.states.length,checks:report.checks.length,failures:report.failures.length,screens:report.screens.length};await save();console.log(report.summary);
 }
 if(fatal)throw fatal;return report;
}

// Browser callback only; actual text-node Range fragments avoid span unions.
function resultGeometry({selector,reach=false}){
 const p=document.querySelector(selector),w=p?.querySelector('.demo-workspace');if(!p||!w)throw Error('Measured result surface missing');
 const plain=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}),rect=el=>plain(el.getBoundingClientRect());
 const port=el=>{const r=el.getBoundingClientRect();return {left:r.left+el.clientLeft,top:r.top+el.clientTop,right:r.left+el.clientLeft+el.clientWidth,bottom:r.top+el.clientTop+el.clientHeight};};
 const css=el=>getComputedStyle(el),inside=(r,b)=>r.left>=b.left-1.5&&r.right<=b.right+1.5&&r.top>=b.top-1.5&&r.bottom<=b.bottom+1.5;
 const chain=[];for(let el=w;el;el=el.parentElement)chain.push(el);
 const bounds=()=>{let b={left:0,top:0,right:innerWidth,bottom:innerHeight};for(const el of chain){const s=css(el),r=port(el);if(['auto','scroll','hidden','clip'].includes(s.overflowX)){b.left=Math.max(b.left,r.left);b.right=Math.min(b.right,r.right);}if(['auto','scroll','hidden','clip'].includes(s.overflowY)){b.top=Math.max(b.top,r.top);b.bottom=Math.min(b.bottom,r.bottom);}}return b;};
 const style=el=>{const s=css(el);return {fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight,whiteSpace:s.whiteSpace,overflowX:s.overflowX,overflowY:s.overflowY,gridTemplateColumns:s.gridTemplateColumns,paddingLeft:s.paddingLeft,paddingRight:s.paddingRight};};
 const workspacePort=port(w),paintPort=bounds(),range=document.createRange(),canY=['auto','scroll'].includes(css(w).overflowY)&&w.scrollHeight>w.clientHeight+1;
 const refs=[],cards=[...p.querySelectorAll('.demo-results article')].map((article,index)=>{
  const label=article.querySelector('strong'),walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT),fragments=[];let node,nodeIndex=0;
  while(node=walker.nextNode()){
   if(!node.data.trim())continue;range.selectNodeContents(node);
   [...range.getClientRects()].forEach((r,fragmentIndex)=>{
    if(r.width<=.1||r.height<=.1)return;
    const overlapX=Math.min(r.right,paintPort.right)-Math.max(r.left,paintPort.left),overlapY=Math.min(r.bottom,paintPort.bottom)-Math.max(r.top,paintPort.top);
    const placement=inside(r,paintPort)?'fully-visible':r.top>=workspacePort.bottom-1.5&&canY&&r.left>=paintPort.left-1.5&&r.right<=paintPort.right+1.5?'below-workspace':overlapX>.1&&overlapY>.1?'partially-clipped':'outside-visible-port';
    fragments.push({nodeIndex,fragmentIndex,text:node.data,bounds:plain(r),placement,clipPx:{left:Math.max(0,paintPort.left-r.left),right:Math.max(0,r.right-paintPort.right),top:Math.max(0,paintPort.top-r.top),bottom:Math.max(0,r.bottom-paintPort.bottom)}});refs.push({node,fragmentIndex,card:index,text:node.data});
   });nodeIndex++;
  }
  const r=rect(article);return {index,text:label.textContent,nativeVisible:label.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),card:r,style:style(label),badgeStyle:style(article.querySelector('small')||article.querySelector('span')),fragments,outsideCardPx:Math.max(0,...fragments.flatMap(f=>[r.left-f.bounds.left,f.bounds.right-r.right]))};
 });
 const outer=p.closest('.demo-modal')||document.querySelector('.slide-scroll'),x=Math.ceil(paintPort.left),y=Math.ceil(paintPort.top),right=Math.floor(paintPort.right),bottom=Math.floor(paintPort.bottom);
 const result={viewport:{width:innerWidth,height:innerHeight},compact:p.dataset.compact,stage:p.dataset.stage,playing:p.dataset.playing,workspace:{bounds:rect(w),port:workspacePort,paintPort,style:style(w),scrollTop:w.scrollTop,scrollLeft:w.scrollLeft,clientWidth:w.clientWidth,clientHeight:w.clientHeight,scrollWidth:w.scrollWidth,scrollHeight:w.scrollHeight,maxX:w.scrollWidth-w.clientWidth,maxY:w.scrollHeight-w.clientHeight},gridStyle:style(p.querySelector('.demo-results')),outer:{bounds:rect(outer),scrollTop:outer.scrollTop,maxX:outer.scrollWidth-outer.clientWidth,maxY:outer.scrollHeight-outer.clientHeight},cards,clip:right>x&&bottom>y?{x,y,width:right-x,height:bottom-y,scale:1}:null};
 if(reach){
  const saved=new Map(chain.map(el=>[el,{top:el.scrollTop,left:el.scrollLeft}]));result.reachability=[];
  try{for(const ref of refs){
   for(const [el,value] of saved){el.scrollTop=value.top;el.scrollLeft=value.left;}
   range.selectNodeContents(ref.node);
   for(const el of chain){const s=css(el),r=[...range.getClientRects()][ref.fragmentIndex];if(!r)break;const b=port(el);if(['auto','scroll'].includes(s.overflowY)&&el.scrollHeight>el.clientHeight+1)el.scrollTop+=(r.top+r.bottom-b.top-b.bottom)/2;if(['auto','scroll'].includes(s.overflowX)&&el.scrollWidth>el.clientWidth+1)el.scrollLeft+=(r.left+r.right-b.left-b.right)/2;}
   const r=[...range.getClientRects()][ref.fragmentIndex],b=bounds(),full=!!r&&inside(r,b),hit=full?document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2):null,owner=ref.node.parentElement;
   result.reachability.push({card:ref.card,text:ref.text,fragmentIndex:ref.fragmentIndex,full,hit:!!hit&&(hit===owner||owner.contains(hit)||hit.contains(owner)),bounds:r?plain(r):null,paintPort:b,blockedBy:hit?.id||hit?.className||hit?.tagName||null});
  }}finally{for(const [el,value] of saved){el.scrollTop=value.top;el.scrollLeft=value.left;}}
 }
 return result;
}
