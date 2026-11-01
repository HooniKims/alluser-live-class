import {wowFrameGeometry} from './wow-geometry.mjs';
const memes=[[6,'compare'],[12,'autonomy'],[14,'sort'],[19,'watch'],[20,'rules'],[26,'findings'],[29,'skill'],[31,'revision']];
const wowScenes=[[1,'hero'],[5,'secretary'],[9,'anatomy'],[24,'assembly'],[32,'reuse'],[36,'journey'],[37,'finale']];
const defaultConfigurations=[...[ [1366,768],[760,860],[390,844] ].flatMap(([width,height])=>['light','dark'].flatMap(theme=>['host','student','presentation'].map(role=>({width,height,theme,role})))),...['light','dark'].map(theme=>({width:1920,height:1080,theme,role:'presentation'}))];
const defectCount=a=>a.failures.length+a.clipped.length+a.imageErrors.length+(a.occluded?.length||0)+a.contrast.filter(x=>!x.gradient).length;
const failureCount=a=>Array.isArray(a)?a.length:Array.isArray(a?.failures)?a.failures.length:1;

// Browser callback: use the intrinsic image ratio inside its content box.
// Letterboxing, borders, padding, scrollbars and clipped/offscreen portions do
// not count toward the 40% requirement.
export function measureMemePaint(id){
 const wrapper=document.querySelector(`[data-meme-id="${id}"]`),img=wrapper?.querySelector('[data-meme-image]'),caption=wrapper?.querySelector('[data-meme-caption]'),concept=wrapper?.querySelector('[data-meme-concept]'),scroll=document.querySelector('.slide-scroll');
 if(!wrapper||!img||!caption||!concept||!scroll)return {missing:true,id};
 const rectangle=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.right-r.left,height:r.bottom-r.top});
 const intersect=(a,b)=>{const left=Math.max(a.left,b.left),top=Math.max(a.top,b.top),right=Math.max(left,Math.min(a.right,b.right)),bottom=Math.max(top,Math.min(a.bottom,b.bottom));return {left,top,right,bottom,width:right-left,height:bottom-top};};
 const number=value=>parseFloat(value)||0,visible=el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
 const opacity=el=>{let value=1;for(let p=el;p;p=p.parentElement)value*=number(getComputedStyle(p).opacity);return value;};
 const sr=scroll.getBoundingClientRect(),ss=getComputedStyle(scroll);
 const scrollport={left:sr.left+scroll.clientLeft+number(ss.paddingLeft),top:sr.top+scroll.clientTop+number(ss.paddingTop),right:sr.left+scroll.clientLeft+scroll.clientWidth-number(ss.paddingRight),bottom:sr.top+scroll.clientTop+scroll.clientHeight-number(ss.paddingBottom)};
 let usable=intersect(scrollport,{left:0,top:0,right:innerWidth,bottom:innerHeight});
 for(let parent=scroll.parentElement;parent;parent=parent.parentElement){
  const style=getComputedStyle(parent),r=parent.getBoundingClientRect();
  const clippedX=['auto','scroll','hidden','clip'].includes(style.overflowX),clippedY=['auto','scroll','hidden','clip'].includes(style.overflowY);
  if(clippedX||clippedY)usable=intersect(usable,{left:clippedX?r.left:-Infinity,right:clippedX?r.right:Infinity,top:clippedY?r.top:-Infinity,bottom:clippedY?r.bottom:Infinity});
 }
 const style=getComputedStyle(img),box=img.getBoundingClientRect();
 const scaleX=img.offsetWidth?box.width/img.offsetWidth:1,scaleY=img.offsetHeight?box.height/img.offsetHeight:1;
 const left=box.left+(number(style.borderLeftWidth)+number(style.paddingLeft))*scaleX,top=box.top+(number(style.borderTopWidth)+number(style.paddingTop))*scaleY;
 const width=Math.max(0,box.width-(number(style.borderLeftWidth)+number(style.borderRightWidth)+number(style.paddingLeft)+number(style.paddingRight))*scaleX),height=Math.max(0,box.height-(number(style.borderTopWidth)+number(style.borderBottomWidth)+number(style.paddingTop)+number(style.paddingBottom))*scaleY);
 const naturalWidth=img.naturalWidth,naturalHeight=img.naturalHeight,hasIntrinsic=naturalWidth>0&&naturalHeight>0;
 const contain=hasIntrinsic?Math.min(width/scaleX/naturalWidth,height/scaleY/naturalHeight):0,cover=hasIntrinsic?Math.max(width/scaleX/naturalWidth,height/scaleY/naturalHeight):0;
 const fitSupported=['contain','cover','fill','none','scale-down'].includes(style.objectFit);
 const fit=style.objectFit==='cover'?cover:style.objectFit==='none'?1:style.objectFit==='scale-down'?Math.min(1,contain):contain;
 const paintedWidth=fitSupported&&hasIntrinsic?(style.objectFit==='fill'?width:naturalWidth*fit*scaleX):0,paintedHeight=fitSupported&&hasIntrinsic?(style.objectFit==='fill'?height:naturalHeight*fit*scaleY):0;
 const position=style.objectPosition.trim().split(/\s+/),offset=(token,space,axis)=>{
  if(token==='center')return space/2;if(token===(axis==='x'?'left':'top'))return 0;if(token===(axis==='x'?'right':'bottom'))return space;
  if(/^-?[\d.]+%$/.test(token))return space*parseFloat(token)/100;
  if(/^-?[\d.]+px$/.test(token))return parseFloat(token)*(axis==='x'?scaleX:scaleY);
  return null;
 };
 const x=offset(position[0],width-paintedWidth,'x'),y=offset(position[1]||'50%',height-paintedHeight,'y');
 const positionSupported=position.length<=2&&x!==null&&y!==null;
 const renderedObject={left:left+(x??0),top:top+(y??0),right:left+(x??0)+paintedWidth,bottom:top+(y??0)+paintedHeight};
 const contentBox={left,top,right:left+width,bottom:top+height};
 // Cover/none can extend the image beyond its content box. Replaced image
 // pixels outside that box are not painted; normal cover cropping is not an
 // offscreen-image failure and is excluded from visibleFraction's denominator.
 const painted=intersect(renderedObject,contentBox);
 let onScreen=intersect(painted,usable);
 for(let parent=img.parentElement;parent&&parent!==scroll;parent=parent.parentElement){
  const cs=getComputedStyle(parent),r=parent.getBoundingClientRect();
  const clippedX=['auto','scroll','hidden','clip'].includes(cs.overflowX),clippedY=['auto','scroll','hidden','clip'].includes(cs.overflowY);
  if(clippedX||clippedY)onScreen=intersect(onScreen,{left:clippedX?r.left:-Infinity,right:clippedX?r.right:Infinity,top:clippedY?r.top:-Infinity,bottom:clippedY?r.bottom:Infinity});
 }
 const conceptBounds=concept.getBoundingClientRect(),conceptOnScreen=intersect(conceptBounds,usable);
 const captionStyles=[],walker=document.createTreeWalker(caption,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){const node=walker.currentNode;if(!node.textContent.trim()||!visible(node.parentElement))continue;const cs=getComputedStyle(node.parentElement);captionStyles.push({text:node.textContent.trim(),fontSize:number(cs.fontSize),fontWeight:cs.fontWeight==='bold'?700:Number(cs.fontWeight)||400});}
 const cap=caption.getBoundingClientRect(),capVisible=intersect(cap,usable),area=onScreen.width*onScreen.height,usableArea=usable.width*usable.height,paintedArea=painted.width*painted.height,viewportArea=innerWidth*innerHeight;
 // The sibling scroll hint can paint a gradient over text that is geometrically
 // inside the scrollport. Its complete painted block must stay clear of the caption.
 const cue=scroll.closest('.slide-frame')?.querySelector('.scroll-cue'),cueVisible=!!cue&&visible(cue)&&opacity(cue)>0;
 const cueBounds=cueVisible?cue.getBoundingClientRect():null,cueOverlap=cueBounds?intersect(capVisible,intersect(cueBounds,usable)):null;
 const captionWithinScrollport=capVisible.width>=cap.width-1&&capVisible.height>=cap.height-1;
 const captionUnoccluded=!cueOverlap||cueOverlap.width<=1||cueOverlap.height<=1;
 const scrollCue={visible:cueVisible,bounds:cueBounds?rectangle(cueBounds):null,captionOverlap:cueOverlap?rectangle(cueOverlap):null,overlapArea:cueOverlap?cueOverlap.width*cueOverlap.height:0};
 return {id,state:wrapper.dataset.memeState,missing:false,scrollTop:scroll.scrollTop,scrollLeft:scroll.scrollLeft,viewport:{width:innerWidth,height:innerHeight},imageLoaded:img.complete&&hasIntrinsic,imageVisible:visible(img),imageOpacity:opacity(img),objectFit:style.objectFit,fitSupported,objectPosition:style.objectPosition,positionSupported,naturalWidth,naturalHeight,usable:rectangle(usable),contentBox:rectangle(contentBox),renderedObject:rectangle(renderedObject),painted:rectangle(painted),onScreen:rectangle(onScreen),paintedArea,visibleArea:area,usableArea,viewportArea,viewportAreaFraction:viewportArea?area/viewportArea:0,visibleFraction:paintedArea?area/paintedArea:0,areaFraction:usableArea?area/usableArea:0,captionVisible:visible(caption)&&capVisible.width>0&&capVisible.height>0,captionFullyVisible:captionWithinScrollport&&captionUnoccluded,captionBounds:rectangle(cap),captionWithinScrollport,captionUnoccluded,scrollCue,captionStyles,conceptVisible:visible(concept),conceptBounds:rectangle(conceptBounds),conceptOnScreen:rectangle(conceptOnScreen)};
}

async function presentation(host,enabled){if(await host.evaluate(()=>document.body.classList.contains('presenting'))!==enabled)await host.click('#presentation');}

async function auditVisualState(context,page,record,perform=operation=>operation()){
 const {stable,layoutAudit,typographyAudit,firstScreenAudit,check}=context;
 const stability=await perform(()=>stable(page)),layout=await perform(()=>page.evaluate(layoutAudit)),typography=typographyAudit?await perform(()=>page.evaluate(typographyAudit)):{failures:[{kind:'missing typographyAudit callback'}]};
 check('visual state layout',defectCount(layout)===0,{...record,defects:defectCount(layout)});
 check('visual state typography',failureCount(typography)===0,{...record,typography});
 let firstScreen;
 if(record.phase==='concept'&&record.role==='student'&&record.width===1366&&record.height===768){
  firstScreen=firstScreenAudit?await perform(()=>page.evaluate(firstScreenAudit,record)):{applies:false,failures:[{kind:'missing firstScreenAudit callback'}]};
  check('meme concept fits first participant screen',firstScreen.applies===true&&failureCount(firstScreen)===0,{...record,firstScreen});
 }
 return {stability,...layout,typography,...(firstScreen?{firstScreen}:{})};
}


// Read the actual scrollport and five native hit-test points. A button whose
// center barely crosses the port is not clickable even if it is CSS-visible.
export function measureMemeAction({id,action}){
 const button=document.querySelector(`[data-meme-id="${id}"] [data-meme-action="${action}"]`),scroll=document.querySelector('.slide-scroll');
 if(!button||!scroll)return {missing:true,id,action};
 const rectangle=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height});
 const r=button.getBoundingClientRect(),s=scroll.getBoundingClientRect(),port={left:Math.max(0,s.left+scroll.clientLeft),top:Math.max(0,s.top+scroll.clientTop),right:Math.min(innerWidth,s.left+scroll.clientLeft+scroll.clientWidth),bottom:Math.min(innerHeight,s.top+scroll.clientTop+scroll.clientHeight)};
 for(let p=scroll.parentElement;p;p=p.parentElement){const css=getComputedStyle(p),b=p.getBoundingClientRect();if(['auto','scroll','hidden','clip'].includes(css.overflowX)){port.left=Math.max(port.left,b.left+p.clientLeft);port.right=Math.min(port.right,b.left+p.clientLeft+p.clientWidth);}if(['auto','scroll','hidden','clip'].includes(css.overflowY)){port.top=Math.max(port.top,b.top+p.clientTop);port.bottom=Math.min(port.bottom,b.top+p.clientTop+p.clientHeight);}}
 let opacity=1;for(let p=button;p;p=p.parentElement)opacity*=Number(getComputedStyle(p).opacity);
 const visible=button.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),inside=r.width>0&&r.height>0&&r.left>=port.left&&r.right<=port.right&&r.top>=port.top&&r.bottom<=port.bottom;
 const hits=r.width>0&&r.height>0?[[.5,.5],[.15,.15],[.85,.15],[.15,.85],[.85,.85]].map(([x,y])=>{const hit=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);return {x:r.left+r.width*x,y:r.top+r.height*y,clear:!!hit&&(hit===button||button.contains(hit)),element:hit?.tagName||null,className:typeof hit?.className==='string'?hit.className:null};}):[];
 return {missing:false,id,action,visible,opacity,disabled:button.disabled,button:rectangle(r),port,inside,hits,scroll:{top:scroll.scrollTop,left:scroll.scrollLeft,maxY:scroll.scrollHeight-scroll.clientHeight,maxX:scroll.scrollWidth-scroll.clientWidth},ready:visible&&opacity>=.99&&!button.disabled&&inside&&hits.length===5&&hits.every(point=>point.clear)};
}

async function clickMemeAction(context,page,identity){
 const {foreground,check,report,save}=context,deadline=Date.now()+8000,record={...identity,page:page.label,samples:[],wheels:[],nativeClicks:0};
 (report.memeActions||=[]).push(record);
 const guard=()=>{if(Date.now()>=deadline)throw Error('Meme button did not become natively clickable within eight seconds');};
 try{
  while(true){
   guard();await foreground(page);await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});guard();
   const state=await page.evaluate(measureMemeAction,identity);record.samples.push(state);guard();
   if(state.ready){
    record.ready=state;check('meme native action button is fully visible and unobscured',true,{...identity,page:page.label,scroll:state.scroll,wheels:record.wheels.length});
    // Exactly one ordinary native click. No force, DOM click, retry or keyboard fallback.
    await page.click(`[data-meme-id="${identity.id}"] [data-meme-action="${identity.action}"]`);record.nativeClicks=1;return record;
   }
   if(state.missing)throw Error('Expected meme action button is missing');
   if(state.visible&&!state.inside){
    const {button:b,port}=state;
    if(b.left<port.left||b.right>port.right||b.height>port.bottom-port.top)throw Error('Meme button cannot fit the actual scrollport');
    const delta=b.bottom>port.bottom?Math.min(360,Math.max(48,b.bottom-port.bottom+16)):b.top<port.top?-Math.min(360,Math.max(48,port.top-b.top+16)):0;
    if(!delta||record.wheels.length>=12)throw Error('Meme button remains outside its scrollport after bounded native scrolling');
    const x=port.left+Math.min(12,(port.right-port.left)/2),y=(port.top+port.bottom)/2;
    await page.mouse.move(x,y,{label:'짤 조작 버튼으로 스크롤'});await page.mouse.wheel(0,delta,{label:'짤 버튼을 화면 안으로 이동'});
    record.wheels.push({x,y,deltaY:delta,before:state.scroll,button:b,port});
   }
  }
 }catch(error){record.error=String(error.message||error);check('meme native action completes without fallback',false,{...identity,record});if(save)await save();throw error;}
}

export async function runMemeStates(context){
 const {host,student,move,viewport,media,foreground,stable,check,report,save}=context;
 report.memeLayouts ||= [];
 for(const config of context.configurations||defaultConfigurations){
  const {width,height,theme,role}=config,page=role==='student'?student:host;
  await foreground(page);await presentation(host,role==='presentation');await viewport(page,width,height);await media(page,theme,'reduce');
  check('visual scene viewport matches requested dimensions',await page.evaluate(({width,height})=>innerWidth===width&&innerHeight===height,{width,height}),config);
  for(const [slide,id] of memes){
   await move(slide-1);await stable(page,{entry:true});
   for(const phase of ['initial','concept','replay']){
    let actionEvidence=null,transitionBeforeReset=null,firstScreenReset=null;
    if(phase!=='initial'){
     const action=phase==='concept'?'reveal':'replay';actionEvidence=await clickMemeAction(context,page,{...config,slide,id,action});
     await page.waitForFunction(({id,state})=>document.querySelector(`[data-meme-id="${id}"]`)?.dataset.memeState===state,{id,state:phase==='concept'?'concept':'meme'},{timeout:5000});
     await stable(page);transitionBeforeReset=await page.evaluate(measureMemePaint,id);
     transitionBeforeReset.nextAction=await page.evaluate(measureMemeAction,{id,action:phase==='concept'?'replay':'reveal'});
     const transitioned=transitionBeforeReset.state===(phase==='concept'?'concept':'meme')&&(phase==='concept'?transitionBeforeReset.conceptVisible&&transitionBeforeReset.conceptOnScreen.width>0&&transitionBeforeReset.conceptOnScreen.height>0:transitionBeforeReset.imageLoaded&&transitionBeforeReset.imageVisible&&transitionBeforeReset.visibleArea>0&&transitionBeforeReset.captionVisible);
     check('meme transition paints its requested surface before first-screen reset',!transitionBeforeReset.missing&&transitioned,{...config,slide,id,phase,state:transitionBeforeReset});
     // Button access may require legitimate scrolling. First-screen evidence
     // must then start at the actual origin, never at the convenient click offset.
     firstScreenReset=await page.evaluate(()=>{const scroll=document.querySelector('.slide-scroll'),before={top:scroll.scrollTop,left:scroll.scrollLeft};scroll.scrollTo({top:0,left:0,behavior:'instant'});return {before,after:{top:scroll.scrollTop,left:scroll.scrollLeft}};});
     await stable(page);
    }
    const state=await page.evaluate(measureMemePaint,id),record={...config,slide,id,phase,actionEvidence,transitionBeforeReset,firstScreenReset};
    const expected=phase==='concept'?'concept':'meme';
    check('meme reveal and replay state',!state.missing&&Math.abs(state.scrollTop)<=1&&Math.abs(state.scrollLeft)<=1&&state.state===expected&&(phase==='concept'?state.conceptVisible:state.imageLoaded&&state.imageVisible&&state.captionVisible&&!state.conceptVisible),{...record,state});
    if(phase!=='concept'){
     check('meme image appears in the first screen',!state.missing&&state.imageLoaded&&state.imageVisible&&state.imageOpacity>=.99&&state.fitSupported&&state.positionSupported&&state.visibleArea>0&&state.captionVisible&&state.captionFullyVisible,{...record,state});
     if(width===1366&&height===768){
      check('desktop meme painted image covers forty percent',state.areaFraction>=.4&&state.visibleFraction>=.98,{...record,areaFraction:state.areaFraction,visibleFraction:state.visibleFraction,painted:state.painted,usable:state.usable});
      if(role==='student')check('primary participant meme paints forty percent of the whole viewport',state.viewportAreaFraction>=.4,{...record,viewportArea:state.viewportArea,visibleArea:state.visibleArea,viewportAreaFraction:state.viewportAreaFraction});
      check('desktop meme caption is large and bold',state.captionStyles?.length>0&&state.captionStyles.every(s=>s.fontWeight>=700&&s.fontSize>=24),{...record,styles:state.captionStyles});
     }
    }
    report.memeLayouts.push({...record,state,...await auditVisualState(context,page,record)});
   }
  }
  await presentation(host,false);if(save)await save();
 }
}

// Read progress without changing timelines. The capture's two observations
// must both lie inside its phase window; a late frame is never relabeled.

export async function runWowCaptures(context){
 const {host,student,move,viewport,media,foreground,stable,check,report,shot,save}=context;
 report.wowCaptures ||= [];report.wowLayouts ||= [];report.wowCaptureDiagnostics ||= [];
 const config={width:1366,height:768,theme:'light',role:'student'},page=student;
 await foreground(page);await presentation(host,false);await viewport(page,1366,768);await media(page,'light','no-preference');
 check('wow evidence uses primary participant viewport',await page.evaluate(()=>innerWidth===1366&&innerHeight===768),config);
 for(const [slide,id] of wowScenes){
  const started=Date.now(),deadline=started+20000;let expired=false,timer;
  const diagnostic={slide,id,started:new Date(started).toISOString(),samples:[]};report.wowCaptureDiagnostics.push(diagnostic);
  const guard=()=>{if(expired||Date.now()>=deadline)throw Error(`Wow capture deadline: ${id}`);};
  const step=async operation=>{guard();const value=await operation();guard();return value;};
  const work=async()=>{
   await step(()=>move(slide-1));await step(()=>page.waitForSelector(`[data-wow-id="${id}"]`,{state:'visible'}));await step(()=>stable(page,{entry:true}));
   const attempts=[];let frames=[];
   for(let attempt=1;attempt<=2;attempt++){
    await step(()=>page.click(`[data-wow-id="${id}"] [data-wow-action="replay"]`));
    const candidate=[];
    for(const [phase,min,max,final] of [['start',0,.18,false],['mid',.35,.65,false],['end',.99,1,true]]){
     const filename=`wow-${String(slide).padStart(2,'0')}-${id}-${phase}.jpg`;let observed=0;
     // A pending waitForFunction can stop paints in Ego. Each observation
     // therefore includes an actual CDP JPEG frame via the supplied shot()
     // helper. Reuse the phase path until a frame matches; no extra JPEGs remain.
     while(true){
      guard();const before=await step(()=>page.evaluate(wowFrameGeometry,{id}));
      const sample={attempt,phase,before,file:filename};diagnostic.samples.push(sample);
      const file=await step(()=>shot(page,filename));
      const after=await step(()=>page.evaluate(wowFrameGeometry,{id}));observed++;
      const matches=before&&after&&before.visible&&after.visible&&Number.isFinite(before.progress)&&Number.isFinite(after.progress)&&before.progress>=min&&after.progress<=max&&after.progress>=before.progress&&(!final||(before.state==='final'&&after.state==='final'))&&(final||(before.state==='playing'&&after.state==='playing'));
      const overshot=!!after&&Number.isFinite(after.progress)&&after.progress>max;
      Object.assign(sample,{after,matches:!!matches,overshot,elapsedMs:Date.now()-started});
      if(matches||overshot||!before||!after){
       candidate.push({...config,slide,id,phase,file:file||filename,attempt,before,after,matches:!!matches,overshot,observations:observed,window:[min,max]});break;
      }
     }
    }
    attempts.push(candidate.map(({file,...metadata})=>metadata));frames=candidate;
    if(candidate.every(frame=>frame.matches)||Date.now()+6000>=deadline)break;
   }
   for(const frame of frames){
    const geometryOk=frame.before?.geometry?.textNodes>0&&frame.after?.geometry?.textNodes>0&&frame.before.geometry.failures.length===0&&frame.after.geometry.failures.length===0;
    report.wowCaptures.push({...frame,attempts:attempts.length,geometryOk});
    check('wow screenshot lies in its real animation phase',frame.matches,frame);
    check('wow screenshot text stays inside its frame before and after capture',geometryOk,{...config,slide,id,phase:frame.phase,file:frame.file,before:frame.before?.geometry,after:frame.after?.geometry});
   }
   const record={...config,slide,id,phase:'wow final'};
   report.wowLayouts.push({...record,attempts,...await auditVisualState(context,page,record,step)});
   if([24,32].includes(slide)){
    await step(()=>page.click('.wow-open-demo'));
    await step(()=>page.waitForFunction(()=>document.querySelector('.demo-player')?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),undefined,{timeout:Math.max(1,deadline-Date.now())}));
    check('wow scene opens the legacy demo with a real button',true,{slide,id});
    await step(()=>page.click('.wow-back'));
    await step(()=>page.waitForFunction(id=>document.querySelector(`[data-wow-id="${id}"]`)?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&!document.querySelector('.demo-player')?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),id,{timeout:Math.max(1,deadline-Date.now())}));
    check('legacy demo returns to the wow scene with a real button',true,{slide,id});
   }
  };
  try{
   await Promise.race([work(),new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error(`Wow capture deadline: ${id}`));},Math.max(1,deadline-Date.now()));})]);
  }catch(error){
   expired=true;check('wow evidence collection completes within deadline',false,{...config,slide,id,message:String(error.message||error)});if(save)await save();throw error;
  }finally{clearTimeout(timer);}
  if(save)await save();
 }
 const geometryControl=await page.evaluate(wowFrameGeometry,{id:'finale',negativeControl:true});
 report.wowGeometryControl=geometryControl;
 check('wow geometry detects faded text outside a scrollable viewport',geometryControl.geometry?.failures.some(item=>item.kind==='wow-text-outside-first-screen'&&item.element==='ego-wow-geometry-control'&&item.opacity>0&&item.opacity<1),geometryControl);
 check('seven wow scenes retain three phase JPEGs each',report.wowCaptures.length===21&&new Set(report.wowCaptures.map(frame=>frame.file)).size===21,{frames:report.wowCaptures.length,files:report.wowCaptures.map(frame=>frame.file)});
}

export async function runVisualScenes(context){await runMemeStates(context);await runWowCaptures(context);}
