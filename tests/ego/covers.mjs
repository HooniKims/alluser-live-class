const covers=[{slide:1,kind:'hero',words:5},{slide:2,kind:'chapter',words:2},{slide:16,kind:'chapter',words:3},{slide:22,kind:'chapter',words:3}];
const configurations=[{role:'student',width:1366,height:768},{role:'presentation',width:1920,height:1080}].flatMap(size=>['light','dark'].map(theme=>({...size,theme})));

// Actual replaced-image pixels, after object-fit and ancestor clipping. The
// Record both the usable slide-scroll area and the whole browser viewport.
// A wide box containing a small letterboxed image cannot satisfy this oracle.
export function measureCoverPaint(kind){
 const scene=document.querySelector(`.scene-${kind}`),img=scene?.querySelector(kind==='hero'?'.studio-image':'.chapter-art'),scroll=document.querySelector('.slide-scroll');
 if(!img||!scroll)return {missing:true,kind};
 const styles=new WeakMap(),style=el=>{if(!styles.has(el))styles.set(el,getComputedStyle(el));return styles.get(el);},n=value=>parseFloat(value)||0;
 const rect=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.right-r.left,height:r.bottom-r.top});
 const intersect=(a,b)=>{const left=Math.max(a.left,b.left),top=Math.max(a.top,b.top),right=Math.max(left,Math.min(a.right,b.right)),bottom=Math.max(top,Math.min(a.bottom,b.bottom));return {left,top,right,bottom};};
 const area=r=>Math.max(0,r.right-r.left)*Math.max(0,r.bottom-r.top);
 const client=el=>{const r=el.getBoundingClientRect(),sx=el.offsetWidth?r.width/el.offsetWidth:1,sy=el.offsetHeight?r.height/el.offsetHeight:1;return {left:r.left+el.clientLeft*sx,top:r.top+el.clientTop*sy,right:r.left+(el.clientLeft+el.clientWidth)*sx,bottom:r.top+(el.clientTop+el.clientHeight)*sy};};
 const unsupportedClips=[],clip=(box,el)=>{
  const s=style(el),b=client(el),x=['auto','scroll','hidden','clip'].includes(s.overflowX),y=['auto','scroll','hidden','clip'].includes(s.overflowY);
  if(s.clipPath!=='none')unsupportedClips.push({element:el.id||el.className,clipPath:s.clipPath});
  return x||y?intersect(box,{left:x?b.left:-Infinity,right:x?b.right:Infinity,top:y?b.top:-Infinity,bottom:y?b.bottom:Infinity}):box;
 };
 let usable=intersect(client(scroll),{left:0,top:0,right:innerWidth,bottom:innerHeight});
 for(let p=scroll.parentElement;p;p=p.parentElement)usable=clip(usable,p);
 const s=style(img),b=img.getBoundingClientRect(),sx=img.offsetWidth?b.width/img.offsetWidth:1,sy=img.offsetHeight?b.height/img.offsetHeight:1;
 const left=b.left+(n(s.borderLeftWidth)+n(s.paddingLeft))*sx,top=b.top+(n(s.borderTopWidth)+n(s.paddingTop))*sy;
 const width=Math.max(0,b.width-(n(s.borderLeftWidth)+n(s.borderRightWidth)+n(s.paddingLeft)+n(s.paddingRight))*sx),height=Math.max(0,b.height-(n(s.borderTopWidth)+n(s.borderBottomWidth)+n(s.paddingTop)+n(s.paddingBottom))*sy);
 const loaded=img.complete&&img.naturalWidth>0&&img.naturalHeight>0,contain=loaded?Math.min(width/sx/img.naturalWidth,height/sy/img.naturalHeight):0,cover=loaded?Math.max(width/sx/img.naturalWidth,height/sy/img.naturalHeight):0;
 const fitSupported=['contain','cover','fill','none','scale-down'].includes(s.objectFit),fit=s.objectFit==='cover'?cover:s.objectFit==='none'?1:s.objectFit==='scale-down'?Math.min(1,contain):contain;
 const pw=fitSupported&&loaded?(s.objectFit==='fill'?width:img.naturalWidth*fit*sx):0,ph=fitSupported&&loaded?(s.objectFit==='fill'?height:img.naturalHeight*fit*sy):0;
 const position=s.objectPosition.trim().split(/\s+/),offset=(token,space,scale,axis)=>{
  if(token==='center')return space/2;if(token===(axis==='x'?'left':'top'))return 0;if(token===(axis==='x'?'right':'bottom'))return space;
  if(/^-?[\d.]+%$/.test(token))return space*parseFloat(token)/100;if(/^-?[\d.]+px$/.test(token))return parseFloat(token)*scale;return null;
 };
 const x=offset(position[0],width-pw,sx,'x'),y=offset(position[1]||'50%',height-ph,sy,'y'),positionSupported=position.length<=2&&x!==null&&y!==null;
 const contentBox={left,top,right:left+width,bottom:top+height},object={left:left+(x??0),top:top+(y??0),right:left+(x??0)+pw,bottom:top+(y??0)+ph};
 const painted=intersect(object,contentBox);let visible=intersect(painted,usable),opacity=1;
 for(let p=img;p;p=p.parentElement){opacity*=Number(style(p).opacity);if(p!==img)visible=clip(visible,p);}
 // Final cover geometry is axis aligned. Reject unsupported rotation/skew
 // instead of overstating pixels from an axis-aligned bounding rectangle.
 const nonAxisTransforms=[];
 for(let p=img;p;p=p.parentElement){const value=style(p).transform;if(value==='none')continue;const m=new DOMMatrixReadOnly(value);if(!m.is2D||Math.abs(m.b)>.001||Math.abs(m.c)>.001)nonAxisTransforms.push({element:p.id||p.className,transform:value});}
 const viewportArea=innerWidth*innerHeight;
 return {kind,missing:false,viewport:{width:innerWidth,height:innerHeight},loaded,source:img.getAttribute('src'),natural:[img.naturalWidth,img.naturalHeight],visible:img.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),opacity,objectFit:s.objectFit,fitSupported,objectPosition:s.objectPosition,positionSupported,unsupportedClips,nonAxisTransforms,usable:rect(usable),contentBox:rect(contentBox),object:rect(object),painted:rect(painted),onScreen:rect(visible),visibleArea:area(visible),usableArea:area(usable),viewportArea,viewportAreaFraction:viewportArea?area(visible)/viewportArea:0,areaFraction:area(usable)?area(visible)/area(usable):0,visibleFraction:area(painted)?area(visible)/area(painted):0};
}

// Synchronous values describe one actual rendered instant. CSS matrices and
// opacity, rather than GSAP timeline metadata, prove that title words moved.
export function coverWordSnapshot(kind){
 const scene=document.querySelector(`.scene-${kind}`),scroll=document.querySelector('.slide-scroll');if(!scene||!scroll)return {missing:true,kind,words:[]};
 const b=scroll.getBoundingClientRect(),view={left:Math.max(0,b.left+scroll.clientLeft),top:Math.max(0,b.top+scroll.clientTop),right:Math.min(innerWidth,b.left+scroll.clientLeft+scroll.clientWidth),bottom:Math.min(innerHeight,b.top+scroll.clientTop+scroll.clientHeight)};
 const words=[...scene.querySelectorAll('.hero-word')].map((el,index)=>{
  const s=getComputedStyle(el),m=new DOMMatrixReadOnly(s.transform==='none'?undefined:s.transform),matrix=Array.from(m.toFloat64Array());let opacity=1;
  for(let p=el;p;p=p.parentElement)opacity*=Number(getComputedStyle(p).opacity);
  const range=document.createRange();range.selectNodeContents(el);const rects=[...range.getClientRects()].filter(r=>r.width>.1&&r.height>.1),outside=rects.some(r=>r.left<view.left-1.5||r.right>view.right+1.5||r.top<view.top-1.5||r.bottom>view.bottom+1.5);
  return {index,text:el.textContent.trim(),opacity,transform:s.transform,matrix,identityError:Math.max(...matrix.map((value,i)=>Math.abs(value-([0,5,10,15].includes(i)?1:0)))),rendered:el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),outside,rectangles:rects.map(r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom}))};
 });
 return {kind,missing:false,at:performance.now(),playing:scene.dataset.playing,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,words,view,scrollTop:scroll.scrollTop};
}

export async function runCovers(context){
 const {host,student,move,viewport,media,foreground,stable,check,report,layoutAudit,typographyAudit,firstScreenAudit}=context;
 report.coverAreas ||= [];report.coverLayouts ||= [];report.coverReducedReplay ||= [];report.coverNormalReplay ||= [];
 const startChecks=report.checks?.length||0;
 const presentation=async enabled=>{if(await host.evaluate(()=>document.body.classList.contains('presenting'))!==enabled)await host.click('#presentation');};
 const frame=async page=>{await foreground(page);await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});};
 const readable=(s,count)=>!s.missing&&s.playing==='final'&&s.words.length===count&&s.words.every(w=>w.text&&w.rendered&&w.opacity>=.99&&w.identityError<=.01&&!w.outside&&w.rectangles.length>0);
 const difference=(a,b)=>Math.max(...a.map((n,i)=>Math.abs(n-b[i])));
 const defects=a=>a.failures.length+a.clipped.length+a.imageErrors.length+(a.occluded?.length||0)+a.contrast.filter(x=>!x.gradient).length;
 const inspect=async(page,record)=>{
  await stable(page);const layout=await page.evaluate(layoutAudit),typography=await page.evaluate(typographyAudit),firstScreen=await page.evaluate(firstScreenAudit,record);
  report.coverLayouts.push({...record,...layout,typography,firstScreen});
  const firstRequired=record.role==='student'&&record.width===1366&&record.height===768;
  check('cover final text and first-screen geometry',defects(layout)===0&&layout.textNodes>0&&typography.failures.length===0&&typography.tokensMeasured>0&&(!firstRequired||firstScreen.applies&&firstScreen.failures.length===0),{...record,defects:defects(layout),typography,firstScreen});
 };
 for(const config of configurations){
  const page=config.role==='student'?student:host;await presentation(config.role==='presentation');
  for(const p of [host,student]){await viewport(p,config.width,config.height);await media(p,config.theme,'reduce');}
  await foreground(page);
  check('cover viewport matches required dimensions',await page.evaluate(({width,height})=>innerWidth===width&&innerHeight===height,config),config);
  for(const cover of covers){
   const record={...config,...cover};await move(cover.slide-1);await stable(page,{entry:true});
   const paint=await page.evaluate(measureCoverPaint,cover.kind),initial=await page.evaluate(coverWordSnapshot,cover.kind);
   report.coverAreas.push({...record,...paint});
   check('cover generated image paints at least half the usable slide viewport',!paint.missing&&paint.loaded&&paint.source.startsWith('/assets/gen/')&&paint.visible&&paint.opacity>=.99&&paint.fitSupported&&paint.positionSupported&&paint.unsupportedClips.length===0&&paint.nonAxisTransforms.length===0&&paint.areaFraction>=.5,{...record,...paint});
   check('cover generated image paints at least half the whole required viewport',paint.viewportAreaFraction>=.5,{...record,viewportArea:paint.viewportArea,visibleArea:paint.visibleArea,viewportAreaFraction:paint.viewportAreaFraction});
   check('reduced cover initially exposes every complete title word',initial.reduced&&readable(initial,cover.words),{...record,initial});
   await inspect(page,{...record,phase:'reduced initial'});
   await page.click(`.scene-${cover.kind} .replay-scene`);
   const before=await page.evaluate(coverWordSnapshot,cover.kind),deadline=Date.now()+3000;let after;
   do{await frame(page);after=await page.evaluate(coverWordSnapshot,cover.kind);if(Date.now()>=deadline)break;}while(after.at-before.at<32);
   const unchanged=before.words.length===after.words.length&&before.words.every((w,i)=>Math.abs(w.opacity-after.words[i].opacity)<=.001&&difference(w.matrix,after.words[i].matrix)<=.001);
   report.coverReducedReplay.push({...record,before,after,unchanged});
   check('reduced cover replay stays fully readable without title motion',before.reduced&&after.reduced&&readable(before,cover.words)&&readable(after,cover.words)&&after.at-before.at>=30&&unchanged,{...record,before,after,unchanged});
   await inspect(page,{...record,phase:'reduced replay'});
  }
  await presentation(false);if(context.save)await context.save();
 }
 // Four normal replays at the primary participant viewport. JPEG frames are
 // transient and intentionally not saved; the manifest retains measured word
 // samples. No timeline seek, synthetic elapsed time or finishing hook is used.
 const config={role:'student',width:1366,height:768,theme:'light'},page=student;
 await presentation(false);for(const p of [host,student]){await viewport(p,1366,768);await media(p,'light','no-preference');}
 await foreground(page);
 for(const cover of covers){
  const record={...config,...cover},deadline=Date.now()+16000,attempts=[];await move(cover.slide-1);await stable(page,{entry:true});
  let result;
  for(let attempt=1;attempt<=2;attempt++){
   await page.click(`.scene-${cover.kind} .replay-scene`);
   const samples=[await page.evaluate(coverWordSnapshot,cover.kind)];
   while(samples.at(-1).playing!=='final'&&Date.now()<deadline){await frame(page);samples.push(await page.evaluate(coverWordSnapshot,cover.kind));}
   const last=samples.at(-1),reset=samples.some(s=>s.playing==='playing'&&s.words.length===cover.words&&s.words.some(w=>w.opacity<.95&&w.identityError>.02));
   const moving=Array.from({length:cover.words},(_,i)=>samples.some(s=>s.words[i]?.opacity<.95&&s.words[i]?.identityError>.02));
   const stagger=Array.from({length:cover.words-1},(_,i)=>({pair:[i,i+1],samples:samples.flatMap((s,index)=>s.words[i]&&s.words[i+1]&&s.words[i].opacity-s.words[i+1].opacity>.08&&difference(s.words[i].matrix,s.words[i+1].matrix)>.02?[index]:[])}));
   result={attempt,samples,reset,moving,stagger,final:readable(last,cover.words),ended:last.playing==='final'};attempts.push(result);
   if(reset&&moving.every(Boolean)&&stagger.every(pair=>pair.samples.length>0)&&result.final||Date.now()+4500>=deadline)break;
  }
  report.coverNormalReplay.push({...record,attempts});
  check('normal cover replay resets rendered title words',result.reset,{...record,attempt:result.attempt});
  check('normal cover replay moves and fades each title word',result.moving.every(Boolean),{...record,moving:result.moving});
  check('normal cover title words appear with observable adjacent stagger',result.stagger.every(pair=>pair.samples.length>0),{...record,stagger:result.stagger,attempt:result.attempt});
  check('normal cover replay finishes with every word fully readable',result.ended&&result.final,{...record,last:result.samples.at(-1)});
  await inspect(page,{...record,phase:'normal replay final'});
  if(context.save)await context.save();
 }
 // Prove that geometry uses painted image area rather than the original box
 // width or a hard-coded CSS fraction. Restore the exact authored inline style.
 await media(page,'light','reduce');await move(0);await stable(page);
 const saved=await page.evaluate(()=>{const img=document.querySelector('.studio-image'),saved=img.getAttribute('style');img.style.setProperty('width','10px','important');img.style.setProperty('height','10px','important');return saved;});
 let small;
 try{small=await page.evaluate(measureCoverPaint,'hero');check('cover image area control rejects a tiny painted image',small.loaded&&small.visibleArea>0&&small.areaFraction<.5,{small});}
 finally{await page.evaluate(saved=>{const img=document.querySelector('.studio-image');if(saved===null)img.removeAttribute('style');else img.setAttribute('style',saved);},saved);await stable(page);}
 report.coverAreaControl=small;
 report.coverSummary={imageAreaCases:report.coverAreas.length,layoutCases:report.coverLayouts.length,reducedReplayCases:report.coverReducedReplay.length,normalReplayCases:report.coverNormalReplay.length,checksAdded:(report.checks?.length||0)-startChecks};
 if(context.save)await context.save();return report.coverSummary;
}
