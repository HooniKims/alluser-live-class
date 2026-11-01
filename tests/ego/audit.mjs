// Browser-side measurements, independent from the renderer.
export function setPracticeState(options={}){
 window.__auditStep={phase:'dom-start',at:performance.now(),state:options.practiceState||null};
 // Activate exactly one panel/help/material state. The caller then uses the
 // shared geometry and dock ResizeObserver stability oracle before measuring.
 const setOpen=(details,value)=>{if(details&&details.open!==value)details.querySelector('summary').click();};
 if(options.practiceState){
  const state=options.practiceState,cards=[...document.querySelectorAll('.practice-card')],card=cards[state.cardIndex];
  const trackButtons=[...document.querySelectorAll('.practice-track-options button')];
  if(trackButtons.length)trackButtons.find(b=>b.dataset.trackChoice===card.dataset.track)?.click();
  else document.querySelectorAll('.practice-tabs button')[state.cardIndex]?.click();
  card.querySelectorAll('.practice-sections button')[state.panelIndex].click();
  card.querySelectorAll('.practice-prep details').forEach(el=>setOpen(el,!!state.expandedFolders));
  const help=card.querySelector('.practice-help');setOpen(help,state.helpIndex!==undefined);
  if(state.helpIndex!==undefined)help.querySelectorAll('.practice-help-choices button')[state.helpIndex].click();
 }
 if(options.restorePractice){
  const saved=options.restorePractice,cards=[...document.querySelectorAll('.practice-card')];
  saved.cards.forEach((state,i)=>{
   const card=cards[i],help=card.querySelector('.practice-help');
   card.querySelectorAll('.practice-sections button')[state.view]?.click();
   card.querySelectorAll('.practice-prep details').forEach((el,j)=>setOpen(el,state.folders[j]));
   help?.querySelectorAll('.practice-help-choices button')[state.helpChoice]?.click();setOpen(help,state.helpOpen);
  });
  document.querySelector('.practice-track-options,.practice-tabs')?.querySelectorAll('button')[saved.choice]?.click();
 }
 window.__auditStep={phase:'dom-complete',at:performance.now(),state:options.practiceState||null};
}
export function layoutAudit(options={}){
 const mark=phase=>{window.__auditStep={phase,at:performance.now(),state:window.__auditStep?.state||null,fontStatus:document.fonts.status};(window.__auditTrace||=[]).push(window.__auditStep);};
 function inspect(){
 mark('inspect-start');
 // New caches per measured state: no result can survive a panel/theme change.
 const normalStyles=new WeakMap(),beforeStyles=new WeakMap(),visibility=new WeakMap();
 const computed=el=>{if(!normalStyles.has(el))normalStyles.set(el,getComputedStyle(el));return normalStyles.get(el);};
 const beforeStyle=el=>{if(!beforeStyles.has(el))beforeStyles.set(el,getComputedStyle(el,'::before'));return beforeStyles.get(el);};
 const failures=[],clipped=[],contrast=[],imageErrors=[],occluded=[],pseudoNodes=[];
 const slide=document.querySelector('#slide'),root=document.body,viewport=document.querySelector('.slide-scroll');
 const visible=el=>{if(visibility.has(el))return visibility.get(el);let value=el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&!el.closest('.reveal-pending,.sr-only,script,style')&&!(el.closest('.skip-link')&&!el.closest('.skip-link').matches(':focus'));if(value)for(let p=el;p&&p!==root;p=p.parentElement){const s=computed(p);if(s.clipPath==='inset(50%)'||s.clip==='rect(0px, 0px, 0px, 0px)'){value=false;break;}}visibility.set(el,value);return value;};
 const rect=x=>({left:x.left,top:x.top,right:x.right,bottom:x.bottom,width:x.width,height:x.height});
 const intersect=(a,b)=>a.right>b.left+.5&&a.left<b.right-.5&&a.bottom>b.top+.5&&a.top<b.bottom-.5;
 if(document.documentElement.scrollWidth>innerWidth+1)failures.push({kind:'document-overflow',width:document.documentElement.scrollWidth,viewport:innerWidth});
 if(viewport&&viewport.scrollWidth>viewport.clientWidth+1)failures.push({kind:'slide-horizontal-overflow',width:viewport.scrollWidth,viewport:viewport.clientWidth});
 for(const image of root.querySelectorAll('img'))if(visible(image)&&(!image.complete||!image.naturalWidth))imageErrors.push(image.getAttribute('src'));
 // Let the browser resolve modern CSS color spaces and color-mix into the
 // same sRGB pixel space used by the contrast formula. Parsing numbers alone
 // confuses color(srgb 0..1) with legacy rgb(0..255).
 const colorCanvas=document.createElement('canvas');colorCanvas.width=colorCanvas.height=1;
 const colorContext=colorCanvas.getContext('2d',{colorSpace:'srgb',willReadFrequently:true}),colorCache=new Map();
 if(!colorContext)throw Error('sRGB canvas context unavailable for color measurement');
 const rgb=value=>{
  if(!colorCache.has(value)){
   if(!CSS.supports('color',value))throw Error('Unsupported computed CSS color: '+value);
   colorContext.clearRect(0,0,1,1);colorContext.fillStyle=value;colorContext.fillRect(0,0,1,1);
   const pixel=colorContext.getImageData(0,0,1,1).data;colorCache.set(value,[pixel[0],pixel[1],pixel[2],pixel[3]/255]);
  }
  // The compositor multiplies returned alpha by ancestor opacity; cached
  // values must not accumulate those per-element mutations.
  return colorCache.get(value).slice();
 };
 const over=(fg,bg)=>fg.slice(0,3).map((v,i)=>v*fg[3]+bg[i]*(1-fg[3])).concat(1);
 const luminance=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
 // An empty composer renders its instruction as CSS ::before text. Replace
 // just that empty pseudo text with an equivalent inline text span for Range
 // measurement; :empty stops the pseudo while the span exists. Remove it below.
 for(const el of root.querySelectorAll('.demo-typed:empty')){
  if(!visible(el))continue;const ps=getComputedStyle(el,'::before');
  if(ps.content==='none'||ps.content==='normal')continue;
  const text=el.dataset.placeholder||'';if(!text)continue;
  const span=document.createElement('span');span.dataset.egoPseudo='before';span.textContent=text;
  for(const property of ['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','wordSpacing','whiteSpace','wordBreak','overflowWrap','color'])span.style[property]=ps[property];
  el.append(span);pseudoNodes.push(span);
 }
 let alteredViewport=null,viewportStyle=null;
 if(options.negativePseudoClip&&pseudoNodes.length){
  alteredViewport=pseudoNodes[0].closest('.demo-viewport');viewportStyle=alteredViewport.getAttribute('style');
  for(const property of ['height','min-height','max-height'])alteredViewport.style.setProperty(property,'1px','important');
 }
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let textNodes=0;
 while(walker.nextNode()){
  const node=walker.currentNode,el=node.parentElement,text=node.textContent.trim();
  if(!text||!visible(el)||el.closest('script,style'))continue;
  const range=document.createRange();range.selectNodeContents(node);const ranges=[...range.getClientRects()].filter(r=>r.width&&r.height);textNodes++;
  // An inner scrollport may crop its own scrollable text. Carry only the
  // currently visible intersection upward, so an outer hidden viewport must
  // still contain that scrollport's visible text. Do not stop at overflow:auto.
  let painted=ranges.map(rect);
  for(let ancestor=el;ancestor&&painted.length;ancestor=ancestor.parentElement){
   const style=computed(ancestor),x=style.overflowX,y=style.overflowY,bounds=ancestor.getBoundingClientRect();
   const scrollX=['auto','scroll'].includes(x),scrollY=['auto','scroll'].includes(y);
   if(scrollX||scrollY){
    painted=painted.map(r=>({left:scrollX?Math.max(r.left,bounds.left):r.left,right:scrollX?Math.min(r.right,bounds.right):r.right,top:scrollY?Math.max(r.top,bounds.top):r.top,bottom:scrollY?Math.min(r.bottom,bounds.bottom):r.bottom})).filter(r=>r.right>r.left+.5&&r.bottom>r.top+.5);
   }
   if(!['hidden','clip'].includes(x)&&!['hidden','clip'].includes(y))continue;
   for(const r of painted){
    if((['hidden','clip'].includes(x)&&(r.left<bounds.left-1.5||r.right>bounds.right+1.5))||(['hidden','clip'].includes(y)&&(r.top<bounds.top-1.5||r.bottom>bounds.bottom+1.5))){clipped.push({text:text.slice(0,90),element:el.dataset.egoPseudo?'demo-typed::before':el.className,clip:ancestor.className,textRect:r,bounds:rect(bounds)});break;}
   }
  }
  if(!ranges.length)continue;
  const chain=[];for(let p=el;p;p=p.parentElement)chain.unshift(p);
  let bg=[255,255,255,1],opacity=1,gradient=false;
  for(const p of chain){const s=computed(p);opacity*=Number(s.opacity);const background=rgb(s.backgroundColor);background[3]*=opacity;bg=over(background,bg);if(s.backgroundImage!=='none')gradient=true;const before=beforeStyle(p);if(before.content!=='none'&&before.position==='absolute'&&Number(before.zIndex)<0&&s.isolation==='isolate'){const paint=rgb(before.backgroundColor);paint[3]*=opacity;bg=over(paint,bg);if(before.backgroundImage!=='none')gradient=true;}}
  if(opacity<=.01)continue;
  const s=computed(el),fg=rgb(s.color);fg[3]*=opacity;const l1=luminance(over(fg,bg)),l2=luminance(bg),ratio=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
  if(ratio<4.49)contrast.push({text:text.slice(0,70),ratio:Number(ratio.toFixed(2)),opacity:Number(opacity.toFixed(3)),disabled:!!el.closest(':disabled'),color:s.color,background:bg,gradient});
 }
 // Shell controls are checked where they are visible and reachable. Content
 // outside an intentional scroll viewport is checked by scrollAudit separately.
 const inVisibleArea=(el,r)=>{
  if(r.width<1||r.height<1||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)return false;
  for(let p=el.parentElement;p&&p!==root;p=p.parentElement){const s=computed(p);if(['auto','scroll','hidden','clip'].includes(s.overflowY)||['auto','scroll','hidden','clip'].includes(s.overflowX)){const b=p.getBoundingClientRect();if(r.left<b.left-1||r.top<b.top-1||r.right>b.right+1||r.bottom>b.bottom+1)return false;}}
  return true;
 };
 if(!document.querySelector('dialog[open]'))for(const el of root.querySelectorAll('.host-toolbar button,.participant-dock button,.site-header a,.site-header button,.host-sidebar button,.host-sidebar input,.host-sidebar summary')){
  if(!visible(el)||el.disabled)continue;const r=el.getBoundingClientRect();if(!inVisibleArea(el,r))continue;
  const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  if(hit&&!el.contains(hit)&&!hit.contains(el))occluded.push({control:el.id||el.textContent.trim().slice(0,40),blockedBy:hit.id||hit.className});
 }
 const dock=document.querySelector('.participant-dock'),frame=document.querySelector('.slide-frame');
 if(dock&&visible(dock)&&frame&&frame.getBoundingClientRect().bottom>dock.getBoundingClientRect().top+1)failures.push({kind:'dock-covers-slide',frameBottom:frame.getBoundingClientRect().bottom,dockTop:dock.getBoundingClientRect().top});
 const pseudoTextNodes=pseudoNodes.length;pseudoNodes.forEach(el=>el.remove());
 if(alteredViewport){if(viewportStyle===null)alteredViewport.removeAttribute('style');else alteredViewport.setAttribute('style',viewportStyle);}
 return {failures,clipped,contrast,imageErrors,occluded,pseudoTextNodes,textNodes,title:slide?.querySelector('h1')?.textContent||'',scrollable:viewport.scrollHeight>viewport.clientHeight+1,practiceCards:slide?.querySelectorAll('.practice-card').length||0};
 }
 const result=inspect();mark('inspect-complete');return result;
}
// Build plain data only. The caller evaluates each state separately, keeping
// expensive DOM/style work and ResizeObserver settling below one tool deadline.
export function practiceAuditPlan(){
 const cards=[...document.querySelectorAll('.practice-card')];
 const nav=document.querySelector('.practice-track-options,.practice-tabs');
 const buttons=nav?[...nav.querySelectorAll('button')]:[];
 const states=[],saved={choice:buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'),cards:[]};
 cards.forEach((card,cardIndex)=>{
  const help=card.querySelector('.practice-help'),folders=[...card.querySelectorAll('.practice-prep details')];
  saved.cards.push({view:Number(card.dataset.view),helpOpen:help?.open||false,helpChoice:Number(help?.dataset.choice||0),folders:folders.map(el=>el.open)});
  [...card.querySelectorAll('.practice-sections button')].forEach((button,panelIndex)=>{
   const state={cardIndex,panelIndex,card:card.dataset.practiceId||card.dataset.practiceTitle,view:button.textContent};
   states.push(state);
   if(button.textContent==='순서·자료')states.push({...state,expandedFolders:true});
   if(button.textContent==='도움')help.querySelectorAll('.practice-help-choices button').forEach((helpButton,helpIndex)=>states.push({...state,helpIndex,help:helpButton.textContent}));
  });
 });
 return {states,saved};
}

export function cursorAudit({shiftCursor=false,shiftCircle=false}={}){
 const p=document.querySelector('.demo-modal .demo-player')||document.querySelector('.demo-player')||document.querySelector('.scene-windows');
 if(!p)return {missing:true};
 const svg=p.querySelector('.demo-cursor,.scene-cursor'),circle=svg.querySelector('circle'),oldCursor=svg.style.transform,oldCircle=circle.style.transform;
 if(shiftCursor)svg.style.transform='translate(-500px,-500px)';if(shiftCircle)circle.style.transform='translate(20px,20px)';
 const tip=new DOMPoint(0,0).matrixTransform(svg.getScreenCTM()),wave=new DOMPoint(0,0).matrixTransform(circle.getScreenCTM());
 const selector=p.dataset.target||p.dataset.cursorTarget,targets=[...p.querySelectorAll(selector)],target=p.dataset.stage==='log'?targets.at(-1):targets[0],range=document.createRange();range.selectNodeContents(target);
 const text=p.matches('.scene-windows')||target.matches('.demo-folder-dialog strong,.demo-skill-popup strong');
 const rects=text?[...range.getClientRects()]:[target.getBoundingClientRect()];
 const distance=r=>Math.hypot(Math.max(r.left-tip.x,0,tip.x-r.right),Math.max(r.top-tip.y,0,tip.y-r.bottom));
 const result={selector,tip:{x:tip.x,y:tip.y},outsidePx:Math.min(...rects.map(distance)),pulseOffset:Math.hypot(wave.x-tip.x,wave.y-tip.y),pulse:Number(getComputedStyle(circle).opacity),visible:svg.checkVisibility({checkVisibilityCSS:true}),position:p.dataset.position||p.dataset.cursorTime};
 svg.style.transform=oldCursor;circle.style.transform=oldCircle;return result;
}
