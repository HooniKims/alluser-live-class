// Self-contained browser callback shared by layout, cursor and interaction tests.
// It measures actual layout/ResizeObserver completion, independent of rAF cadence.
export async function settleLayout({entry=false,remainingMs=8000}={}){
 const started=performance.now(),deadline=started+Math.min(8000,Math.max(1,remainingMs));
 const state=window.__auditStep?.state||null;window.__auditTrace=[];
 const mark=phase=>{window.__auditStep={phase,at:performance.now(),state,fontStatus:document.fonts.status};window.__auditTrace.push(window.__auditStep);};
 const failure=stage=>Error('UI settling deadline: '+JSON.stringify({stage,elapsed:performance.now()-started,visibility:document.visibilityState,fonts:document.fonts.status,geometry:window.__auditGeometry||null}));
 const within=async(promise,stage)=>{
  mark(stage);let timer;
  try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(failure(stage)),Math.max(1,deadline-performance.now()));})]);}
  finally{clearTimeout(timer);}
 };
 if(entry){
  const animations=document.querySelector('#slide').getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime));
  await within(Promise.all(animations.map(a=>a.finished.catch(()=>{}))),'entry-animations');
 }
 await within(document.fonts.ready,'fonts-wait');mark('fonts-ready');
 await within(Promise.all([...document.images].map(i=>{
  if(i.complete)return Promise.resolve();i.loading='eager';
  return new Promise(resolve=>{const timer=setTimeout(resolve,2500);const finish=()=>{clearTimeout(timer);resolve();};i.addEventListener('load',finish,{once:true});i.addEventListener('error',finish,{once:true});});
 })),'images-wait');mark('images-ready');
 let previous='',matches=0,samples=0;mark('layout-stability-wait');
 while(true){
  const dock=document.querySelector('.participant-dock'),dockHeight=dock?.getBoundingClientRect().height||0;
  const cssDock=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dock-height'));
  const dockReady=!dock||Number.isFinite(cssDock)&&Math.abs(cssDock-dockHeight)<=1;
  const demos=[...document.querySelectorAll('.demo-player')].filter(el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})).map(el=>{
   const viewport=el.querySelector('.demo-viewport'),camera=el.querySelector('.demo-camera'),svg=el.querySelector('.demo-cursor'),targets=el.dataset.target?[...el.querySelectorAll(el.dataset.target)]:[],target=el.dataset.stage==='log'?targets.at(-1):targets[0];
   const sizeReady=Math.abs(camera.clientWidth-viewport.clientWidth)<=1&&Math.abs(camera.clientHeight-viewport.clientHeight)<=1;
   const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,cursorVisible=!!svg?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),pulseOpacity=svg?Number(getComputedStyle(svg.querySelector('circle')).opacity):null;
   let cursorOutside=null,pulseOffset=null;
   if(cursorVisible&&svg?.getScreenCTM()&&target){
    const tip=new DOMPoint(0,0).matrixTransform(svg.getScreenCTM()),circle=svg.querySelector('circle'),wave=new DOMPoint(0,0).matrixTransform(circle.getScreenCTM());
    const range=document.createRange();range.selectNodeContents(target);
    const bounds=target.matches('.demo-folder-dialog strong,.demo-skill-popup strong')?[...range.getClientRects()]:[target.getBoundingClientRect()];
    cursorOutside=Math.min(...bounds.map(r=>Math.hypot(Math.max(r.left-tip.x,0,tip.x-r.right),Math.max(r.top-tip.y,0,tip.y-r.bottom))));pulseOffset=Math.hypot(tip.x-wave.x,tip.y-wave.y);
   }
   const cursorPolicyReady=reduced?!cursorVisible&&pulseOpacity===0:cursorVisible;
   const cursorAligned=!cursorVisible||cursorOutside!==null&&cursorOutside<.6&&pulseOffset<.1;
   return {stage:el.dataset.stage,reduced,cursorVisible,pulseOpacity,cursorPolicyReady,cursorAligned,sizeReady,camera:[camera.clientWidth,camera.clientHeight],viewport:[viewport.clientWidth,viewport.clientHeight],cursorOutside,pulseOffset,ready:sizeReady&&cursorPolicyReady&&cursorAligned};
  });
  const demoReady=demos.every(x=>x.ready);
  // Include CSS/WAAPI transition completion so a transient toast fade is not
  // mistaken for persistent low-opacity text. Infinite decorative motion does
  // not block a static text measurement.
  const finiteAnimations=document.getAnimations().filter(a=>(a.playState==='running'||a.pending)&&Number.isFinite(a.effect?.getComputedTiming().endTime));
  const animationsReady=finiteAnimations.length===0;
  const elements=[document.documentElement,document.body,...document.querySelectorAll('.slide-frame,.slide-scroll,#slide,.practice-card:not([hidden]),.participant-dock')];
  const signature=JSON.stringify(elements.map(el=>{const r=el.getBoundingClientRect();return [r.left,r.top,r.width,r.height,el.scrollWidth,el.scrollHeight,el.clientWidth,el.clientHeight].map(n=>Math.round(n*100)/100);}));
  matches=signature===previous&&dockReady&&demoReady&&animationsReady?matches+1:0;previous=signature;samples++;
  window.__auditGeometry={samples,matches,dockReady,demoReady,animationsReady,activeFiniteAnimations:finiteAnimations.map(a=>({target:a.effect?.target?.id||a.effect?.target?.className||'',playState:a.playState})),demos,dockHeight,cssDock:Number.isFinite(cssDock)?cssDock:null,elapsed:performance.now()-started};
  if(!animationsReady){mark('finite-animation-render-needed');return {needsRender:true,geometry:window.__auditGeometry};}
  if(matches>=2)break;
  if(performance.now()>=deadline)throw failure('layout-stability');
  await within(new Promise(resolve=>setTimeout(resolve,32)),'layout-sampling');
 }
 mark('layout-stable');
 return {fonts:document.fonts.status,pendingImages:[...document.images].filter(i=>!i.complete).map(i=>i.getAttribute('src')),geometry:window.__auditGeometry};
}

// Ego may postpone ResizeObserver delivery while a long evaluate is pending.
// Projection resize probes also observed stale anatomy dimensions before the
// first painted frame. Render every scene before the bounded geometry oracle.
// The JPEG is transient: no screenshot artifact is retained here.
export async function settlePage(page,options={}){
 const deadline=Date.now()+8000;let renderedFrames=0,needsRender=true;
 await page.cdp('Page.bringToFront');
 const visibleDemo=await page.evaluate(()=>[...document.querySelectorAll('.demo-player')].some(el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})));
 while(true){
  if(visibleDemo||needsRender){await page.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});renderedFrames++;}
  // A finite CSS fade needs actual render opportunities, not a long evaluate
  // which can itself postpone frame delivery in this browser environment.
  const active=await page.evaluate(()=>document.getAnimations().some(a=>(a.playState==='running'||a.pending)&&Number.isFinite(a.effect?.getComputedTiming().endTime)));
  if(active){if(Date.now()>=deadline)throw Error('UI settling deadline: finite animation did not finish after rendered frames');needsRender=true;continue;}
  const result=await page.evaluate(settleLayout,{...options,remainingMs:Math.max(1,deadline-Date.now())});
  if(!result.needsRender)return {...result,renderedDemoFrame:visibleDemo,renderedFrames};
  if(Date.now()>=deadline)throw Error('UI settling deadline: '+JSON.stringify(result.geometry));
  needsRender=true;
 }
}
