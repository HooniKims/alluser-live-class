// A visible scrollbar is not an acceptable substitute for a first-screen
// explanation. Practice slides have a separate, explicit reading contract.
export function firstScreenAudit({slide,role,width,height}={}){
 const applies=role==='student'&&width===1366&&height===768;
 if(!applies)return {applies:false,failures:[]};
 const viewport=document.querySelector('.slide-scroll'),root=document.querySelector('#slide'),failures=[];
 if(innerWidth!==width||innerHeight!==height)failures.push({kind:'wrong-first-screen-viewport',expected:{width,height},actual:{width:innerWidth,height:innerHeight}});
 if(!viewport||!root)return {applies:true,failures:[...failures,{kind:'missing-slide-viewport'}]};
 const bounds=viewport.getBoundingClientRect(),view={left:Math.max(0,bounds.left+viewport.clientLeft),top:Math.max(0,bounds.top+viewport.clientTop),right:Math.min(innerWidth,bounds.left+viewport.clientLeft+viewport.clientWidth),bottom:Math.min(innerHeight,bounds.top+viewport.clientTop+viewport.clientHeight)};
 const visible=el=>!!el&&el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
 const inside=r=>r.width>0&&r.height>0&&r.left>=view.left-1&&r.right<=view.right+1&&r.top>=view.top-1&&r.bottom<=view.bottom+1;
 const plain=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height});
 const textRects=el=>{const range=document.createRange();range.selectNodeContents(el);return [...range.getClientRects()].filter(r=>r.width>.5&&r.height>.5);};
 if(Math.abs(viewport.scrollTop)>1)failures.push({kind:'initial-scroll-position',scrollTop:viewport.scrollTop});
 const practice=!!root.querySelector('.practice-card'),metrics={scrollHeight:viewport.scrollHeight,clientHeight:viewport.clientHeight,scrollTop:viewport.scrollTop,view};
 if(!practice){
  if(viewport.scrollHeight>viewport.clientHeight+1)failures.push({kind:'explanation-needs-scroll',...metrics});
  return {applies:true,practice:false,failures,...metrics};
 }
 const card=[...root.querySelectorAll('.practice-card')].find(visible);
 if(!card)return {applies:true,practice:true,failures:[...failures,{kind:'missing-visible-practice-card'}],...metrics};
 const summary=card.querySelector('.practice-summary[data-practice-brief]');let instructionRects=[],buttons=[],goal=null;
 if(summary){
  const items=summary?[...summary.querySelectorAll('.brief-list li')]:[];
  if(!visible(summary)||items.length<3||items.length>5)failures.push({kind:'short-instructions-missing',items:items.length});
  const goalElement=summary?.querySelector('.practice-goal'),goalRects=goalElement?textRects(goalElement):[];
  const textLines=[];for(const r of goalRects)if(!textLines.some(line=>Math.min(line.bottom,r.bottom)-Math.max(line.top,r.top)>Math.min(line.height,r.height)/2))textLines.push(r);
  goal={text:goalElement?.textContent.trim()||'',rects:goalRects.map(plain),lines:textLines.length};
  if(!visible(goalElement)||!goal.text||!goalRects.length||goalRects.some(r=>!inside(r))||textLines.length!==1)failures.push({kind:'one-line-goal-outside-first-screen-or-wrapped',...goal});
  for(const [index,item] of items.entries())if(!visible(item)||!item.textContent.trim()||!textRects(item).length)failures.push({kind:'invisible-short-instruction',index});
  instructionRects=items.flatMap(textRects);
  if(!instructionRects.length||instructionRects.some(r=>!inside(r)))failures.push({kind:'short-instructions-outside-first-screen',rects:instructionRects.map(plain)});
  buttons=summary?[...summary.querySelectorAll('.brief-copy[data-prompt-index]')]:[];
  const expected=2;if(buttons.length!==expected)failures.push({kind:'missing-stage-copy-buttons',expected,actual:buttons.length});
 }else if(card.dataset.practiceId==='setup'){
  const steps=card.querySelector('.practice-steps'),folder=card.querySelector('.folder-card summary');
  if(!visible(steps)||!visible(folder)||!inside(folder.getBoundingClientRect()))failures.push({kind:'setup-folder-action-outside-first-screen'});
 }else{
  const prompt=[...card.querySelectorAll('.practice-copy .prompt-card')].find(visible),code=prompt?.querySelector('pre code,pre');
  const rects=code?textRects(code):[];instructionRects=rects.slice(0,1);
  if(!visible(code)||!instructionRects.length||!inside(instructionRects[0]))failures.push({kind:'instruction-start-outside-first-screen',rects:instructionRects.map(plain)});
  buttons=prompt?[...prompt.querySelectorAll('.copy-prompt')]:[];
  if(!buttons.length)failures.push({kind:'missing-visible-copy-button'});
 }
 const copyButtons=buttons.map(button=>{
  const r=button.getBoundingClientRect(),hit=inside(r)?document.elementFromPoint(r.left+r.width/2,r.top+r.height/2):null;
  const reachable=visible(button)&&inside(r)&&!!hit&&(hit===button||button.contains(hit));
  if(!reachable)failures.push({kind:'copy-button-outside-first-screen-or-covered',text:button.textContent,index:button.dataset.promptIndex||null,bounds:plain(r),coveredBy:hit?.id||hit?.className||null});
  return {text:button.textContent,index:button.dataset.promptIndex||null,reachable,bounds:plain(r)};
 });
 return {applies:true,practice:true,card:card.dataset.practiceId,goal,instructionRects:instructionRects.map(plain),copyButtons,failures,...metrics};
}

export async function runFirstScreenControls({student,move,viewport,media,foreground,stable,check,report}){
 await foreground(student);await viewport(student,1366,768);await media(student,'light','reduce');await move(0);await stable(student);
 // Desktop explanation slides are fixed-height flex columns. A height alone
 // can shrink to the available space, producing no negative input at all.
 // Keep the fixture in normal flow but make its actual minimum size mandatory.
 const overflowFixture=await student.evaluate(()=>{
  const marker=document.createElement('div');marker.id='ego-first-screen-control';
  for(const [property,value] of Object.entries({display:'block',position:'static',flex:'0 0 4000px',height:'4000px','min-height':'4000px','max-height':'none',width:'1px',margin:'0',padding:'0',border:'0','box-sizing':'border-box'}))marker.style.setProperty(property,value,'important');
  const slide=document.querySelector('#slide');slide.append(marker);
  const r=marker.getBoundingClientRect(),style=getComputedStyle(marker),parent=getComputedStyle(slide);
  return {height:r.height,display:style.display,flexShrink:style.flexShrink,minHeight:style.minHeight,parentDisplay:parent.display,parentDirection:parent.flexDirection};
 });
 let overflow;
 try{overflow={...await student.evaluate(firstScreenAudit,{slide:1,role:'student',width:1366,height:768}),fixture:overflowFixture};check('first-screen negative control rejects scrollable explanation',overflowFixture.height>=3999&&overflow.scrollHeight>overflow.clientHeight+1&&overflow.failures.some(x=>x.kind==='explanation-needs-scroll'),{fixture:overflowFixture,scrollHeight:overflow.scrollHeight,clientHeight:overflow.clientHeight});}
 finally{await student.evaluate(()=>document.querySelector('#ego-first-screen-control')?.remove());}
 await move(18);await stable(student);
 const saved=await student.evaluate(()=>[...document.querySelectorAll('.practice-card .brief-copy')].map((el,index)=>{const before={index,value:el.style.getPropertyValue('transform'),priority:el.style.getPropertyPriority('transform')};el.style.setProperty('transform','translateY(2000px)','important');return before;}));
 let buttons;
 try{buttons=await student.evaluate(firstScreenAudit,{slide:19,role:'student',width:1366,height:768});check('first-screen negative control rejects displaced copy buttons',saved.length>0&&buttons.failures.some(x=>x.kind==='copy-button-outside-first-screen-or-covered'));}
 finally{await student.evaluate(saved=>{const elements=[...document.querySelectorAll('.practice-card .brief-copy')];for(const before of saved){if(before.value)elements[before.index].style.setProperty('transform',before.value,before.priority);else elements[before.index].style.removeProperty('transform');}},saved);await stable(student);}
 report.firstScreenControls={overflow,buttons};
}
