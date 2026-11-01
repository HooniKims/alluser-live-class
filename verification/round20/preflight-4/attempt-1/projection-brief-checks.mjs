// Prepared extension only. The owning preflight runner creates/ends its class.
// No product/test-source changes, no new pages/classes, no invented viewport.
import {createHash} from 'node:crypto';

export function measureProjectionBrief({slide,id,track,width,height,theme}) {
 const fail=[],root=document.querySelector('#slide'),scroll=document.querySelector('.slide-scroll');
 const visible=el=>!!el?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
 const rect=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height});
 if(!root||!scroll)return {failures:[{kind:'missing-slide-or-scrollport'}]};
 const r=scroll.getBoundingClientRect(),port={left:Math.max(0,r.left+scroll.clientLeft),top:Math.max(0,r.top+scroll.clientTop),right:Math.min(innerWidth,r.left+scroll.clientLeft+scroll.clientWidth),bottom:Math.min(innerHeight,r.top+scroll.clientTop+scroll.clientHeight)};
 const inside=r=>r.width>0&&r.height>0&&r.left>=port.left-1&&r.right<=port.right+1&&r.top>=port.top-1&&r.bottom<=port.bottom+1;
 const textRects=el=>{if(!el)return [];const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let node;while(node=walk.nextNode()){if(!node.data.trim()||!visible(node.parentElement))continue;const range=document.createRange();range.selectNodeContents(node);out.push(...[...range.getClientRects()].filter(r=>r.width>.5&&r.height>.5).map(rect));}return out;};
 const lines=rects=>{const rows=[];for(const r of rects)if(!rows.some(row=>Math.min(row.bottom,r.bottom)-Math.max(row.top,r.top)>Math.min(row.height,r.height)/2))rows.push(r);return rows.length;};
 const card=root.querySelector(`[data-practice-id="${id}"]`),summary=card?.querySelector('[data-practice-brief]');
 const font=el=>el?{family:getComputedStyle(el).fontFamily,size:parseFloat(getComputedStyle(el).fontSize),weight:getComputedStyle(el).fontWeight,lineHeight:getComputedStyle(el).lineHeight}:null;
 const text=el=>{const boxes=textRects(el),unpainted=[];if(el){const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;while(node=walk.nextNode()){if(!node.data.trim())continue;const range=document.createRange();range.selectNodeContents(node);if(!visible(node.parentElement)||![...range.getClientRects()].some(r=>r.width>.5&&r.height>.5))unpainted.push(node.data.trim());}}return {text:el?.textContent.trim()||'',visible:visible(el),font:font(el),rects:boxes,unpainted,lines:lines(boxes),inside:visible(el)&&boxes.length>0&&unpainted.length===0&&boxes.every(inside)};};
 const title=text(root.querySelector(':scope > h1')),goal=text(summary?.querySelector('.practice-goal'));
 const steps=[...summary?.querySelectorAll('.brief-list li')||[]].map((el,index)=>({index,...text(el)}));
 const originals=[...card?.querySelectorAll('.practice-original-prompts .prompt-card code')||[]];
 const cue=document.querySelector('.scroll-cue'),cueBounds=visible(cue)?rect(cue.getBoundingClientRect()):null;
 const overlap=r=>cueBounds&&r.right>cueBounds.left+.5&&r.left<cueBounds.right-.5&&r.bottom>cueBounds.top+.5&&r.top<cueBounds.bottom-.5;
 const buttons=[...summary?.querySelectorAll('.brief-copy[data-prompt-index]')||[]].map((el,index)=>{
  const bounds=rect(el.getBoundingClientRect()),hit=inside(bounds)?document.elementFromPoint(bounds.left+bounds.width/2,bounds.top+bounds.height/2):null;
  return {index,promptIndex:Number(el.dataset.promptIndex),...text(el),label:text(el.querySelector('span')),action:text(el.querySelector('b')),bounds,disabled:el.disabled,reachable:visible(el)&&inside(bounds)&&!el.disabled&&!!hit&&(hit===el||el.contains(hit)),coveredBy:hit?.id||hit?.className||null,sourceLength:originals[index]?.textContent.length||0};
 });
 const selectedTheme=document.documentElement.dataset.theme||null,actualTheme=selectedTheme==='light'||selectedTheme==='dark'?selectedTheme:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
 if(innerWidth!==width||innerHeight!==height||!document.body.classList.contains('presenting')||Number(root.dataset.slide)!==slide||actualTheme!==theme)fail.push({kind:'wrong-projection-state'});
 if(!visible(card)||!visible(summary)||card?.dataset.view!=='0'||track&&document.querySelector('[data-track-choice][aria-pressed="true"]')?.dataset.trackChoice!==track)fail.push({kind:'wrong-practice-summary-state'});
 if(Math.abs(scroll.scrollTop)>1||Math.abs(scroll.scrollLeft)>1)fail.push({kind:'not-initial-scroll-position',top:scroll.scrollTop,left:scroll.scrollLeft});
 if(scroll.scrollWidth>scroll.clientWidth+1||scroll.scrollHeight>scroll.clientHeight+1)fail.push({kind:'projection-brief-needs-scroll',scrollWidth:scroll.scrollWidth,clientWidth:scroll.clientWidth,scrollHeight:scroll.scrollHeight,clientHeight:scroll.clientHeight});
 if(!title.inside||!goal.inside||goal.lines!==1)fail.push({kind:'title-or-one-line-goal-not-fully-visible'});
 const expectedSteps=slide===21?4:3,expectedButtons=slide===21?1:3;
 if(steps.length!==expectedSteps||steps.some(s=>!s.inside||s.text.length<3))fail.push({kind:'steps-not-fully-visible',expected:expectedSteps});
 if(buttons.length!==expectedButtons||originals.length!==expectedButtons||buttons.some((b,i)=>!b.inside||!b.label.inside||!b.label.text||!b.action.inside||!b.action.text||!b.reachable||b.promptIndex!==i||!b.sourceLength))fail.push({kind:'copy-buttons-not-fully-visible-reachable-or-mapped',expected:expectedButtons,originals:originals.length});
 if(buttons.length&&Math.max(...buttons.map(b=>b.bounds.top))-Math.min(...buttons.map(b=>b.bounds.top))>1)fail.push({kind:'copy-buttons-wrap-to-another-row'});
 if([...title.rects,...goal.rects,...steps.flatMap(s=>s.rects),...buttons.flatMap(b=>b.rects)].some(overlap))fail.push({kind:'scroll-cue-covers-brief-text'});
 return {failures:fail,actualViewport:{width:innerWidth,height:innerHeight},presenting:document.body.classList.contains('presenting'),actualSlide:Number(root.dataset.slide),selectedTheme,actualTheme,card:id,view:card?.dataset.view||null,track:card?.dataset.track||null,port,scroll:{top:scroll.scrollTop,left:scroll.scrollLeft,width:scroll.scrollWidth,height:scroll.scrollHeight,clientWidth:scroll.clientWidth,clientHeight:scroll.clientHeight},title,goal,steps,buttons,cueBounds};
}

export async function runProjectionBriefChecks(context) {
 const {host,move,viewport,media,foreground,check,report,layoutAudit,typographyAudit,firstScreenAudit,save,shot}=context;
 const stable=context.stable||context.settle;
 if(!host||[move,viewport,media,stable,check,layoutAudit,typographyAudit,firstScreenAudit,save].some(fn=>typeof fn!=='function'))throw Error('Projection brief extension requires the owning runner context and original audit callbacks.');
 report.projectionBriefs||=[];report.projectionBriefCopies||=[];
 report.projectionBriefScope={states:18,viewports:[[1600,900],[1600,901],[1920,1080]],themes:['light','dark'],cards:['setup','E1','M1'],firstScreen:'Original helper called with actual viewport; its participant-only applicability remains unchanged. Separate projection geometry checks complete text and copy-button containment.',fontSizes:'Recorded as observations, not exact implementation assertions.',copyChecks:'Seven actual button payloads at 1920x1080 light; existing full 14-prompt preservation suite remains separate.',screens:'Optional JPEG80 only: 1920 light slides 21 and 33 (both tracks).'};
 const initialPresenting=await host.evaluate(()=>document.body.classList.contains('presenting'));
 let savedTrack=null,savedViews=[],clipboardInstalled=false,completed=false,primaryError=null;
 const presentation=async enabled=>{if(await host.evaluate(()=>document.body.classList.contains('presenting'))!==enabled)await host.click('#presentation');};
 const digest=text=>createHash('sha256').update(text).digest('hex');
 try {
  if(foreground)await foreground(host);
  await presentation(true);
  for(const [width,height] of [[1600,900],[1600,901],[1920,1080]])for(const theme of ['light','dark']) {
   await viewport(host,width,height);await media(host,theme,'reduce');
   for(const state of [{slide:21,id:'setup',track:null,count:1},{slide:33,id:'E1',track:'elementary',count:3},{slide:33,id:'M1',track:'secondary',count:3}]) {
    await move(state.slide-1);await stable(host,{entry:true});
    if(state.slide===33&&savedTrack===null){const saved=await host.evaluate(()=>({track:document.querySelector('[data-track-choice][aria-pressed="true"]')?.dataset.trackChoice||null,views:[...document.querySelectorAll('.practice-card[data-track]')].filter(el=>el.dataset.track).map(el=>({id:el.dataset.practiceId,track:el.dataset.track,view:Number(el.dataset.view)}))}));savedTrack=saved.track;savedViews=saved.views;}
    if(state.track)await host.click(`[data-track-choice="${state.track}"]`);
    await host.click(`[data-practice-id="${state.id}"] .practice-sections button >> nth=0`);
    await host.evaluate(()=>{const port=document.querySelector('.slide-scroll');port.scrollTo(0,0);});
    await stable(host);
    const config={role:'presentation',width,height,theme,...state},layout=await host.evaluate(layoutAudit),typography=await host.evaluate(typographyAudit),firstScreen=await host.evaluate(firstScreenAudit,config),geometry=await host.evaluate(measureProjectionBrief,config);
    const defects=layout.failures.length+layout.clipped.length+layout.imageErrors.length+(layout.occluded?.length||0)+layout.contrast.filter(x=>!x.gradient).length;
    const record={...config,layout,typography,firstScreen,geometry};report.projectionBriefs.push(record);
    check('projection brief layout and typography remain intact',defects===0&&layout.textNodes>0&&typography.failures.length===0&&typography.tokensMeasured>0,{...config,defects,typographyFailures:typography.failures,firstScreen});
    check('projection brief goal, every step and copy button fit the actual first screen',geometry.failures.length===0,{...config,geometry});
    if(width===1920&&theme==='light'&&typeof shot==='function')record.file=await shot(host,`projection-brief-${state.slide}-${state.id}-1920x1080-light.jpg`);
    if(width===1920&&theme==='light') {
     if(!clipboardInstalled){
      const installed=await host.evaluate(()=>{const key='__egoProjectionCopySpy',clipboard=navigator.clipboard;if(window[key]||!clipboard||typeof clipboard.writeText!=='function')return false;const own=Object.getOwnPropertyDescriptor(clipboard,'writeText');if(own&&!own.configurable&&!own.writable)return false;const state={clipboard,own,original:clipboard.writeText,calls:[]};Object.defineProperty(clipboard,'writeText',own&&!own.configurable?{value:text=>{state.calls.push(String(text));return Promise.resolve();}}:{configurable:true,writable:true,value:text=>{state.calls.push(String(text));return Promise.resolve();}});window[key]=state;return true;});
      check('projection brief copy probe intercepts writes without changing OS clipboard',installed);if(!installed)throw Error('Cannot safely intercept projection copy payload.');clipboardInstalled=true;
     }
     for(let promptIndex=0;promptIndex<state.count;promptIndex++) {
      const expected=await host.evaluate(({id,promptIndex})=>{window.__egoProjectionCopySpy.calls=[];return [...document.querySelector(`[data-practice-id="${id}"]`).querySelectorAll('.practice-original-prompts .prompt-card code')][promptIndex]?.textContent||'';},{id:state.id,promptIndex});
      const ready=geometry.buttons[promptIndex]?.reachable;let error=null;
      if(ready){await host.click(`[data-practice-id="${state.id}"] .brief-copy[data-prompt-index="${promptIndex}"]`);try{await host.waitForFunction(()=>window.__egoProjectionCopySpy.calls.length>0,undefined,{timeout:3000});}catch(e){error=String(e.message||e);}}
      const calls=await host.evaluate(()=>window.__egoProjectionCopySpy.calls.slice());
      const copy={...config,promptIndex,ready,expectedLength:expected.length,expectedSha256:digest(expected),writeCalls:calls.length,copiedLengths:calls.map(t=>t.length),copiedSha256:calls.map(digest),exactMatch:!!ready&&!!expected&&!error&&calls.length===1&&calls[0]===expected,...(error?{error}:{})};
      report.projectionBriefCopies.push(copy);check('projection brief button copies the complete authored original',copy.exactMatch,copy);
     }
    }
    await save();
   }
  }
  completed=true;
 } catch(error) { primaryError=error;throw error; }
 finally {
  const cleanupErrors=[];report.projectionBriefCleanupErrors||=[];
  const cleanup=async(stage,operation)=>{try{await operation();}catch(error){const entry={stage,message:String(error.message||error)};cleanupErrors.push(entry);report.projectionBriefCleanupErrors.push(entry);try{check('projection brief cleanup succeeds',false,entry);}catch{}}};
  if(clipboardInstalled)await cleanup('clipboard',async()=>{const restored=await host.evaluate(()=>{const state=window.__egoProjectionCopySpy;if(!state)return false;if(state.own)Object.defineProperty(state.clipboard,'writeText',state.own);else delete state.clipboard.writeText;const restored=state.clipboard.writeText===state.original;delete window.__egoProjectionCopySpy;return restored;});check('projection brief copy probe restores clipboard method',restored);if(!restored)throw Error('Original clipboard method was not restored.');});
  // Preserve a thrown UI failure for the owning runner's fatal capture. Soft
  // measurement failures are already saved per state and do not stop the matrix.
  if(completed&&!cleanupErrors.length)await cleanup('local UI state',async()=>{if(savedTrack){await move(32);await stable(host);for(const saved of savedViews){await host.click(`[data-track-choice="${saved.track}"]`);await host.click(`[data-practice-id="${saved.id}"] .practice-sections button >> nth=${saved.view}`);}await host.click(`[data-track-choice="${savedTrack}"]`);}await presentation(initialPresenting);});
  await cleanup('save',save);
  // Cleanup must not replace the original UI error that the parent captures.
  if(cleanupErrors.length&&!primaryError)throw Error('Projection brief cleanup failed: '+JSON.stringify(cleanupErrors));
 }
 return {states:report.projectionBriefs.length,copies:report.projectionBriefCopies.length};
}
