import { escapeHTML as e, inline, promptHTML } from './markdown.js';
import { parseBlock, value, demoDurations } from './block-data.js';
import { folders } from './folders.js';
import { sceneHTML as legacyHTML } from './legacy-scenes.js';
import { demoHTML, mountDemo } from './demo.js';
export { parseBlock } from './block-data.js';
const replay='<button type="button" class="replay-scene" aria-label="장면 다시 재생">↻ 다시 보기</button>';
const wrap=(kind,body)=>`<section class="motion-scene v5-scene scene-${kind}" data-scene="${kind}">${replay}${body}</section>`;
const cap=text=>text?`<p class="scene-caption">${inline(text)}</p>`:'';
export function folderCard(id, label='', description='') {
  const folder=folders[id];if(!folder)return '';
  return `<details class="folder-card"><summary><span class="folder-icon" aria-hidden="true"></span><span><strong>${e(label || folder.name)}</strong><small>${e(description || `${folder.files.length}개 파일 · 연수용 가상 자료`)}</small></span><span aria-hidden="true">＋</span></summary><ul>${folder.files.map(file=>`<li>${e(file)}</li>`).join('')}</ul><a class="button" href="/downloads/${id}.zip" download>폴더 받기 ↓</a></details>`;
}
export function sceneHTML(kind, body='', options={}) {
  const d=parseBlock(body),v=key=>value(d,key),r=d.rows;
  if(['windows','break','loop'].includes(kind))return legacyHTML(kind);
  if(kind==='demo')return wrap(kind,demoHTML(d,options));
  if(kind==='hero')return wrap(kind,`<div class="hero-kicker">${inline(v('kicker'))}</div><div class="hero-line"><span class="hero-rise">${inline(v('line1'))}</span></div><div class="hero-line"><span class="hero-rise">${inline(v('line2'))}</span></div><div class="hero-outcomes">${(d.fields.item || []).map((x,i)=>`<div class="outcome"><span class="outcome-number">0${i+1}</span><span>${inline(x)}</span></div>`).join('')}</div>`);
  if(kind==='chapter')return wrap(kind,`<div class="chapter-camera"><span class="chapter-number">${e(v('number'))}</span><svg class="chapter-shape" viewBox="0 0 240 240" aria-hidden="true"><path d="M120 20 C175 20 220 65 220 120 C220 175 175 220 120 220 C65 220 20 175 20 120 C20 65 65 20 120 20Z"/></svg><div class="chapter-copy"><p>${inline(v('sub'))}</p><h2>${inline(v('title'))}</h2></div></div>`);
  if(kind==='compare')return wrap(kind,`<div class="compare-diagram"><section><div class="lane-label"><b>Chat</b></div><div class="scene-input">${inline(v('ask'))}</div><div class="chat-answer">${inline(v('chat'))}<div class="text-lines"><i></i><i></i><i></i></div></div><p class="compare-ending">${inline(v('chatEnd'))}</p></section><section><div class="lane-label"><b>Work</b></div><div class="scene-input">${inline(v('ask'))}</div><div class="work-plan">${v('work').split('|').map(x=>`<div><span>✓</span>${inline(x.trim())}</div>`).join('')}</div><div class="work-progress"><span></span></div><div class="work-file">${inline(v('workEnd'))}</div></section></div>${cap(v('caption'))}`);
  if(kind==='define')return wrap(kind,`<div class="definition">${d.lines.map((line,i)=>`<div class="definition-line"><small>0${i+1}</small><span>${inline(line).replace(/<strong>(.*?)<\/strong>/g,'<strong class="weight-sweep"><span>$1</span><b aria-hidden="true">$1</b></strong>')}</span></div>`).join('')}</div>`);
  if(kind==='evolution')return wrap(kind,`<div class="evolution-meter"><span>나</span><div><i></i></div><span>AI</span></div><svg class="evolution-line" viewBox="0 0 400 180" aria-hidden="true"><path d="M80 40 H320 V120 H80 Z M285 75 A15 15 0 1 1 255 75 A15 15 0 1 1 285 75 L300 105"/></svg><div class="evolution-stages">${r.map((x,i)=>`<article><small>0${i+1}</small><h2>${inline(x[0])}</h2><p>${inline(x[1])}</p><b>${inline(x[2])}</b></article>`).join('')}</div>`);
  if(kind==='anatomy')return wrap(kind,`<div class="anatomy-tools"><button class="anatomy-toggle" aria-expanded="false">분해</button><span>부품을 눌러 설명을 읽어요.</span></div><div class="anatomy-device" data-expanded="false">${r.map((x,i)=>`<button class="anatomy-part" data-part="${i}" aria-pressed="false"><span class="part-plate"><small>0${i+1}</small><b>${inline(x[0])}</b></span><span class="part-label"><b>${inline(x[1])}</b><span>${inline(x[2])}</span></span></button>`).join('')}</div><div class="anatomy-detail" aria-live="polite">${inline(r[0]?.[2] || '')}</div>`);
  if(kind==='agentlog')return wrap(kind,`<div class="agent-hud"><ol class="agent-lines">${r.map((x,i)=>`<li data-tag="${e(x[0])}"><time>00:${String(i*3).padStart(2,'0')}</time><b>${e(x[0])}</b><span>${inline(x[1])}</span></li>`).join('')}</ol><div class="agent-action"><svg class="agent-ring" viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="62"/><circle class="agent-progress" cx="70" cy="70" r="62" pathLength="100"/></svg><div class="agent-picture" data-picture="folder"><i></i><i></i><i></i><b>✓</b></div><span class="agent-counter">10 / 10</span><div class="agent-report">${inline(r.at(-1)?.[1] || '')}</div></div></div>${cap(v('caption'))}`);
  if(kind==='autonomy')return wrap(kind,`<div class="autonomy-levels">${r.map((x,i)=>`<button data-level="${i+1}" aria-pressed="${String(x[0]===v('today'))}"><small>${e(x[0])}${x[0]===v('today')?' · 오늘':''}</small><b>${inline(x[1])}</b><span>${inline(x[2])}</span></button>`).join('')}</div><label class="autonomy-slider">맡길 단계<input type="range" min="1" max="${r.length}" value="${e(v('today') || '1')}" aria-label="맡길 단계"></label><div class="autonomy-ratio"><span>나</span><div><i></i></div><span>AI</span></div>`);
  if(kind==='sort')return wrap(kind,`<div class="sort-bins">${[['good','잘하는 일'],['hard','아직 어려운 일']].map(([key,label])=>`<section><h2>${label}</h2>${r.filter(x=>x[0]===key).map(x=>`<div class="sort-card">${inline(x[1])}</div>`).join('')}</section>`).join('')}</div>`);
  if(kind==='usecases')return wrap(kind,`<div class="usecases">${r.map((x,i)=>`<details class="usecase"><summary><span>0${i+1}</span>${inline(x[0])}<b>＋</b></summary><div><section><small>맡길 일</small><p>${inline(x[1])}</p></section><section><small>내가 할 일</small><p>${inline(x[2])}</p></section></div></details>`).join('')}</div>`);
  if(kind==='formula')return wrap(kind,`<p class="formula-bad">${inline(v('bad'))}</p><div class="formula-pieces">${r.map((x,i)=>`<article><span class="piece-label tone-${i}">${inline(x[0])}</span><p>${inline(x[1])}</p></article>`).join('')}</div><div class="formula-complete">${promptHTML(r.map(x=>x[1]).join('\n'))}</div>`);
  if(kind==='decide')return wrap(kind,`<div class="decision-tree">${(d.fields.q || []).map((line,i)=>{const [q,a]=line.split('|').map(s=>s.trim());return `<div class="decision-row"><span class="decision-path" aria-hidden="true"></span><span class="decision-number">0${i+1}</span><p>${inline(q)}</p><b>${inline(a || '')}</b></div>`;}).join('')}</div>${cap(v('note'))}`);
  if(kind==='watch')return wrap(kind,`<div class="watch-screen"><div class="watch-bar"><i></i><i></i><i></i><span>진행 화면</span></div><div class="watch-content">${['see','do'].map(key=>`<div class="watch-${key}">${r.filter(x=>x[0]===key).map(x=>`<div class="watch-item"><b>${inline(x[1])}</b><p>${inline(x[2])}</p></div>`).join('')}</div>`).join('')}</div></div>`);
  if(kind==='rules')return wrap(kind,`<div class="rules-grid">${r.map((x,i)=>`<section class="rule-card"><span aria-hidden="true">${['◇','＋','✓'][i]}</span><h2>${inline(x[0])}</h2><p>${inline(x[1])}</p></section>`).join('')}</div>`);
  if(kind==='download')return wrap(kind,`<div class="folder-grid">${r.map(x=>folderCard(...x)).join('')}</div>`);
  if(kind==='findings')return wrap(kind,`<div class="findings-list">${r.map((x,i)=>`<article class="finding-card"><span class="finding-number">0${i+1}</span><div><h2>${inline(x[0])}</h2><p>${inline(x[1])}</p></div><small>찾았나요?</small></article>`).join('')}</div>${cap(v('caption'))}`);
  if(kind==='skill')return wrap(kind,`<div class="skill-diagram"><div class="one-off"><span class="eyebrow">한 번의 부탁</span><div class="loose-paper">${inline(v('left'))}<div class="paper-lines"></div></div><div class="one-off-memory"><div class="paper-ghost" aria-hidden="true"></div><span class="one-off-end">${inline(v('left'))}</span><p class="one-off-repeat">${inline(v('leftNote'))}</p></div></div><div class="skill-build"><span class="eyebrow">다시 쓰는 순서</span><div class="manual-stack"><i class="manual-paper"></i><i class="manual-paper"></i><i class="manual-paper"></i><div class="manual-cover"><small>업무 매뉴얼 초안</small><strong>${inline(v('right'))}</strong><span>검토 → 저장</span></div></div><div class="new-chat"><span>새 대화</span><div class="installed-skill">${inline(v('rightNote'))}</div></div></div></div>${cap(v('caption'))}`);
  if(kind==='mywork')return wrap(kind,`<div class="mywork-tabs" role="tablist" aria-label="내 업무">${r.map((x,i)=>`<button role="tab" id="work-tab-${i}" aria-controls="work-panel-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-work="${i}">${inline(x[0])}</button>`).join('')}</div>${r.map((x,i)=>`<div role="tabpanel" id="work-panel-${i}" aria-labelledby="work-tab-${i}" ${i?'hidden':''}>${promptHTML(x[1])}</div>`).join('')}`);
  if(kind==='flow')return wrap(kind,`<div class="flow-path">${r.map((x,i)=>`<div class="flow-stop"><span class="flow-line"></span><span class="flow-dot"></span><small>0${i+1}</small><b>${inline(x[0])}</b><p class="flow-description">${inline(x[1])}</p></div>`).join('')}</div>`);
  return '';
}

export function mountScenes(root, reduced=false, options={}) {
  const gsap=globalThis.gsap, scenes=[...root.querySelectorAll('[data-scene]')], contexts=new Map(), demos=[], cleanups=[];
  const state={expanded:false,selected:0};
  function anatomy(scene, expanded, selected=0) {
    state.expanded=expanded;state.selected=selected;
    const device=scene.querySelector('.anatomy-device');device.dataset.expanded=String(expanded);
    scene.querySelector('.anatomy-toggle').textContent=expanded?'조립':'분해';scene.querySelector('.anatomy-toggle').setAttribute('aria-expanded',String(expanded));
    const mobile=scene.clientWidth<500;
    const parts=[...scene.querySelectorAll('.anatomy-part')];
    for(const [i,part] of parts.entries()){
      part.setAttribute('aria-pressed',String(selected===i));
      // Six plates remain in the DOM in both views. Only transforms are tweened.
      gsap.to(part,{x:expanded?0:(mobile?12:80)-i*5,y:expanded?0:110-i*53,z:expanded?0:i*14,rotationX:expanded?0:52,rotationZ:expanded?0:-24,scale:expanded?1:.78,duration:reduced?0:1.3,ease:'expo.inOut',overwrite:true});
    }
    scene.querySelector('.anatomy-detail').textContent=parts[selected]?.querySelector('.part-label').textContent || '';
  }
  function play(scene) {
    if(scene.dataset.scene==='demo'){demos.find(x=>x.element===scene)?.restart();return;}
    contexts.get(scene)?.revert();
    scene.dataset.playing=reduced?'final':'playing';
    const ctx=gsap.context(()=>{
      const q=s=>[...scene.querySelectorAll(s)], tl=gsap.timeline({defaults:{duration:.85,ease:'power3.out'},onComplete:()=>scene.dataset.playing='final'});
      const enter=(s,at=0,extra={})=>{if(q(s).length)tl.from(q(s),{opacity:0,y:28,stagger:.18,...extra},at);};
      const k=scene.dataset.scene;
      if(k==='hero'){enter('.hero-rise',0,{y:90,duration:1.3,stagger:.35});enter('.outcome',1.5);}
      if(k==='chapter'){
        tl.from(q('.chapter-number'),{scale:.12,rotation:-45,opacity:0,duration:1.6},0).to(q('.chapter-shape path'),{morphSVG:'M20 20 H220 V220 H20 Z',duration:1.4},.7).to(q('.chapter-shape path'),{morphSVG:'M120 20 L230 220 H10 Z',duration:1.3},2.1).fromTo(q('.chapter-camera'),{scale:1.12},{scale:1,duration:1.5},3.2);enter('.chapter-copy',2.8,{x:50});
        tl.to(q('.chapter-number'),{scale:1.2,x:12,duration:1.4},2.5);
      }
      if(k==='define'){
        enter('.definition-line',0,{y:40,stagger:.75});tl.from(q('.weight-sweep b'),{clipPath:'inset(0 100% 0 0)',duration:1,stagger:.7},.7);tl.from(q('.weight-sweep'),{scale:.93,stagger:.7},.7);tl.to(q('.definition-line'),{x:0,y:0,stagger:.1,duration:1},4.2);
      }
      if(k==='compare'){enter('.scene-input');enter('.chat-answer',.7);enter('.work-plan>div',1,{x:55,stagger:.55});tl.from(q('.work-progress span'),{scaleX:0,duration:2},1);enter('.work-file',3.6,{x:100,y:20,ease:'back.out(1.4)'});enter('.compare-ending,.scene-caption',4.3);}
      if(k==='evolution'){
        const shapes=['M65 30 H335 V125 H230 L190 155 V125 H65 Z','M170 145 V70 C170 50 190 50 190 70 V30 C190 10 210 10 210 30 V65 C210 40 230 40 230 65 V75 C230 50 250 50 250 75 V100 C250 140 225 160 200 160 Z','M110 75 A90 65 0 1 1 185 155 M185 155 L215 125 M185 155 L220 160 M110 75 L80 90 M110 75 L115 40'];
        q('.evolution-stages article').forEach((el,i)=>{tl.fromTo(el,{opacity:.24,y:12},{opacity:1,y:0,duration:.7},i*1.35);if(i<3)tl.to(el,{opacity:.4,duration:.6},(i+1)*1.35);});
        shapes.forEach((d,i)=>tl.to(q('.evolution-line path'),{morphSVG:d,duration:1.2},(i+1)*1.35));tl.fromTo(q('.evolution-meter i'),{xPercent:0},{xPercent:300,duration:5,ease:'power3.inOut'},0);
      }
      if(k==='anatomy'){anatomy(scene,state.expanded,state.selected);enter('.anatomy-device',0,{scale:.9});}
      if(k==='agentlog'){
        q('.agent-lines li').forEach((el,i)=>{tl.from(el,{clipPath:'inset(0 100% 0 0)',opacity:0,duration:.4},i*.43);tl.call(()=>{scene.querySelector('.agent-counter').textContent=`${i+1} / ${q('.agent-lines li').length}`;scene.querySelector('.agent-picture').dataset.picture=['folder','folder','check','check','web','web','check','file','check','report'][i] || 'report';},[],i*.43);});
        tl.from(q('.agent-progress'),{strokeDashoffset:100,duration:4.7,ease:'none'},0);enter('.agent-report',4.5);
      }
      if(k==='autonomy'){enter('.autonomy-levels button',0,{x:30});}
      if(k==='sort'){enter('.sort-card',.3,{y:-120,x:i=>i%2?65:-65,rotation:i=>i%2?5:-5,stagger:.3,duration:1.3,ease:'power3.out'});}
      if(k==='formula'){tl.to(q('.formula-bad'),{x:8,repeat:3,yoyo:true,duration:.09},0).to(q('.formula-bad'),{opacity:.25},.5);enter('.formula-pieces article',.8,{x:i=>i%2?90:-90,rotation:i=>i%2?4:-4,stagger:.4});enter('.formula-complete',3.3);}
      if(k==='decide'){enter('.decision-row',0,{stagger:.9});tl.from(q('.decision-path'),{scaleY:0,transformOrigin:'top',stagger:.9},.3);enter('.decision-row>b',.8,{scale:.6,stagger:.9});enter('.scene-caption',3.2);}
      if(k==='watch')enter('.watch-item',.3,{stagger:.6});
      if(k==='rules')enter('.rule-card',.2,{stagger:.7});
      if(k==='findings')enter('.finding-card',0,{x:50,stagger:.5});
      if(k==='download'||k==='usecases'||k==='mywork')enter('.folder-card,.usecase,.mywork-tabs button',.1);
      if(k==='skill'){tl.fromTo(q('.loose-paper'),{opacity:1,x:0,y:0},{opacity:0,x:-120,y:-150,rotation:-40,duration:1.3},.7);enter('.one-off-memory',1.8);enter('.manual-paper',.4,{x:100,y:-60,stagger:.35});enter('.manual-cover',1.8);enter('.new-chat',3);enter('.scene-caption',4);}
      if(k==='flow'){enter('.flow-stop',0,{stagger:.6});tl.from(q('.flow-line'),{scaleX:0,stagger:.6},0);}
      if(k==='windows'){enter('.mini-window',0,{stagger:.6});enter('.window-route>span',2,{stagger:.5});}
      if(k==='break')enter('.break-clock',0,{scale:.95});
      if(reduced)tl.progress(1);else if(tl.duration()<2)tl.to({},{duration:2-tl.duration()});
    },scene);contexts.set(scene,ctx);
  }
  for(const scene of scenes){
    if(scene.dataset.scene==='demo'){const demo=mountDemo(scene,reduced,options);demos.push(demo);cleanups.push(()=>demo.dispose());}
    else play(scene);
    const click=event=>{
      if(event.target.closest('.replay-scene')){play(scene);return;}
      if(event.target.closest('.anatomy-toggle,[data-part]')){
        const expanded=event.target.closest('.anatomy-toggle')?!state.expanded:true,selected=event.target.closest('[data-part]')?Number(event.target.closest('[data-part]').dataset.part):state.selected;
        anatomy(scene,expanded,selected);if(options.role==='host')options.onControl?.({type:'anatomy',expanded,selected});
      }
      const level=event.target.closest('[data-level]');if(level){scene.querySelector('input').value=level.dataset.level;setLevel(scene);}
      const tab=event.target.closest('[data-work]');if(tab)selectWork(scene,Number(tab.dataset.work));
    };
    scene.addEventListener('click',click);cleanups.push(()=>scene.removeEventListener('click',click));
    if(scene.dataset.scene==='autonomy'){const input=scene.querySelector('input');const change=()=>setLevel(scene);input.addEventListener('input',change);cleanups.push(()=>input.removeEventListener('input',change));setLevel(scene);}
    if(scene.dataset.scene==='mywork'){const key=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||!e.target.matches('[role=tab]'))return;e.preventDefault();e.stopPropagation();const tabs=[...scene.querySelectorAll('[role=tab]')],i=tabs.indexOf(e.target),next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;selectWork(scene,next);tabs[next].focus();};scene.addEventListener('keydown',key);cleanups.push(()=>scene.removeEventListener('keydown',key));}
  }
  function selectWork(scene,index){scene.querySelectorAll('[data-work]').forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1;});scene.querySelectorAll('[role=tabpanel]').forEach((p,i)=>p.hidden=i!==index);}
  function setLevel(scene){const level=Number(scene.querySelector('input').value);scene.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.level)===level)));gsap.to(scene.querySelector('.autonomy-ratio i'),{scaleX:(5-level)/5,duration:reduced?0:.65,ease:'power3.out',overwrite:true});}
  return {play,dispose(){contexts.forEach(ctx=>ctx.revert());cleanups.forEach(fn=>fn());gsap.killTweensOf(root.querySelectorAll('*'));},finish(){reduced=true;scenes.filter(s=>s.dataset.scene!=='demo').forEach(play);},sync(room){demos.forEach(d=>d.sync(room));const scene=root.querySelector('[data-scene=anatomy]');if(scene&&room.anatomy)anatomy(scene,room.anatomy.expanded,room.anatomy.selected);},demos};
}
