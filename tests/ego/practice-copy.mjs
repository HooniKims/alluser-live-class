import {createHash} from 'node:crypto';

// This verifies the actual brief-button handler and prompt-index mapping against
// the authored original prompt in the DOM. Preservation of the prompt's meaning
// across content revisions still requires the separate source/content review.
// Clipboard writes are intercepted, so this check never replaces the user's OS
// clipboard. The original own descriptor (or inherited method) is restored.
export async function runPracticeCopies({student,move,viewport,media,foreground,stable,check,report}) {
 report.practiceCopies ||= [];
 await foreground(student);await viewport(student,1366,768);await media(student,'light','reduce');
 const installed=await student.evaluate(()=>{
  const key='__egoPracticeCopySpy';
  if(window[key])return {installed:false,reason:'An earlier clipboard probe is still installed'};
  const clipboard=navigator.clipboard;
  if(!clipboard||typeof clipboard.writeText!=='function')return {installed:false,reason:'Clipboard.writeText is unavailable'};
  const own=Object.getOwnPropertyDescriptor(clipboard,'writeText');
  if(own&&!own.configurable&&!own.writable)return {installed:false,reason:'Clipboard.writeText cannot be intercepted safely'};
  const state={clipboard,own,original:clipboard.writeText,calls:[]};
  const replacement=function(text){state.calls.push(String(text));return Promise.resolve();};
  try{
   Object.defineProperty(clipboard,'writeText',own&&!own.configurable?{value:replacement}:{configurable:true,writable:true,value:replacement});
   window[key]=state;return {installed:true};
  }catch(error){return {installed:false,reason:String(error.message||error)};}
 });
 if(!installed.installed){
  check('brief copy payload can be intercepted without OS clipboard writes',false,installed);
  throw Error('Cannot verify brief copy payload safely: '+installed.reason);
 }
 const digest=text=>createHash('sha256').update(text).digest('hex');
 let savedTrack=null,savedViews=[];
 try{
  for(const config of [
   {slide:21,index:20,id:'setup',count:1,track:null},
   {slide:33,index:32,id:'E1',count:3,track:'elementary'},
   {slide:33,index:32,id:'M1',count:3,track:'secondary'}
  ]){
   // Move once for slide 33; moving again could hide an incorrect local state
   // reset and would prevent restoring the choice present when we first enter.
   if(config.id!=='M1')await move(config.index);
   await foreground(student);await stable(student);
   if(config.slide===33&&savedTrack===null){
    const saved=await student.evaluate(()=>({
     track:document.querySelector('[data-track-choice][aria-pressed="true"]')?.dataset.trackChoice||null,
     views:[...document.querySelectorAll('.practice-card[data-track]')].filter(el=>el.dataset.track).map(el=>({id:el.dataset.practiceId,track:el.dataset.track,view:Number(el.dataset.view)}))
    }));
    savedTrack=saved.track;savedViews=saved.views;
   }
   if(config.track)await student.click(`[data-track-choice="${config.track}"]`);
   const cardSelector=`[data-practice-id="${config.id}"]`;
   const panelExists=await student.evaluate(selector=>!!document.querySelector(selector)?.querySelector('.practice-sections button'),cardSelector);
   if(panelExists)await student.click(cardSelector+' .practice-sections button >> nth=0');
   await stable(student);
   for(let promptIndex=0;promptIndex<config.count;promptIndex++){
    const expected=await student.evaluate(({id,promptIndex})=>{
     const card=document.querySelector(`[data-practice-id="${id}"]`),summary=card?.querySelector('.practice-summary[data-practice-brief]');
     const buttons=[...card?.querySelectorAll('.brief-copy[data-prompt-index]')||[]];
     const originals=[...card?.querySelectorAll('.practice-original-prompts .prompt-card code')||[]];
     const button=buttons.find(el=>Number(el.dataset.promptIndex)===promptIndex);
     const visible=el=>!!el?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
     return {text:originals[promptIndex]?.textContent??'',sourceCount:originals.length,buttonCount:buttons.length,
      indexes:buttons.map(el=>Number(el.dataset.promptIndex)),view:card?.dataset.view||null,
      summaryVisible:visible(summary),buttonVisible:visible(button),buttonText:button?.textContent.trim()||''};
    },{id:config.id,promptIndex});
    await student.evaluate(()=>{window.__egoPracticeCopySpy.calls=[];});
    const structureOk=expected.sourceCount===config.count&&expected.buttonCount===config.count&&
     expected.indexes.every((value,index)=>value===index)&&expected.view==='0'&&expected.summaryVisible&&expected.buttonVisible&&expected.text.trim().length>0;
    let waitError=null;
    if(structureOk){
     await student.click(`${cardSelector} .brief-copy[data-prompt-index="${promptIndex}"]`);
     try{await student.waitForFunction(()=>window.__egoPracticeCopySpy.calls.length>0,undefined,{timeout:3000});}
     catch(error){waitError=String(error.message||error);}
    }
    const calls=await student.evaluate(()=>window.__egoPracticeCopySpy.calls.slice());
    const ok=structureOk&&!waitError&&calls.length===1&&calls[0]===expected.text;
    const record={slide:config.slide,role:'student',width:1366,height:768,theme:'light',id:config.id,track:config.track,promptIndex,
     sourceCount:expected.sourceCount,buttonCount:expected.buttonCount,indexes:expected.indexes,view:expected.view,
     summaryVisible:expected.summaryVisible,buttonVisible:expected.buttonVisible,buttonText:expected.buttonText,
     expectedLength:expected.text.length,expectedSha256:digest(expected.text),writeCalls:calls.length,
     copiedLengths:calls.map(value=>value.length),copiedSha256:calls.map(digest),exactMatch:ok,
     ...(waitError?{waitError}:{})};
    report.practiceCopies.push(record);check('brief copy sends the complete matching original prompt',ok,record);
   }
  }
 }finally{
  // Restore the clipboard first, even if a later UI restoration fails.
  const clipboardRestored=await student.evaluate(()=>{
   const state=window.__egoPracticeCopySpy;if(!state)return false;
   if(state.own)Object.defineProperty(state.clipboard,'writeText',state.own);
   else delete state.clipboard.writeText;
   const restored=state.clipboard.writeText===state.original;
   delete window.__egoPracticeCopySpy;return restored;
  });
  check('brief copy probe restores the original clipboard method',clipboardRestored);
  report.practiceCopyRestoration={clipboardRestored,trackRestored:null};
  if(savedTrack){
   await foreground(student);
   for(const saved of savedViews){
    const current=await student.evaluate(id=>Number(document.querySelector(`[data-practice-id="${id}"]`)?.dataset.view),saved.id);
    if(current===saved.view)continue;
    await student.click(`[data-track-choice="${saved.track}"]`);
    await student.click(`[data-practice-id="${saved.id}"] .practice-sections button >> nth=${saved.view}`);
   }
   const currentTrack=await student.evaluate(()=>document.querySelector('[data-track-choice][aria-pressed="true"]')?.dataset.trackChoice);
   if(currentTrack!==savedTrack)await student.click(`[data-track-choice="${savedTrack}"]`);
   await stable(student);
   const trackRestored=await student.evaluate(({track,views})=>document.querySelector('[data-track-choice][aria-pressed="true"]')?.dataset.trackChoice===track&&views.every(saved=>Number(document.querySelector(`[data-practice-id="${saved.id}"]`)?.dataset.view)===saved.view),{track:savedTrack,views:savedViews});
   report.practiceCopyRestoration.trackRestored=trackRestored;
   check('brief copy probe restores the participant track and panels',trackRestored);
  }
 }
}
