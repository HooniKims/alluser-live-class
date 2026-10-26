import { escapeHTML as e, inline, promptHTML } from './markdown.js';
import { parseBlock, value } from './block-data.js';
import { folders } from './folders.js';
import { demoHTML, mountDemo } from './demo.js';
import { introHTML, mountIntro } from './intro.js';
export { parseBlock } from './block-data.js';
const replay='<button type="button" class="replay-scene" aria-label="장면 다시 재생">↻ 다시 보기</button>';
const wrap=(kind,body)=>`<section class="motion-scene ${['windows','break'].includes(kind)?'':'v5-scene'} scene-${kind}" data-scene="${kind}">${replay}${body}</section>`;
const cap=text=>text?`<p class="scene-caption">${inline(text)}</p>`:'';
export function folderCard(id, label='', description='') {
  const folder=folders[id];if(!folder)return '';
  return `<details class="folder-card"><summary><span class="folder-icon" aria-hidden="true"></span><span><strong>${e(label || folder.name)}</strong><small>${e(description || `${folder.files.length}개 파일 · 연수용 가상 자료`)}</small></span><span aria-hidden="true">＋</span></summary><ul>${folder.files.map(file=>`<li>${e(file)}</li>`).join('')}</ul><a class="button" href="/downloads/${id}.zip" download>폴더 받기 ↓</a></details>`;
}
export function sceneHTML(kind, body='', options={}) {
  const d=parseBlock(body),v=key=>value(d,key),r=d.rows;
  if(kind==='break') return wrap(kind,`<div class="break-clock" role="timer" aria-label="휴식 타이머"><svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="184"/><circle class="break-progress" cx="200" cy="200" r="184" pathLength="100"/></svg><div><span>5분 쉬어 가요</span><b>05:00</b><p class="break-status">정지 상태 · 강사가 시작하면 함께 흘러가요</p></div></div>`);
  if(kind==='windows') return wrap(kind,`<div class="window-layout"><div class="mini-window meeting-window"><div class="window-bar">화상회의</div><div class="meeting-person"><span>강사</span></div><span class="window-foot">설명 듣기</span></div><div class="mini-window platform-window"><div class="window-bar">라이브 클래스</div><div class="mini-prompt"><i></i><i></i><b>복사 ↗</b></div><span class="window-foot">자료와 실습 카드</span></div><div class="mini-window app-window"><div class="window-bar">ChatGPT 앱 · Work</div><div class="mini-result"><b>붙여넣기</b><span>✓ 파일 열기</span></div><span class="window-foot">맡기고 검토하기</span></div></div><svg class="scene-cursor" viewBox="0 0 40 48" aria-hidden="true"><path d="M4 3L33 29L20 30L15 43Z"/><circle cx="8" cy="9" r="7"/></svg><div class="window-route">${['복사','붙여넣기','확인','체크인'].map((s,i)=>`<span><small>${i+1}</small>${s}${i<3?'<i>→</i>':''}</span>`).join('')}</div>`);
  if(['everyday','personalize'].includes(kind))return wrap(kind,introHTML(kind,d));
  if(kind==='demo')return wrap(kind,demoHTML(d,options));
  if(kind==='hero')return wrap(kind,`<div class="hero-kicker">${inline(v('kicker'))}</div><div class="hero-line"><span class="hero-rise"><span class="hero-latin">${inline(v('line1'))}</span></span></div><div class="hero-line"><span class="hero-rise">${inline(v('line2'))}</span></div><div class="hero-outcomes">${(d.fields.item || []).map((x,i)=>`<div class="outcome"><span class="outcome-number">0${i+1}</span><span>${inline(x)}</span></div>`).join('')}</div>`);
  if(kind==='chapter')return wrap(kind,`<div class="chapter-camera"><span class="chapter-number">${e(v('number'))}</span><svg class="chapter-shape" viewBox="0 0 240 240" aria-hidden="true"><path d="M120 20 C175 20 220 65 220 120 C220 175 175 220 120 220 C65 220 20 175 20 120 C20 65 65 20 120 20Z"/></svg><div class="chapter-copy"><p>${inline(v('sub'))}</p><h2>${inline(v('title'))}</h2></div></div>`);
  if(kind==='team')return wrap(kind,`<div class="team-stage"><section class="solo-work"><h2>${inline(v('single'))}</h2><div class="task-window"><header><span class="window-dots" aria-hidden="true">● ● ●</span>한 AI의 작업 창</header><ol>${r.map(x=>`<li class="solo-line"><b>${inline(x[0])}</b><span>${inline(x[1])}</span></li>`).join('')}</ol><footer>같은 AI가 다음 단계를 이어 가요.</footer></div></section><section class="team-work"><h2>${inline(v('team'))}</h2><div class="team-chain">${r.map((x,i)=>`<div class="role-window"><header><span class="role-dots" aria-hidden="true">● ● ●</span>${inline(x[2])}</header><div class="handoff-file"><span class="sheet-icon" aria-hidden="true"></span>${inline(x[3] || '')}</div></div>${i<r.length-1?'<div class="handoff-arrow" aria-label="다음 담당에게 파일 전달"><i class="sheet-icon transfer-token" aria-hidden="true"></i>↓ <span>파일 전달</span></div>':''}`).join('')}</div></section></div>${cap(v('caption'))}`);
  if(kind==='results')return wrap(kind,`<div class="result-folder"><header class="folder-path"><span class="folder-icon" aria-hidden="true"></span><b>${inline(v('folder'))}</b></header><p class="preview-notice">${inline(v('notice'))}</p><div class="file-previews">${r.map(x=>`<article class="file-preview"><header><span class="sheet-icon" aria-hidden="true"></span><h2>${inline(x[0])}</h2></header><div class="file-paper"><h3>${inline(x[1])}</h3>${x.slice(2).map(line=>`<p>${inline(line)}</p>`).join('')}</div></article>`).join('')}</div></div>${cap(v('caption'))}`);
  if(kind==='revision')return wrap(kind,`<p class="revision-issue">${inline(v('issue'))}</p><div class="revision-stage"><section class="rule-editor"><header><span>${inline(v('file'))}</span><span class="rule-saved">✓ 검토 · 저장</span></header><div class="rule-code"><strong class="rule-title"># ${inline(v('title'))}</strong><div class="rule-context"><span class="rule-section">## 할 일</span><span>${inline(v('task'))}</span></div><span class="rule-section">## 확인 기준</span><div class="removed-rule"><span aria-hidden="true">−</span><del>${inline(v('old'))}</del></div><div class="added-rule"><span aria-hidden="true">＋</span><ins>${inline(v('new'))}</ins></div><span class="rule-unchanged">− ${inline(v('keep'))}</span></div></section><div class="revision-arrow" aria-label="새 자료에서 적용 확인">→</div><section class="revised-results"><header><span class="folder-icon" aria-hidden="true"></span>${inline(v('folder'))}</header>${r.map(x=>`<div class="revised-file"><b><span class="sheet-icon" aria-hidden="true"></span>${inline(x[0])}</b><p>${inline(x[1])}</p></div>`).join('')}<span class="verified-rule">✓ 새 자료와 대조</span></section></div>${cap(v('caption'))}`);
  if(kind==='worksheet')return wrap(kind,`<form class="work-sheet" data-sheet="${e(v('id'))}"><header><h2>${inline(v('heading'))}</h2><span>이 탭에만 저장돼요</span></header><p class="sheet-intro">${inline(v('intro'))}</p><div class="sheet-fields">${r.map((x,i)=>`<label class="sheet-row"><span class="sheet-label">${inline(x[0])}</span><span class="sheet-answer"><span class="sheet-question">${inline(x[1])}</span><input type="text" data-answer="${i}" aria-label="${e(x[0])}" placeholder="${e(x[2] || '')}" maxlength="100" autocomplete="off"></span></label>`).join('')}</div></form>${cap(v('caption'))}`);
  if(kind==='compare')return wrap(kind,`<div class="compare-diagram"><section><div class="lane-label"><b>Chat</b></div><div class="scene-input">${inline(v('ask'))}</div><div class="chat-answer">${inline(v('chat'))}<div class="text-lines"><i></i><i></i><i></i></div></div><p class="compare-ending">${inline(v('chatEnd'))}</p></section><section><div class="lane-label"><b>Work</b></div><div class="scene-input">${inline(v('ask'))}</div><div class="work-plan">${v('work').split('|').map(x=>`<div><span>✓</span>${inline(x.trim())}</div>`).join('')}</div><div class="work-progress"><span></span></div><div class="work-file">${inline(v('workEnd'))}</div></section></div>${cap(v('caption'))}`);
  if(kind==='define')return wrap(kind,`<div class="definition"><div class="definition-lines">${d.lines.map((line,i)=>`<div class="definition-line"><small>0${i+1}</small><span>${inline(line).replace(/<strong>(.*?)<\/strong>/g,'<strong class="weight-sweep"><span>$1</span><b aria-hidden="true">$1</b></strong>')}</span></div>`).join('')}</div><p class="definition-sentence">${d.lines.map(inline).join(' ')}</p></div>`);
  if(kind==='evolution') {
    // Independent integer-grid icons: never interpolate incompatible path topology.
    const icons=[
      'M80 44 H320 V132 H80 Z M112 68 H224 M112 88 H200 M274 68 A18 18 0 1 1 274 104 A18 18 0 1 1 274 68 M288 100 L306 118',
      'M96 28 H304 V124 H216 L176 156 V124 H96 Z M132 64 H268 M132 88 H232',
      'M128 52 H272 V144 H128 Z M200 28 V52 M184 28 H216 M160 84 H176 M224 84 H240 M168 116 H232 M104 76 H128 M272 76 H296 M104 76 V120 M296 76 V120',
      'M132 52 C168 16 240 20 272 56 M248 56 H272 V32 M272 128 C232 164 160 160 128 124 M128 148 V124 H152 M168 88 L192 112 L232 68'
    ];
    return wrap(kind,`<div class="evolution-meter"><span>나</span><div><i></i></div><span>AI</span></div><svg class="evolution-line" viewBox="0 0 400 180" aria-hidden="true">${icons.map((d,i)=>`<path class="evolution-icon" data-icon="${i}" d="${d}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg><div class="evolution-stages">${r.map((x,i)=>`<article><small>0${i+1}</small><h2>${inline(x[0])}</h2><p>${inline(x[1])}</p><b>${inline(x[2])}</b></article>`).join('')}</div>`);
  }
  if(kind==='anatomy')return wrap(kind,`<div class="anatomy-tools"><button class="anatomy-toggle" aria-expanded="false">분해</button><span>부품을 눌러 설명을 읽어요.</span></div><div class="anatomy-device" data-expanded="false"><svg class="anatomy-leaders" aria-hidden="true">${r.map(()=>'<path pathLength="1"/>').join('')}</svg><div class="anatomy-core"><small>일을 해내는</small><b>에이전트</b></div>${r.map((x,i)=>`<button class="anatomy-part" data-part="${i}" aria-pressed="false"><span class="part-plate"><small>0${i+1}</small><b>${inline(x[0])}</b></span><span class="part-label"><b>${inline(x[1])}</b><span>${inline(x[2])}</span></span></button>`).join('')}</div><div class="anatomy-detail" aria-live="polite">${inline(r[0]?.[2] || '')}</div>`);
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
  function anatomy(scene, expanded, selected=0, immediate=false) {
    state.expanded=expanded;state.selected=selected;
    const device=scene.querySelector('.anatomy-device'),parts=[...device.querySelectorAll('.anatomy-part')];
    scene.querySelector('.anatomy-toggle').textContent=expanded?'조립':'분해';scene.querySelector('.anatomy-toggle').setAttribute('aria-expanded',String(expanded));
    parts.forEach((part,i)=>part.setAttribute('aria-pressed',String(selected===i)));
    scene.querySelector('.anatomy-detail').textContent=[...(parts[selected]?.querySelector('.part-label').children || [])].map(el=>el.textContent).join(' · ');
    const w=device.clientWidth,mobile=matchMedia('(max-width:600px)').matches||w<480,key=`${expanded}:${w}`;
    if(device.dataset.layout===key)return;
    device.dataset.layout=key;device.dataset.expanded=String(expanded);
    const pw=mobile?90:100,ph=pw*Math.sqrt(3)/2,h=expanded?(mobile?900:288):(mobile?320:270),cx=w/2,cy=expanded&&mobile?58:h/2;
    device.style.height=`${h}px`;device.style.setProperty('--part-width',`${pw}px`);device.style.setProperty('--label-width',`${mobile?w-130:Math.max(110,w*.29-80)}px`);
    gsap.set(scene.querySelector('.anatomy-core'),{x:cx-pw/2,y:cy-ph/2,width:pw,height:ph});
    const svg=device.querySelector('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const vectors=[[0,-1],[.866,-.5],[.866,.5],[0,1],[-.866,.5],[-.866,-.5]];
    const spread=[[-1,-1],[1,-1],[1,0],[1,1],[-1,1],[-1,0]];
    parts.forEach((part,i)=>{
      const [dx,dy]=vectors[i],side=spread[i][0];
      const x=expanded?(mobile?62:cx+side*w*.21):cx+dx*(ph+3),y=expanded?(mobile?190+i*130:cy+spread[i][1]*90):cy+dy*(ph+3);
      part.dataset.side=mobile?'right':side<0?'left':'right';
      gsap.to(part,{x:x-pw/2,y:y-ph/2,rotation:0,scale:1,duration:reduced||immediate?0:1.15,delay:reduced||immediate?0:i*.065,ease:expanded?'back.out(1.35)':'power3.inOut',overwrite:true});
      if(!reduced&&!immediate&&expanded)gsap.fromTo(part.querySelector('.part-plate'),{rotation:side*-9},{rotation:0,duration:1.4,delay:i*.065,ease:'elastic.out(1,.55)',overwrite:true});
      gsap.to(part.querySelector('.part-label'),{autoAlpha:expanded?1:0,duration:reduced||immediate?0:.4,delay:reduced||immediate?0:expanded?.65+i*.065:0,overwrite:true});
      const line=svg.children[i];line.setAttribute('d',mobile&&expanded?`M ${cx} ${cy+ph/2} V 120 H 8 V ${y} H ${x-pw/2}`:`M ${cx} ${cy} L ${x} ${y}`);
      gsap.fromTo(line,{strokeDashoffset:expanded?1:0},{strokeDashoffset:expanded?0:1,duration:reduced||immediate?0:.7,delay:reduced||immediate?0:expanded?.3+i*.065:0,overwrite:true});
    });
  }
  function play(scene) {
    if(['demo','everyday','personalize'].includes(scene.dataset.scene)){demos.find(x=>x.element===scene)?.restart();return;}
    contexts.get(scene)?.revert();
    scene.dataset.playing=reduced?'final':'playing';
    const ctx=gsap.context(()=>{
      const q=s=>[...scene.querySelectorAll(s)], tl=gsap.timeline({defaults:{duration:.85,ease:'power3.out'},onComplete:()=>scene.dataset.playing='final'});
      const enter=(s,at=0,extra={})=>{if(q(s).length)tl.from(q(s),{opacity:0,y:28,stagger:.18,...extra},at);};
      const k=scene.dataset.scene;
      if(k==='hero'){enter('.hero-rise',0,{y:90,duration:1.3,stagger:.35});enter('.outcome',1.5);}
      if(k==='chapter'){
        tl.from(q('.chapter-number'),{scale:.12,rotation:-45,opacity:0,duration:1.6},0).to(q('.chapter-shape path'),{morphSVG:'M20 20 H220 V220 H20 Z',duration:1.4},.7).to(q('.chapter-shape path'),{morphSVG:'M120 20 L230 220 H10 Z',duration:1.3},2.1).fromTo(q('.chapter-camera'),{scale:1.12},{scale:1,duration:1.5},3.2);enter('.chapter-copy',2.8,{x:50});
        tl.to(q('.chapter-number'),{scale:6,x:120,opacity:0,duration:1.5,ease:'expo.in'},2.4).set(q('.chapter-number'),{scale:1,x:0},3.9).to(q('.chapter-number'),{opacity:1,duration:.8},4);
      }
      if(k==='define'){
        enter('.definition-line',0,{y:40,stagger:.75});tl.from(q('.weight-sweep b'),{clipPath:'inset(0 100% 0 0)',duration:1,stagger:.7},.7);tl.from(q('.weight-sweep'),{scale:.93,stagger:.7},.7);tl.to(q('.definition-line'),{y:i=>(2-i)*24,scale:.72,opacity:0,stagger:.08,duration:.85},4.2);enter('.definition-sentence',4.8,{y:25,duration:1});
      }
      if(k==='compare'){enter('.scene-input');enter('.chat-answer',.7);enter('.work-plan>div',1,{x:55,stagger:.55});tl.from(q('.work-progress span'),{scaleX:0,duration:2},1);enter('.work-file',3.6,{x:100,y:20,ease:'back.out(1.4)'});enter('.compare-ending,.scene-caption',4.3);}
      if(k==='evolution'){
        const icons=q('.evolution-icon');
        tl.set(icons,{opacity:0,scale:.96,svgOrigin:'200 90'},0).set(icons[0],{opacity:1,scale:1},0);
        q('.evolution-stages article').forEach((el,i)=>{tl.fromTo(el,{opacity:.24,y:12},{opacity:1,y:0,duration:.7},i*1.35);if(i<3)tl.to(el,{opacity:.4,duration:.6},(i+1)*1.35);});
        icons.slice(1).forEach((icon,i)=>{
          tl.to(icons[i],{opacity:0,scale:1.04,duration:.6},(i+1)*1.35);
          tl.to(icon,{opacity:1,scale:1,duration:.6},(i+1)*1.35);
        });
        tl.fromTo(q('.evolution-meter i'),{xPercent:0},{xPercent:300,duration:5,ease:'power3.inOut'},0);tl.to(q('.evolution-stages article'),{opacity:1,duration:.5},5);
      }
      if(k==='anatomy'){delete scene.querySelector('.anatomy-device').dataset.layout;anatomy(scene,state.expanded,state.selected,true);}
      if(k==='agentlog'){
        q('.agent-lines li').forEach((el,i)=>{tl.from(el,{clipPath:'inset(0 100% 0 0)',opacity:0,duration:.4},i*.43);tl.call(()=>{scene.querySelector('.agent-counter').textContent=`${i+1} / ${q('.agent-lines li').length}`;scene.querySelector('.agent-picture').dataset.picture=['folder','folder','check','check','web','web','check','file','check','report'][i] || 'report';},[],i*.43);});
        tl.from(q('.agent-progress'),{strokeDashoffset:100,duration:4.7,ease:'none'},0);enter('.agent-report',4.5);
      }
      if(k==='autonomy'){enter('.autonomy-levels button',0,{x:30});}
      if(k==='sort'){enter('.sort-card',.3,{y:-120,x:i=>i%2?65:-65,rotation:i=>i%2?5:-5,stagger:.3,duration:1.3,ease:'power3.out'});}
      if(k==='formula'){tl.to(q('.formula-bad'),{x:8,repeat:3,yoyo:true,duration:.09},0).to(q('.formula-bad'),{opacity:.25},.5).to(q('.formula-bad'),{opacity:1,duration:.6},3.4);enter('.formula-pieces article',.8,{x:i=>i%2?90:-90,rotation:i=>i%2?4:-4,stagger:.4});enter('.formula-complete',3.3);}
      if(k==='decide'){enter('.decision-row',0,{stagger:.9});tl.from(q('.decision-path'),{scaleY:0,transformOrigin:'top',stagger:.9},.3);enter('.decision-row>b',.8,{scale:.6,stagger:.9});enter('.scene-caption',3.2);}
      if(k==='watch')enter('.watch-item',.3,{stagger:.6});
      if(k==='flip'){q('.flip-card').forEach(b=>{b.setAttribute('aria-pressed','false');b.querySelector('.flip-front').hidden=false;b.querySelector('.flip-back').hidden=true;});enter('.flip-grid',.1,{y:20});}
      if(k==='rules')enter('.rule-card',.2,{stagger:.7});
      if(k==='findings')enter('.finding-card',0,{x:50,stagger:.5});
      if(k==='team'){
        enter('.solo-line',.3,{y:18,stagger:.8});
        enter('.role-window',2.8,{y:0,x:30,stagger:1});
        enter('.handoff-arrow',3.4,{y:-16,stagger:1});
        enter('.handoff-file',3.1,{x:-24,y:0,stagger:1});
        tl.fromTo(q('.transfer-token'),{autoAlpha:0,y:-18},{autoAlpha:1,y:18,duration:.65,stagger:1},3.3).to(q('.transfer-token'),{autoAlpha:0,duration:.15,stagger:1},3.95);
        enter('.scene-caption',5.2);
      }
      // The finished files are present from the first frame; only the review cue enters.
      if(k==='results')enter('.scene-caption',1.8);
      if(k==='revision'){
        tl.from(q('.removed-rule del'),{textDecorationColor:'transparent',duration:.7},.6);
        enter('.added-rule',1.3,{x:-18,y:0,stagger:.6});enter('.rule-saved',2.8);
        enter('.revision-arrow',3.4,{x:-18,y:0});enter('.revised-results',3.8,{x:35,y:0});
        enter('.verified-rule',4.5,{stagger:.4});enter('.scene-caption',5.1);
      }
      if(k==='worksheet')enter('.work-sheet',0,{y:12});
      if(k==='download'||k==='usecases'||k==='mywork')enter('.folder-card,.usecase,.mywork-tabs button',.1);
      if(k==='skill'){tl.fromTo(q('.loose-paper'),{opacity:1,x:0,y:0},{opacity:0,x:-120,y:-150,rotation:-40,duration:1.3},.7);enter('.one-off-memory',1.8);enter('.manual-paper',.4,{x:100,y:-60,stagger:.35});enter('.manual-cover',1.8);enter('.new-chat',3);enter('.scene-caption',4);}
      if(k==='flow'){enter('.flow-stop',0,{stagger:.6});tl.from(q('.flow-line'),{scaleX:0,stagger:.6},0);}
      if(k==='windows'){enter('.mini-window',0,{stagger:.6});enter('.window-route>span',2,{stagger:.5});}
      if(k==='break')enter('.break-clock',0,{scale:.95});
      if(reduced)tl.progress(1);else if(tl.duration()<2)tl.to({},{duration:2-tl.duration()});
    },scene);contexts.set(scene,ctx);
  }
  for(const scene of scenes){
    if(['demo','everyday','personalize'].includes(scene.dataset.scene)){const demo=scene.dataset.scene==='demo'?mountDemo(scene,reduced,options):mountIntro(scene,reduced,options);demos.push(demo);cleanups.push(()=>demo.dispose());}
    else play(scene);
    if(scene.dataset.scene==='worksheet'){
      const form=scene.querySelector('.work-sheet'),key=`worksheet:${options.storageKey}:${form.dataset.sheet}`;
      let answers={};try{const saved=JSON.parse(sessionStorage.getItem(key) || '{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))answers=saved;}catch{}
      form.querySelectorAll('[data-answer]').forEach(input=>input.value=typeof answers[input.dataset.answer]==='string'?answers[input.dataset.answer]:'');
      const save=event=>{if(!event.target.matches('[data-answer]'))return;answers[event.target.dataset.answer]=event.target.value;try{sessionStorage.setItem(key,JSON.stringify(answers));}catch{}};
      const preventSubmit=event=>event.preventDefault();form.addEventListener('submit',preventSubmit);cleanups.push(()=>form.removeEventListener('submit',preventSubmit));
      form.addEventListener('input',save);cleanups.push(()=>form.removeEventListener('input',save));
    }
    if(scene.dataset.scene==='anatomy'){const observer=new ResizeObserver(()=>anatomy(scene,state.expanded,state.selected,true));observer.observe(scene.querySelector('.anatomy-device'));cleanups.push(()=>observer.disconnect());}
    const click=event=>{
      if(event.target.closest('.replay-scene')){play(scene);return;}
      if(event.target.closest('.anatomy-toggle,[data-part]')){
        const expanded=event.target.closest('.anatomy-toggle')?!state.expanded:true,selected=event.target.closest('[data-part]')?Number(event.target.closest('[data-part]').dataset.part):state.selected;
        anatomy(scene,expanded,selected);if(options.role==='host')options.onControl?.({type:'anatomy',expanded,selected});
      }
      const level=event.target.closest('[data-level]');if(level){scene.querySelector('input').value=level.dataset.level;setLevel(scene);}
      const tab=event.target.closest('[data-work]');if(tab)selectWork(scene,Number(tab.dataset.work));
    };
    const toggle=e=>{if(e.target.matches('.usecase')&&e.target.open&&!reduced)gsap.from(e.target.querySelectorAll('section'),{x:i=>i?35:-35,opacity:0,duration:.8,ease:'power3.out'});};scene.addEventListener('toggle',toggle,true);cleanups.push(()=>scene.removeEventListener('toggle',toggle,true));
    scene.addEventListener('click',click);cleanups.push(()=>scene.removeEventListener('click',click));
    if(scene.dataset.scene==='autonomy'){const input=scene.querySelector('input');const change=()=>setLevel(scene);input.addEventListener('input',change);cleanups.push(()=>input.removeEventListener('input',change));setLevel(scene);}
    if(scene.dataset.scene==='mywork'){try{selectWork(scene,Number(sessionStorage.getItem('mywork:'+options.storageKey)) || 0);}catch{}const key=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||!e.target.matches('[role=tab]'))return;e.preventDefault();e.stopPropagation();const tabs=[...scene.querySelectorAll('[role=tab]')],i=tabs.indexOf(e.target),next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;selectWork(scene,next);tabs[next].focus();};scene.addEventListener('keydown',key);cleanups.push(()=>scene.removeEventListener('keydown',key));}
  }
  function selectWork(scene,index){try{sessionStorage.setItem('mywork:'+options.storageKey,String(index));}catch{}scene.querySelectorAll('[data-work]').forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1;});scene.querySelectorAll('[role=tabpanel]').forEach((p,i)=>p.hidden=i!==index);}
  function setLevel(scene){const level=Number(scene.querySelector('input').value);scene.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.level)===level)));gsap.to(scene.querySelector('.autonomy-ratio i'),{scaleX:(5-level)/5,duration:reduced?0:.65,ease:'power3.out',overwrite:true});}
  return {play,dispose(){contexts.forEach(ctx=>ctx.revert());cleanups.forEach(fn=>fn());gsap.killTweensOf(root.querySelectorAll('*'));},finish(){reduced=true;scenes.filter(s=>s.dataset.scene!=='demo').forEach(play);},sync(room){demos.forEach(d=>d.sync(room));const scene=root.querySelector('[data-scene=anatomy]');if(scene&&room.anatomy)anatomy(scene,room.anatomy.expanded,room.anatomy.selected);},demos};
}
