// PREPARE ONLY: import from an existing authenticated Ego TaskSpace.
// Does not create/close a classroom, page, or TaskSpace. No product mutation.
// Inject existing suite helpers, including scrollAudit (not yet in context).
export const defaultTranscriptConfigurations = [
 ...[{width:1366,height:768},{width:760,height:860},{width:390,height:844}].flatMap(size=>['light','dark'].flatMap(theme=>['host','student','presentation'].map(role=>({...size,theme,role})))),
 ...['light','dark'].map(theme=>({width:1920,height:1080,theme,role:'presentation'}))
];
const transcriptSelector='.scene-demo .demo-transcript';

// Range existence and native rendering are separate checks. Closed details can
// expose stale Range geometry while checkVisibility correctly rejects content.
export function transcriptSnapshot(){
 const player=document.querySelector('.scene-demo .demo-player'),details=player?.querySelector('.demo-transcript');
 if(!player||!details)return {missing:true};
 const data=JSON.parse(player.dataset.demo),summary=details.querySelector(':scope > summary'),items=[...details.querySelectorAll(':scope > ol > li')],prompts=[...details.querySelectorAll(':scope > p')];
 const measure=el=>{
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange();let node,textNodes=0,rangeFragments=0;
  while(node=walker.nextNode())if(node.data.trim()){textNodes++;range.selectNodeContents(node);rangeFragments+=[...range.getClientRects()].filter(r=>r.width>.1&&r.height>.1).length;}
  return {text:el.textContent,nativeVisible:el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),textNodes,rangeFragments};
 };
 return {missing:false,index:Number(document.querySelector('#slide')?.dataset.slide)-1,view:document.querySelector('#slide')?.dataset.demoView,open:details.open,summaryVisible:summary?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})||false,
  expected:{id:data.fields.id?.[0]||'',shots:data.fields.shot||[],prompt:data.fields.prompt?.[0]||''},
  actual:{items:items.map(measure),prompts:prompts.map(measure)},
  viewport:{width:innerWidth,height:innerHeight},
  slideScroll:((el)=>({top:el.scrollTop,left:el.scrollLeft,maxY:el.scrollHeight-el.clientHeight,maxX:el.scrollWidth-el.clientWidth}))(document.querySelector('.slide-scroll'))};
}

// Exercise each real text fragment, not merely a container's scrollbar. For
// intentional scroll containers use actual scroll offsets, then require every
// fragment to fit all clipping ancestors and the browser viewport. No text is
// exempted because it started below the viewport. Restore all offsets on exit.
export function transcriptReachability(){
 const details=document.querySelector('.scene-demo .demo-transcript'),failures=[],records=[],saved=new Map();
 if(!details?.open)return {failures:[{kind:'transcript-not-open'}],fragments:0,records};
 const style=el=>getComputedStyle(el),visible=el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
 const round=n=>Math.round(n*100)/100,plain=r=>({left:round(r.left),right:round(r.right),top:round(r.top),bottom:round(r.bottom),width:round(r.width),height:round(r.height)});
 const inside=(r,b)=>r.left>=b.left-1.5&&r.right<=b.right+1.5&&r.top>=b.top-1.5&&r.bottom<=b.bottom+1.5;
 const ancestors=el=>{const list=[];for(let p=el.parentElement;p;p=p.parentElement)list.push(p);return list;};
 const port=el=>{const r=el.getBoundingClientRect();return {left:r.left+el.clientLeft,top:r.top+el.clientTop,right:r.left+el.clientLeft+el.clientWidth,bottom:r.top+el.clientTop+el.clientHeight};};
 const elements=[...details.querySelectorAll(':scope > ol > li,:scope > p')],range=document.createRange();let fragmentCount=0;
 try{
  for(const [elementIndex,el] of elements.entries()){
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node,nodeIndex=0;
   while(node=walker.nextNode()){
    if(!node.data.trim())continue;
    const owner=node.parentElement,chain=ancestors(owner);range.selectNodeContents(node);
    const rectCount=[...range.getClientRects()].length;
    for(let fragmentIndex=0;fragmentIndex<rectCount;fragmentIndex++){
     let r=[...range.getClientRects()][fragmentIndex];if(!r||r.width<=.1||r.height<=.1)continue;
     fragmentCount++;
     for(const ancestor of chain){
      const s=style(ancestor),scrollX=['auto','scroll'].includes(s.overflowX)&&ancestor.scrollWidth>ancestor.clientWidth+1,scrollY=['auto','scroll'].includes(s.overflowY)&&ancestor.scrollHeight>ancestor.clientHeight+1;
      if(!scrollX&&!scrollY)continue;
      if(!saved.has(ancestor))saved.set(ancestor,{top:ancestor.scrollTop,left:ancestor.scrollLeft});
      r=[...range.getClientRects()][fragmentIndex];const b=port(ancestor);
      if(scrollX)ancestor.scrollLeft+=(r.left+r.right-b.left-b.right)/2;
      if(scrollY)ancestor.scrollTop+=(r.top+r.bottom-b.top-b.bottom)/2;
     }
     r=[...range.getClientRects()][fragmentIndex];
     let bounds={left:0,top:0,right:innerWidth,bottom:innerHeight};const clips=[];
     for(const ancestor of chain){
      const s=style(ancestor),b=port(ancestor),clipX=['auto','scroll','hidden','clip'].includes(s.overflowX),clipY=['auto','scroll','hidden','clip'].includes(s.overflowY);
      if(clipX){bounds.left=Math.max(bounds.left,b.left);bounds.right=Math.min(bounds.right,b.right);}
      if(clipY){bounds.top=Math.max(bounds.top,b.top);bounds.bottom=Math.min(bounds.bottom,b.bottom);}
      if(clipX||clipY)clips.push({element:ancestor.id||ancestor.className||ancestor.tagName,x:s.overflowX,y:s.overflowY});
     }
     const geometry=!!r&&inside(r,bounds),hit=geometry?document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2):null;
     const unoccluded=!!hit&&(hit===owner||owner.contains(hit)||hit.contains(owner));
     const result={elementIndex,nodeIndex,fragmentIndex,nativeVisible:visible(owner),reachable:geometry&&unoccluded&&visible(owner),rect:r?plain(r):null,bounds,blockedBy:hit?.id||hit?.className||hit?.tagName||null};
     records.push(result);if(!result.reachable)failures.push({kind:'transcript-fragment-unreachable',...result,clips,text:node.data.slice(0,120)});
    }
    nodeIndex++;
   }
  }
 }finally{for(const [el,position] of [...saved].reverse()){el.scrollTop=position.top;el.scrollLeft=position.left;}}
 return {fragments:fragmentCount,records,failures,scrollContainers:saved.size};
}


// Card containment is independent of outer/workspace scrolling. Compare actual
// text-node fragments with their own transformed card; do not clip the Range to
// a viewport or excuse a filename because its workspace can scroll horizontally.
export function resultFilenameContainment(){
 const player=document.querySelector('.scene-demo .demo-player'),results=player?.querySelector('.demo-results'),workspace=player?.querySelector('.demo-workspace');
 if(!player||!results)return {missing:true,cards:[],failures:[{kind:'missing-result-surface'}]};
 const data=JSON.parse(player.dataset.demo),expected=data.story?.outputs||[],elements=[...results.querySelectorAll(':scope > article')],failures=[],tolerancePx=1.5;
 const round=n=>Math.round(n*100)/100,visible=el=>!!el?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),number=x=>parseFloat(x)||0;
 const cards=elements.map((card,index)=>{
  const name=card.querySelector(':scope > strong'),r=card.getBoundingClientRect(),css=getComputedStyle(card);
  const layoutWidth=number(css.width)+(css.boxSizing==='border-box'?0:number(css.paddingLeft)+number(css.paddingRight)+number(css.borderLeftWidth)+number(css.borderRightWidth));
  const scaleX=layoutWidth>0?r.width/layoutWidth:0,border={left:r.left,right:r.right},content={left:r.left+(number(css.borderLeftWidth)+number(css.paddingLeft))*scaleX,right:r.right-(number(css.borderRightWidth)+number(css.paddingRight))*scaleX};
  const fragments=[],range=document.createRange();let textNodes=0;
  if(name){const walker=document.createTreeWalker(name,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode())if(node.data.length){
   textNodes++;range.selectNodeContents(node);
   for(const rect of range.getClientRects())if(rect.width>.1&&rect.height>.1)fragments.push({left:round(rect.left),right:round(rect.right),top:round(rect.top),bottom:round(rect.bottom),contentOutsideLeftPx:round(Math.max(0,content.left-rect.left)),contentOutsideRightPx:round(Math.max(0,rect.right-content.right)),borderOutsideLeftPx:round(Math.max(0,border.left-rect.left)),borderOutsideRightPx:round(Math.max(0,rect.right-border.right))});
  }}
  const geometryReady=scaleX>0&&content.right>content.left&&[border.left,border.right,content.left,content.right,...fragments.flatMap(f=>Object.values(f))].every(Number.isFinite);
  const maxContentOutsidePx=Math.max(0,...fragments.flatMap(f=>[f.contentOutsideLeftPx,f.contentOutsideRightPx])),maxBorderOutsidePx=Math.max(0,...fragments.flatMap(f=>[f.borderOutsideLeftPx,f.borderOutsideRightPx]));
  const record={index,expected:expected[index]??null,actual:name?.textContent??null,nativeVisible:visible(card)&&visible(name),geometryReady,textNodes,fragments,border:{left:round(border.left),right:round(border.right)},content:{left:round(content.left),right:round(content.right)},scaleX:round(scaleX),maxContentOutsidePx,maxBorderOutsidePx};
  if(!record.nativeVisible||!geometryReady||!textNodes||!fragments.length||record.actual!==record.expected||maxContentOutsidePx>tolerancePx||maxBorderOutsidePx>tolerancePx)failures.push({kind:'result-filename-outside-own-card-or-unmeasured',index,maxContentOutsidePx,maxBorderOutsidePx,nativeVisible:record.nativeVisible,geometryReady,exactText:record.actual===record.expected});
  return record;
 });
 const final=matchMedia('(prefers-reduced-motion:reduce)').matches&&player.dataset.stage==='result'&&player.dataset.playing==='false'&&Number(player.dataset.position)===Number(player.dataset.duration);
 if(!final||expected.length!==3||cards.length!==3||!visible(results))failures.push({kind:'expected-three-visible-reduced-final-result-cards',final,expected:expected.length,actual:cards.length,resultsVisible:visible(results)});
 return {missing:false,final,id:data.fields.id?.[0],expected,cards,failures,tolerancePx,workspaceScroll:workspace?{left:workspace.scrollLeft,top:workspace.scrollTop,maxX:workspace.scrollWidth-workspace.clientWidth,maxY:workspace.scrollHeight-workspace.clientHeight}:null};
}

export async function runTranscriptChecks(context){
 const host=context.host||context.pages?.host||context.pages?.[0],student=context.student||context.pages?.student||context.pages?.[1];
 const {move,openDemo,viewport,media,foreground,stable,check,report,layoutAudit,typographyAudit,scrollAudit}=context;
 for(const [name,value] of Object.entries({host,student,move,openDemo,viewport,media,foreground,stable,check,report,layoutAudit,typographyAudit,scrollAudit}))if(!value)throw Error('Transcript context missing '+name);
 // An explicitly supplied subset is labelled targeted; the default/full suite
// path must preserve all 20 matrix configurations and both authored demos.
 const configs=context.transcriptConfigurations||(context.configurations?.length===20?context.configurations:defaultTranscriptConfigurations);
 const expectedKeys=new Set(defaultTranscriptConfigurations.map(c=>`${c.role}:${c.width}x${c.height}:${c.theme}`));
 const keys=configs.map(c=>`${c.role}:${c.width}x${c.height}:${c.theme}`),fullMatrix=keys.length===20&&new Set(keys).size===20&&keys.every(k=>expectedKeys.has(k));
 if(!context.transcriptConfigurations&&!fullMatrix)throw Error('Transcript full run requires the existing 20 configurations');
 report.transcripts ||= [];const firstRecord=report.transcripts.length,startChecks=report.checks?.length||0;
 const layoutDefects=a=>a.failures.length+a.clipped.length+a.imageErrors.length+(a.occluded?.length||0)+a.contrast.filter(x=>!x.gradient).length;
 const toggle=async(page,open)=>{
  await foreground(page);const before=await page.evaluate(()=>document.querySelector('.scene-demo .demo-transcript')?.open);
  if(before===undefined)throw Error('Expected transcript is missing');
  const evidence={page:page.label,before,requestedOpen:open,clicked:false};
  (report.transcriptToggles||=[]).push(evidence);
  if(before!==open){
   // Native visibility does not mean the summary is inside the viewport.
   // Scroll the real control into its scrollport, then use the original native
   // click; never set details.open or remove/hide any measured content.
   evidence.scroll=await page.evaluate(()=>{
    const summary=document.querySelector('.scene-demo .demo-transcript > summary'),scroll=document.querySelector('.slide-scroll');
    if(!summary||!scroll)throw Error('Expected transcript summary/scrollport is missing');
    const before={top:scroll.scrollTop,left:scroll.scrollLeft};
    summary.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    return {before,after:{top:scroll.scrollTop,left:scroll.scrollLeft}};
   });
   await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});await stable(page);
   evidence.target=await page.evaluate(()=>{
    const summary=document.querySelector('.scene-demo .demo-transcript > summary'),scroll=document.querySelector('.slide-scroll');
    const r=summary.getBoundingClientRect(),s=scroll.getBoundingClientRect(),port={left:Math.max(0,s.left+scroll.clientLeft),top:Math.max(0,s.top+scroll.clientTop),right:Math.min(innerWidth,s.left+scroll.clientLeft+scroll.clientWidth),bottom:Math.min(innerHeight,s.top+scroll.clientTop+scroll.clientHeight)};
    const inside=r.width>0&&r.height>0&&r.left>=port.left-1&&r.right<=port.right+1&&r.top>=port.top-1&&r.bottom<=port.bottom+1;
    const hit=inside?document.elementFromPoint(r.left+r.width/2,r.top+r.height/2):null,nativeVisible=summary.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
    return {nativeVisible,inside,ready:nativeVisible&&inside&&!!hit&&(hit===summary||summary.contains(hit)),rect:{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height},port,blockedBy:hit?.id||hit?.className||hit?.tagName||null,scrollTop:scroll.scrollTop};
   });
   if(!evidence.target.ready)throw Error('Transcript summary is not ready for a native click: '+JSON.stringify(evidence));
   await page.click(transcriptSelector+' > summary');evidence.clicked=true;
  }
  await page.waitForFunction(open=>document.querySelector('.scene-demo .demo-transcript')?.open===open,open,{timeout:8000});await stable(page);
  evidence.after=await page.evaluate(()=>document.querySelector('.scene-demo .demo-transcript').open);return evidence;
 };
 const waitSharedSurface=async(page,index,detail)=>{
  const deadline=Date.now()+8000;let state,frames=0;
  do{
   await foreground(page);await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});frames++;
   state=await page.evaluate(()=>{
    const player=document.querySelector('.scene-demo .demo-player'),view=player?.querySelector('.demo-viewport'),scroll=document.querySelector('.slide-scroll'),r=view?.getBoundingClientRect(),b=scroll?.getBoundingClientRect();
    const nativeVisible=!!player?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&!!view?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
    const painted=nativeVisible&&r.width>0&&r.height>0&&r.right>Math.max(0,b.left)&&r.left<Math.min(innerWidth,b.right)&&r.bottom>Math.max(0,b.top)&&r.top<Math.min(innerHeight,b.bottom);
    return {index:Number(document.querySelector('#slide')?.dataset.slide)-1,view:document.querySelector('#slide')?.dataset.demoView,nativeVisible,painted,following:document.querySelector('#follow')?.getAttribute('aria-pressed'),connected:document.querySelector('#connection')?.textContent==='연결됨'};
   });
   if(state.index===index&&state.view==='demo'&&state.nativeVisible&&state.painted&&state.connected){check('host-only opener exposes the measured shared demo surface',true,{...detail,page:page.label,frames,state});return {frames,state};}
  }while(Date.now()<deadline);
  check('host-only opener exposes the measured shared demo surface',false,{...detail,page:page.label,frames,state});throw Error('Transcript shared surface deadline: '+JSON.stringify({page:page.label,detail,state}));
 };
 const originalPresentation=await host.evaluate(()=>document.body.classList.contains('presenting'));
 try{
  for(const config of configs){
   const {width,height,theme,role}=config,page=role==='student'?student:host;
   for(const p of [host,student]){await viewport(p,width,height);await media(p,theme,'reduce');}
   await foreground(host);const presenting=await host.evaluate(()=>document.body.classList.contains('presenting'));
   if(presenting!==(role==='presentation'))await host.click('#presentation');
   for(const [index,id] of [[23,'practice1'],[31,'practice3b']]){
    const detail={...config,slide:index+1,id},record={...detail,mode:'reduce'};report.transcripts.push(record);
    await move(index);await openDemo(host);record.handoff=await waitSharedSurface(page,index,detail);await foreground(page);await stable(page);
    const initial=await page.evaluate(transcriptSnapshot);
    check('transcript uses the required viewport and authored demo',initial.viewport?.width===width&&initial.viewport?.height===height&&initial.expected?.id===id&&initial.index===index&&initial.view==='demo',{...detail,state:initial});
    // A fresh slide starts collapsed. If a targeted caller reused an open
    // state, return it to closed using its actual summary before testing.
    if(initial.open)record.resetToggle=await toggle(page,false);
    record.closedBefore=await page.evaluate(transcriptSnapshot);
    check('collapsed transcript keeps only its summary rendered',!record.closedBefore.open&&record.closedBefore.summaryVisible&&[...record.closedBefore.actual.items,...record.closedBefore.actual.prompts].every(x=>!x.nativeVisible),detail);
    record.resultFilenames=await page.evaluate(resultFilenameContainment);
    check('reduced final result filenames remain inside their own cards',!record.resultFilenames.missing&&record.resultFilenames.final&&record.resultFilenames.cards.length===3&&record.resultFilenames.failures.length===0,{...detail,resultFilenames:record.resultFilenames});
    try{
     record.openToggle=await toggle(page,true);record.open=await page.evaluate(transcriptSnapshot);
     const {expected,actual}=record.open;
     check('actual summary click opens all authored transcript content',record.open.open&&record.open.summaryVisible&&actual.items.length===expected.shots.length&&actual.items.every((item,i)=>item.text===expected.shots[i])&&actual.prompts.length===1&&actual.prompts[0].text===expected.prompt&&expected.shots.length>0&&expected.prompt.length>0,{...detail,expected,actual});
     const selectors=actual.items.map((_,i)=>`${transcriptSelector} > ol > li:nth-child(${i+1})`).concat(`${transcriptSelector} > p`);
     // Ego accepts arguments with a function callback, not a string expression.
     // Keep each authored block in its own bounded call and retain its exact
     // selector/coverage evidence; never skip a block after a collector error.
     record.contentTypography=[];
     for(const selector of selectors){
      const typography=await page.evaluate(typographyAudit,{rootSelector:selector,includeCoverage:true});
      record.contentTypography.push({selector,...typography});
     }
     const content=[...actual.items,...actual.prompts];
     check('every expanded shot and prompt is natively visible and Range-measured',content.every(x=>x.nativeVisible&&x.textNodes>0&&x.rangeFragments>0)&&record.contentTypography.length===content.length&&record.contentTypography.every(x=>x.tokensMeasured>0&&x.textNodes>0),{...detail,content,coverage:record.contentTypography});
     record.layout=await page.evaluate(layoutAudit);record.typography=await page.evaluate(typographyAudit);
     check('expanded transcript preserves layout and whole words',layoutDefects(record.layout)===0&&record.typography.failures.length===0&&record.contentTypography.every(x=>x.failures.length===0),{...detail,audit:record.layout,typography:record.typography,contentTypography:record.contentTypography});
     record.scrolls=await page.evaluate(scrollAudit);record.reachability=await page.evaluate(transcriptReachability);
     check('every transcript text fragment is reachable through permitted scrolling',record.scrolls.every(x=>x.reachable)&&record.reachability.fragments>0&&record.reachability.failures.length===0,{...detail,scrolls:record.scrolls,reachability:record.reachability});
     // Native wheel input complements geometric offset probes on every state
     // that actually needs outer scrolling, including full-HD presentation.
     const wheel=await page.evaluate(()=>{const el=document.querySelector('.slide-scroll'),r=el.getBoundingClientRect();return {savedTop:el.scrollTop,max:el.scrollHeight-el.clientHeight,x:r.left+Math.min(12,r.width/2),y:Math.max(1,Math.min(innerHeight-1,r.top+r.height/2))};});
     if(wheel.max>2){
      try{
       await page.evaluate(()=>{document.querySelector('.slide-scroll').scrollTop=0;});
       await page.mouse.move(wheel.x,wheel.y,{label:'시연 원문 스크롤 확인'});await page.mouse.wheel(0,360,{label:'시연 원문 아래로 이동'});
       await page.waitForFunction(()=>document.querySelector('.slide-scroll').scrollTop>1,undefined,{timeout:3000});
       record.wheel={...wheel,after:await page.evaluate(()=>document.querySelector('.slide-scroll').scrollTop)};
       check('expanded transcript supports native wheel scrolling',record.wheel.after>1,{...detail,...record.wheel});
      }finally{await page.evaluate(top=>{document.querySelector('.slide-scroll').scrollTop=top;},wheel.savedTop);await stable(page);}
     }else{record.wheel={...wheel,needed:false};check('expanded transcript fits without outer scrolling',wheel.max<=2,{...detail,...record.wheel});}
    }finally{
     record.closeToggle=await toggle(page,false);record.closedAfter=await page.evaluate(transcriptSnapshot);
     check('actual summary click restores collapsed native visibility',!record.closedAfter.open&&record.closedAfter.summaryVisible&&[...record.closedAfter.actual.items,...record.closedAfter.actual.prompts].every(x=>!x.nativeVisible),detail);
     await page.evaluate(({top,left})=>{const el=document.querySelector('.slide-scroll');el.scrollTop=top;el.scrollLeft=left;},initial.slideScroll);
    }
    if(context.save)await context.save();
   }
  }
 }finally{
  await foreground(host);if(await host.evaluate(()=>document.body.classList.contains('presenting'))!==originalPresentation)await host.click('#presentation');
 }
 const added=report.transcripts.slice(firstRecord);
 report.transcriptSummary={mode:fullMatrix?'full':'targeted',configurations:configs.length,cases:added.length,expectedCases:configs.length*2,contentBlocks:added.reduce((n,r)=>n+(r.contentTypography?.length||0),0),rangeFragments:added.reduce((n,r)=>n+(r.reachability?.fragments||0),0),checksAdded:(report.checks?.length||0)-startChecks};
 check('transcript matrix covers both authored demos for every requested configuration',added.length===configs.length*2&&configs.every(c=>[24,32].every(slide=>added.some(r=>r.slide===slide&&r.role===c.role&&r.width===c.width&&r.height===c.height&&r.theme===c.theme))),report.transcriptSummary);
 report.transcriptSummary.checksAdded=(report.checks?.length||0)-startChecks;
 if(context.save)await context.save();return report.transcriptSummary;
}
