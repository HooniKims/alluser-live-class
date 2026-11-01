import { escapeHTML as e, inline, promptHTML, flowText } from './markdown.js';
import { parseBlock, value } from './block-data.js';
import { folders } from './folders.js';
import { demoHTML, mountDemo } from './demo.js';
import {stepTimeline} from './demo-steps.js';
import { introHTML, mountIntro } from './intro.js';
import { round22HTML } from './round22-markup.js';
import { wowHTML, wrapMeme } from './wow20-markup.js';
export { parseBlock } from './block-data.js';
const wowKinds=new Set(['hero','secretary','anatomy','assembly','reuse','journey','finale']);
const replay='<button type="button" class="replay-scene" data-wow-action="replay" aria-label="장면 다시 재생">↻ 다시 보기</button>';
const wrap=(kind,body)=>`<section class="motion-scene ${['windows','break'].includes(kind)?'':'v5-scene'} scene-${kind}" data-scene="${kind}" ${wowKinds.has(kind)?`data-wow-id="${kind}" data-wow-progress="0" data-wow-state="playing"`:''}>${replay}${wrapMeme(kind,body)}</section>`;
const cap=text=>text?`<p class="scene-caption">${inline(text)}</p>`:'';
export function folderCard(id, label='', description='') {
  const folder=folders[id];if(!folder)return '';
  return `<details class="folder-card"><summary><span class="folder-icon" aria-hidden="true"></span><span><strong>${flowText(label || folder.name)}</strong><small>${e(description || `${folder.files.length}개 파일 · 가상 자료`)}</small></span><span aria-hidden="true">＋</span></summary><ul>${folder.files.map(file=>`<li>${flowText(file)}</li>`).join('')}</ul><a class="button" href="/downloads/${id}.zip" download>폴더 받기 ↓</a></details>`;
}
export function sceneHTML(kind, body='', options={}) {
  const d=parseBlock(body),v=key=>value(d,key),r=d.rows;
  const fresh=round22HTML(kind,d);if(fresh!==null)return fresh;
  const wow=wowHTML(kind,d,options);if(wow!==null)return wrap(kind,wow);
  if(kind==='secretary')return wrap(kind,`<div class="secretary-layout"><figure class="secretary-poster"><img src="/assets/love-scout-official-poster.jpg" alt="SBS 드라마 나의 완벽한 비서 공식 메인 포스터" width="900" height="1280"><figcaption>출처: SBS · <a href="https://ent.sbs.co.kr/news/article.do?article_id=E10010295136" target="_blank" rel="noopener noreferrer">공식 포스터</a><br>수업 목적 인용 · 원본 이미지</figcaption></figure><div class="secretary-cards"><p class="secretary-context">드라마 줄거리가 아닌, 업무를 이해하기 위한 비유예요.</p>${r.map(x=>`<article><span>${inline(x[0])}</span><b>→ ${inline(x[1])}</b></article>`).join('')}${cap(v('caption'))}</div></div>`);
  if(kind==='break') return wrap(kind,`<div class="break-clock" role="timer" aria-label="휴식 타이머"><svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="184"/><circle class="break-progress" cx="200" cy="200" r="184" pathLength="100"/></svg><div><span>5분 쉬어 가요</span><b>05:00</b><p class="break-status">정지 상태 · 강사가 시작하면 함께 흘러가요</p></div></div>`);
  if(kind==='windows') return wrap(kind,`<div class="window-layout"><div class="mini-window meeting-window"><div class="window-bar">화상회의</div><div class="meeting-person"><span>강사</span></div><span class="window-foot">설명 듣기</span></div><div class="mini-window platform-window"><div class="window-bar">라이브 클래스</div><div class="mini-prompt"><small>실습 카드 1</small><span>폴더의 자료를 읽고<br>안내문을 만들어 줘…</span><b>복사</b></div><span class="window-foot">자료와 실습 카드</span></div><div class="mini-window app-window"><div class="window-bar">ChatGPT 앱 · Codex</div><div class="mini-result"><b>붙여넣기</b><span>✓ 파일 열기</span></div><span class="window-foot">맡기고 검토하기</span></div></div><svg class="scene-cursor" viewBox="0 0 40 48" aria-hidden="true"><path d="M0 0L28 25L16 26L11 40Z"/><circle cx="0" cy="0" r="12"/></svg><div class="window-route">${['복사','붙여넣기','확인','체크인'].map((s,i)=>`<span><small>${i+1}</small>${s}${i<3?'<i>→</i>':''}</span>`).join('')}</div>`);
  if(['everyday','personalize'].includes(kind))return wrap(kind,introHTML(kind,d));
  if(kind==='demo')return wrap(kind,demoHTML(d,options));
  if(kind==='hero')return wrap(kind,`<div class="studio-hero"><div class="studio-copy"><div class="hero-kicker">${inline(v('kicker'))}</div><div class="hero-line"><span class="hero-rise">${inline(v('line1'))}</span></div><div class="hero-line"><span class="hero-rise">${inline(v('line2'))}</span></div></div><img class="studio-image" src="/assets/gen/agent-studio.webp" width="640" height="640" alt="업무 폴더와 기준 문서, 절차서를 갖춘 작은 교무실 작업대"></div><div class="hero-outcomes">${(d.fields.item || []).map((x,i)=>`<div class="outcome"><span class="outcome-number">0${i+1}</span><span>${inline(x)}</span></div>`).join('')}</div>`);
  if(kind==='chapter')return wrap(kind,`<div class="chapter-camera"><span class="chapter-number">${e(v('number'))}</span><svg class="chapter-shape" viewBox="0 0 240 240" aria-hidden="true"><path d="M120 20 C175 20 220 65 220 120 C220 175 175 220 120 220 C65 220 20 175 20 120 C20 65 65 20 120 20Z"/></svg><img class="chapter-art" src="/assets/gen/agent-studio.webp" width="480" height="480" alt="업무 자료와 절차서가 놓인 교무실 작업대"><div class="chapter-copy"><p>${inline(v('sub'))}</p><h2>${inline(v('title'))}</h2></div></div>`);
  if(kind==='team')return wrap(kind,`<div class="team-stage"><section class="solo-work"><h2>${inline(v('single'))}</h2><div class="task-window"><header><span class="window-dots" aria-hidden="true">● ● ●</span>한 AI의 작업 창</header><ol>${r.map(x=>`<li class="solo-line"><b>${inline(x[0])}</b><span>${inline(x[1])}</span></li>`).join('')}</ol><footer>같은 AI가 다음 단계를 이어 가요.</footer></div></section><section class="team-work"><h2>${inline(v('team'))}</h2><div class="team-chain">${r.map((x,i)=>`<div class="role-window"><header><span class="role-dots" aria-hidden="true">● ● ●</span>${inline(x[2])}</header><div class="handoff-file"><span class="sheet-icon" aria-hidden="true"></span>${inline(x[3] || '')}</div></div>${i<r.length-1?'<div class="handoff-arrow" aria-label="다음 담당에게 파일 전달"><i class="sheet-icon transfer-token" aria-hidden="true"></i>↓ <span>파일 전달</span></div>':''}`).join('')}</div></section></div>${cap(v('caption'))}`);
  if(kind==='results')return wrap(kind,`<div class="result-folder"><header class="folder-path"><span class="folder-icon" aria-hidden="true"></span><b>${inline(v('folder'))}</b></header><p class="preview-notice">${inline(v('notice'))}</p><div class="file-previews">${r.map(x=>`<article class="file-preview"><header><span class="sheet-icon" aria-hidden="true"></span><h2>${inline(x[0])}</h2></header><div class="file-paper"><h3>${inline(x[1])}</h3>${x.slice(2).map(line=>`<p>${inline(line)}</p>`).join('')}</div></article>`).join('')}</div></div>${cap(v('caption'))}`);
  if(kind==='revision')return wrap(kind,`<p class="revision-issue">${inline(v('issue'))}</p><div class="revision-stage"><section class="rule-editor"><header><span>${inline(v('file'))}</span><span class="rule-saved">✓ 검토 · 저장</span></header><div class="rule-code"><strong class="rule-title"># ${inline(v('title'))}</strong><div class="rule-context"><span class="rule-section">## 할 일</span><span>${inline(v('task'))}</span></div><span class="rule-section">## 확인 기준</span><div class="removed-rule"><span aria-hidden="true">−</span><del>${inline(v('old'))}</del></div><div class="added-rule"><span aria-hidden="true">＋</span><ins>${inline(v('new'))}</ins></div><span class="rule-unchanged">− ${inline(v('keep'))}</span></div></section><div class="revision-arrow" aria-label="약속과 결과 대조">→</div><section class="revised-results"><header><span class="folder-icon" aria-hidden="true"></span>${inline(v('folder'))}</header>${r.map(x=>`<div class="revised-file"><b><span class="sheet-icon" aria-hidden="true"></span>${inline(x[0])}</b><p>${inline(x[1])}</p></div>`).join('')}<span class="verified-rule">✓ 원문과 대조</span></section></div>${cap(v('caption'))}`);
  if(kind==='worksheet')return wrap(kind,`<form class="work-sheet" data-sheet="${e(v('id'))}"><header><h2>${inline(v('heading'))}</h2><span>이 탭에만 저장돼요</span></header><p class="sheet-intro">${inline(v('intro'))}</p><div class="sheet-fields">${r.map((x,i)=>`<label class="sheet-row"><span class="sheet-label">${inline(x[0])}</span><span class="sheet-answer"><span class="sheet-question">${inline(x[1])}</span><input type="text" data-answer="${i}" aria-label="${e(x[0])}" placeholder="${e(x[2] || '')}" maxlength="100" autocomplete="off"></span></label>`).join('')}</div></form>${cap(v('caption'))}`);
  if(kind==='compare')return wrap(kind,`<div class="compare-diagram"><section><div class="lane-label"><b>Chat</b></div><div class="scene-input">${inline(v('ask'))}</div><div class="chat-answer">${inline(v('chat'))}<div class="text-lines"><i></i><i></i><i></i></div></div><p class="compare-ending">${inline(v('chatEnd'))}</p></section><section><div class="lane-label"><b>Codex</b></div><div class="scene-input">${inline(v('ask'))}</div><div class="work-plan">${v('work').split('|').map(x=>`<div><span>✓</span>${inline(x.trim())}</div>`).join('')}</div><div class="work-progress"><span></span></div><div class="work-file">${inline(v('workEnd'))}</div></section></div>${cap(v('caption'))}`);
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
  if(kind==='anatomy')return wrap(kind,`<div class="anatomy-tools"><button class="anatomy-toggle" aria-expanded="false">분해</button><span>부품을 눌러 설명을 읽어요.</span></div><div class="anatomy-device" data-expanded="false"><svg class="anatomy-leaders" aria-hidden="true">${r.map(()=>'<path pathLength="1"/>').join('')}</svg><div class="anatomy-core"><small>내 업무를 끝까지 잇는</small><b>에이전트</b><span class="anatomy-core-foot">계획 → 실행 → 확인</span></div>${r.map((x,i)=>`<button class="anatomy-part" data-part="${i}" aria-pressed="false"><span class="part-plate"><small>0${i+1}</small><b>${inline(x[0])}</b><span class="anatomy-summary">${inline(x[1])}</span><span class="part-label"><b>${inline(x[1])}</b><span>${inline(x[2])}</span></span></span></button>`).join('')}</div><div class="anatomy-detail" aria-live="polite">${inline(r[0]?.[2] || '')}</div>`);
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
  if(kind==='skill')return wrap(kind,`<div class="skill-diagram"><section class="shared-guidance"><span class="diagram-label">책상 위 안내서 한 장 · 모든 일의 규칙</span><div class="guidance-document"><h2>${inline(v('left'))}</h2><ul>${v('leftNote').split('·').map(rule=>`<li><span aria-hidden="true">✓</span>${inline(rule.trim())}</li>`).join('')}</ul><p>이 업무 폴더에서 계속 읽어요.</p></div></section><div class="skill-build"><span class="diagram-label">서랍 속 절차서 여러 권 · 일 하나의 순서</span><div class="manual-stack"><i class="manual-paper"></i><i class="manual-paper"></i><i class="manual-paper"></i><div class="manual-cover"><small>업무 절차서 초안</small><strong>${inline(v('right'))}</strong><span>검토 → 저장</span></div></div><div class="procedure-drawer"><span>회의록</span><span>설문</span><span>안내문</span></div><div class="new-chat"><span>새 대화</span><div class="installed-skill">${inline(v('rightNote'))}</div></div></div></div>${cap(v('caption'))}`);
  if(kind==='mywork')return wrap(kind,`<div class="mywork-tabs" role="tablist" aria-label="내 업무">${r.map((x,i)=>`<button role="tab" id="work-tab-${i}" aria-controls="work-panel-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-work="${i}">${inline(x[0])}</button>`).join('')}</div>${r.map((x,i)=>`<div role="tabpanel" id="work-panel-${i}" aria-labelledby="work-tab-${i}" ${i?'hidden':''}>${promptHTML(x[1])}</div>`).join('')}`);
  if(kind==='flow')return wrap(kind,`<div class="flow-path">${r.map((x,i)=>`<div class="flow-stop"><span class="flow-line"></span><span class="flow-dot"></span><small>0${i+1}</small><b>${inline(x[0])}</b><p class="flow-description">${inline(x[1])}</p></div>`).join('')}</div>`);
  return '';
}

export function mountScenes(root, reduced=false, options={}) {
  const gsap=globalThis.gsap, scenes=[...root.querySelectorAll('[data-scene]')], contexts=new Map(), timelines=new Map(), layoutObservers=new Map(), demos=[], cleanups=[];
  const state={expanded:false,selected:0};let anatomyRemote='';
  function anatomyProjection(device) {
    const w=device.clientWidth;
    const projection=document.body.classList.contains('presenting')&&matchMedia('(min-width:1600px) and (min-height:900px)').matches;
    const projectionScale=projection?Math.min(1.4,1+(innerHeight-900)/450,Math.max(1,w/1280)):1;
    return {w,projection,projectionScale};
  }
  function anatomy(scene, expanded, selected=0, immediate=false) {
    state.expanded=expanded;state.selected=selected;
    const device=scene.querySelector('.anatomy-device'),parts=[...device.querySelectorAll('.anatomy-part')];
    scene.querySelector('.anatomy-toggle').textContent=expanded?'조립':'분해';scene.querySelector('.anatomy-toggle').setAttribute('aria-expanded',String(expanded));
    parts.forEach((part,i)=>part.setAttribute('aria-pressed',String(selected===i)));
    scene.querySelector('.anatomy-detail').textContent=[...(parts[selected]?.querySelector('.part-label').children || [])].map(el=>el.textContent).join(' · ');
    // Recompute actual module bounds, rather than scaling the whole device.
    const {w,projection,projectionScale}=anatomyProjection(device),mobile=w<520;
    const key=`${expanded}:${w}:${projectionScale.toFixed(3)}:${projection}`;
    if(device.dataset.layout===key)return;
    device.dataset.layout=key;device.dataset.expanded=String(expanded);device.dataset.hubLayout=mobile?'stacked':'wide';
    device.dataset.projection=projection?'large':'base';device.style.setProperty('--projection-scale',String(projectionScale));
    const tablet=w<800,pw=mobile?(w-16)/2:Math.min(340*projectionScale,w*.29),ph=mobile?94:tablet?98:(projection?88:84)*projectionScale;
    const gap=mobile?14:tablet?16:14*projectionScale;
    const h=mobile?436:tablet?326:3*ph+2*gap,coreW=mobile?Math.min(300,w*.9):Math.min(360*projectionScale,w*.29),coreH=mobile?112:tablet?186:196*projectionScale;
    const cx=w/2,cy=mobile?coreH/2:h/2;
    device.style.height=`${h}px`;device.style.setProperty('--part-width',`${pw}px`);device.style.setProperty('--part-height',`${ph}px`);
    const core=scene.querySelector('.anatomy-core');
    gsap.set(core,{x:cx-coreW/2,y:cy-coreH/2,width:coreW,height:coreH,scale:expanded?.84:1,rotationY:0});
    const svg=device.querySelector('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const duration=reduced||immediate?0:.65;
    parts.forEach((part,i)=>{
      const side=i<3?-1:1,row=i%3,inset=expanded?0:mobile?0:16;
      const x=side<0?inset:w-pw-inset,y=mobile?126+row*(ph+gap):row*(ph+gap);
      part.dataset.side=side<0?'left':'right';
      gsap.to(part,{x,y,rotation:0,scale:1,duration,ease:'power3.inOut',overwrite:true});
      gsap.to(part.querySelector('.part-label'),{autoAlpha:expanded?1:0,duration:duration*.65,overwrite:true});
      const line=svg.children[i],sx=mobile?cx:cx+side*coreW/2,sy=mobile?coreH:cy,ex=mobile?x+pw/2:side<0?x+pw:x,ey=mobile?y:y+ph/2;
      line.setAttribute('d',mobile?`M ${sx} ${sy} C ${sx} ${(sy+ey)/2} ${ex} ${(sy+ey)/2} ${ex} ${ey}`:`M ${sx} ${sy} C ${(sx+ex)/2} ${sy} ${(sx+ex)/2} ${ey} ${ex} ${ey}`);
      gsap.to(line,{strokeDashoffset:expanded?1:0,duration,ease:'power3.inOut',overwrite:true});
    });
  }
  function finishTimeline(scene){const timeline=timelines.get(scene);if(timeline&&timeline.progress()<1)timeline.progress(1).pause();}
  function memeState(scene,state){
    const meme=scene.querySelector('[data-meme-id]');if(!meme)return;
    meme.dataset.memeState=state;
    meme.querySelector('.meme-stage').hidden=state!=='meme';
    meme.querySelector('[data-meme-concept]').hidden=state!=='concept';
  }
  function secretaryLines(scene){
    const svg=scene.querySelector('.secretary-connections'),poster=scene.querySelector('.secretary-poster');if(!svg||!poster)return;
    const origin=svg.getBoundingClientRect(),source=poster.getBoundingClientRect();if(!origin.width||!origin.height)return;
    svg.setAttribute('viewBox',`0 0 ${origin.width} ${origin.height}`);
    scene.querySelectorAll('.secretary-link').forEach((path,i)=>{
      const target=scene.querySelectorAll('.secretary-cards article')[i]?.getBoundingClientRect();if(!target)return;
      const vertical=target.top>=source.bottom-10;
      const x1=(vertical?source.left+source.width/2:source.right)-origin.left,y1=(vertical?source.bottom:source.top+source.height/2)-origin.top;
      const x2=(vertical?target.left+target.width/2:target.left)-origin.left,y2=(vertical?target.top:target.top+target.height/2)-origin.top;
      path.setAttribute('d',vertical?`M${x1} ${y1} C${x1} ${(y1+y2)/2} ${x2} ${(y1+y2)/2} ${x2} ${y2}`:`M${x1} ${y1} C${(x1+x2)/2} ${y1} ${(x1+x2)/2} ${y2} ${x2} ${y2}`);
    });
  }
  function journeyLine(scene){
    const svg=scene.querySelector('.journey-map svg'),path=scene.querySelector('.journey-road');if(!svg||!path)return;
    const box=svg.getBoundingClientRect();if(!box.width||!box.height)return;
    svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
    const points=[...scene.querySelectorAll('.journey-step>span')].map(node=>{const r=node.getBoundingClientRect();return{x:r.left+r.width/2-box.left,y:r.top+r.height/2-box.top};});
    path.setAttribute('d',points.map((p,i)=>{if(!i)return `M${p.x} ${p.y}`;const prev=points[i-1];return Math.abs(p.y-prev.y)<20?`C${(prev.x+p.x)/2} ${prev.y-28} ${(prev.x+p.x)/2} ${p.y+28} ${p.x} ${p.y}`:`C${prev.x} ${(prev.y+p.y)/2} ${p.x} ${(prev.y+p.y)/2} ${p.x} ${p.y}`;}).join(' '));
  }
  function watchGeometry(scene,element,draw){
    let size=`${element.clientWidth}:${element.clientHeight}`;
    const observer=new ResizeObserver(()=>{const next=`${element.clientWidth}:${element.clientHeight}`;if(next===size)return;size=next;finishTimeline(scene);draw(scene);});
    observer.observe(element);layoutObservers.set(scene,observer);
  }
  function play(scene,keepMeme=false) {
    if(!keepMeme)memeState(scene,'meme');
    if(['demo','everyday','personalize'].includes(scene.dataset.scene)){demos.find(x=>x.element===scene)?.restart();return;}
    layoutObservers.get(scene)?.disconnect();layoutObservers.delete(scene);
    if(scene.dataset.scene==='windows'){const i=demos.findIndex(d=>d.element===scene);if(i>=0)demos.splice(i,1);scene.querySelector('.demo-step-hint')?.remove();}
    contexts.get(scene)?.revert();
    scene.dataset.playing=reduced?'final':'playing';
    const ctx=gsap.context(()=>{
      const q=s=>[...scene.querySelectorAll(s)], tl=gsap.timeline({defaults:{duration:.85,ease:'power3.out'},onUpdate:()=>{if(scene.hasAttribute('data-wow-id')){scene.dataset.wowProgress=tl.progress().toFixed(3);scene.dataset.wowState=tl.progress()>=1?'final':'playing';}},onComplete:()=>{scene.dataset.playing='final';if(scene.hasAttribute('data-wow-id')){scene.dataset.wowProgress='1';scene.dataset.wowState='final';}}});
      timelines.set(scene,tl);if(scene.hasAttribute('data-wow-id'))tl.data={wowId:scene.dataset.wowId,scene};
      const enter=(s,at=0,extra={})=>{if(q(s).length)tl.from(q(s),{opacity:0,y:28,stagger:.18,...extra},at);};
      const k=scene.dataset.scene;
      if(k==='hero'){
        tl.from(q('.studio-image'),{scale:.32,rotation:-12,transformOrigin:'50% 50%',duration:1.35,ease:'expo.out'},0);
        tl.from(q('.hero-word'),{rotationX:78,scale:.65,y:24,opacity:0,transformOrigin:'50% 100%',stagger:.15,duration:1,ease:'back.out(1.25)'},.35);
        tl.from(q('.outcome'),{scale:.2,y:36,rotation:-6,opacity:0,stagger:.22,duration:.85,ease:'back.out(1.4)'},1.55);
      }
      if(k==='chapter'){
        tl.from(q('.chapter-art'),{scale:.45,rotation:8,duration:1.3,ease:'expo.out'},0);
        tl.from(q('.chapter-number'),{scale:.15,rotation:-45,duration:1,ease:'back.out(1.3)'},.3);
        tl.from(q('.hero-word'),{rotationX:80,scale:.7,y:18,opacity:0,stagger:.17,duration:.85},.7);
        enter('.chapter-copy p',1.1);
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
      if(k==='anatomy'){
        state.expanded=false;delete scene.querySelector('.anatomy-device').dataset.layout;anatomy(scene,false,state.selected,true);
        const device=scene.querySelector('.anatomy-device'),parts=q('.anatomy-part'),pw=parseFloat(device.style.getPropertyValue('--part-width'));
        const coords=parts.map(part=>({x:Number(gsap.getProperty(part,'x')),y:Number(gsap.getProperty(part,'y'))}));
        parts.forEach((part,i)=>{
          const shift=(i<3?-1:1)*pw*.15;
          tl.to(part,{x:coords[i].x+shift,scale:.65,rotation:0,duration:.75,ease:'power3.inOut'},.1);
          tl.to(part,{...coords[i],scale:1,rotation:0,duration:1.05,ease:'power3.inOut'},1.2+i*.07);
        });
        tl.to(q('.anatomy-leaders path'),{strokeDashoffset:1,duration:.65,stagger:.025,ease:'power2.inOut'},.1)
          .to(q('.anatomy-leaders path'),{strokeDashoffset:0,duration:.7,stagger:.12,ease:'power2.inOut'},1.7);
        tl.to(q('.anatomy-core'),{scale:.68,rotationY:55,duration:.75,ease:'power3.inOut'},.1)
          .to(q('.anatomy-core'),{scale:1,rotationY:0,duration:1.05,ease:'power3.inOut'},1.3);
        enter('.anatomy-detail',2.25,{y:0,scale:.96,duration:.6});
      }
      if(k==='agentlog'){
        q('.agent-lines li').forEach((el,i)=>{tl.from(el,{clipPath:'inset(0 100% 0 0)',opacity:0,duration:.4},i*.43);tl.call(()=>{scene.querySelector('.agent-counter').textContent=`${i+1} / ${q('.agent-lines li').length}`;scene.querySelector('.agent-picture').dataset.picture=['folder','folder','check','check','web','web','check','file','check','report'][i] || 'report';},[],i*.43);});
        tl.from(q('.agent-progress'),{strokeDashoffset:100,duration:4.7,ease:'none'},0);enter('.agent-report',4.5);
      }
      if(k==='autonomy'){enter('.autonomy-levels button',0,{x:30});}
      if(k==='sort'){enter('.sort-card',.3,{y:-120,x:i=>i%2?65:-65,rotation:i=>i%2?5:-5,stagger:.3,duration:1.3,ease:'power3.out'});}
      if(k==='formula'){tl.to(q('.formula-bad'),{opacity:.45,duration:.5},0).to(q('.formula-bad'),{opacity:1,duration:.6},3.4);enter('.formula-pieces article',.8,{x:i=>i%2?90:-90,rotation:i=>i%2?4:-4,stagger:.4});enter('.formula-complete',3.3);}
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
      if(k==='skill'){enter('.guidance-document',0,{y:12});enter('.guidance-document li',.4,{x:12,y:0,stagger:.4});enter('.manual-paper',1.1,{x:60,y:-30,stagger:.35});enter('.manual-cover',2.2);enter('.new-chat',3.3);enter('.scene-caption',4.3);}
      if(k==='flow'){enter('.flow-stop',0,{stagger:.6});tl.from(q('.flow-line'),{scaleX:0,stagger:.6},0);}
      if(k==='secretary'){
        secretaryLines(scene);
        const source=scene.querySelector('.secretary-poster').getBoundingClientRect();
        const cards=q('.secretary-cards article'),offsets=cards.map(card=>{const r=card.getBoundingClientRect();return{x:source.left+source.width/2-r.left-r.width/2,y:source.top+source.height/2-r.top-r.height/2};});
        tl.from(q('.secretary-poster'),{scale:.45,rotation:-8,duration:1.1,ease:'expo.out'},0);
        cards.forEach((card,i)=>tl.from(card,{...offsets[i],scale:.12,rotation:0,opacity:0,duration:1.05,ease:'power3.out'},.45+i*.2));
        tl.fromTo(q('.secretary-link'),{strokeDashoffset:1},{strokeDashoffset:0,duration:.8,stagger:.13,ease:'power2.inOut'},.7);
        enter('.secretary-context,.secretary-cards .scene-caption',2.2,{y:0,duration:.55});
        watchGeometry(scene,scene.querySelector('.secretary-layout'),secretaryLines);
      }
      if(k==='assembly'){
        tl.from(q('.assembly-folder'),{scaleX:.12,scaleY:.4,rotationY:-70,transformOrigin:'50% 100%',duration:1.1,ease:'expo.out'},0);
        tl.from(q('.assembly-part'),{y:-72,rotation:i=>(i-1)*18,scale:.42,opacity:0,stagger:.28,duration:1.1,ease:'back.out(1.4)'},.45);
        tl.from(q('.assembly-folder-face'),{rotationX:58,transformOrigin:'50% 100%',duration:.9,ease:'power3.out'},1.15);
        tl.from(q('.assembly-complete'),{scale:.25,rotation:-8,opacity:0,duration:.7,ease:'back.out(1.6)'},2.15);
        enter('.wow-footer',2.35,{y:10,duration:.55});
      }
      if(k==='reuse'){
        const travel=Math.min(90,scene.clientWidth*.1);
        tl.from(q('.reuse-skill'),{scale:.3,rotation:-8,duration:.85,ease:'back.out(1.3)'},0);
        tl.from(q('.reuse-before'),{x:travel,scale:1.28,duration:1.05,ease:'power3.inOut'},.7);
        tl.from(q('.reuse-input'),{x:-travel,scale:.45,opacity:0,duration:.85,ease:'power3.out'},.3);
        tl.from(q('.reuse-bridge'),{scaleX:0,transformOrigin:'left center',duration:.65},.95);
        tl.from(q('.reuse-after'),{x:-travel,rotationX:-85,scale:.3,opacity:0,duration:1.05,ease:'back.out(1.4)'},1.2);
        enter('.wow-footer',2.35,{y:8,duration:.55});
      }
      if(k==='journey'){
        journeyLine(scene);watchGeometry(scene,scene.querySelector('.journey-map'),journeyLine);
        tl.from(q('.journey-heading>strong'),{scale:.15,rotation:-70,duration:1.1,ease:'back.out(1.3)'},0);
        tl.fromTo(q('.journey-road'),{strokeDashoffset:1},{strokeDashoffset:0,duration:2.35,ease:'none'},.25);
        tl.from(q('.journey-step'),{scale:.15,rotation:-14,y:28,opacity:0,stagger:.32,duration:.65,ease:'back.out(1.5)'},.35);
        enter('.journey-ending',2.4,{y:10,duration:.55});
      }
      if(k==='finale'){
        tl.from(q('.finale-six'),{scale:.12,rotation:-80,transformOrigin:'25% 50%',duration:1.15,ease:'expo.out'},0);
        tl.from(q('.finale-step'),{scale:.1,rotation:35,y:16,opacity:0,stagger:.18,duration:.7,ease:'back.out(1.6)'},.6);
        tl.from(q('.finale-promise'),{rotationX:65,scale:.6,opacity:0,transformOrigin:'50% 100%',duration:.85,ease:'back.out(1.25)'},1.85);
        // The promise form is always available; replay never clears the teacher's text.
      }
      if(k==='windows'){
        enter('.mini-window',0,{stagger:.6});enter('.window-route>span',2,{stagger:.5});
        const cursor=scene.querySelector('.scene-cursor'),circle=cursor.querySelector('circle');
        const targets=['.mini-prompt b','.mini-result b','.mini-result span','.window-route>span:last-child'];
        const draw=()=>{
          const time=tl.time(),index=Math.min(3,Math.max(0,Math.floor((time-2.2)/1.5))),local=time-(2.2+index*1.5);
          const bounds=selector=>{const range=document.createRange();range.selectNodeContents(scene.querySelector(selector));return range.getBoundingClientRect();};
          const target=bounds(targets[index]),previous=bounds(targets[Math.max(0,index-1)]),origin=scene.getBoundingClientRect();
          const fraction=Math.min(1,Math.max(0,local/.65)),ease=1-Math.pow(1-fraction,3);
          const x=previous.left+previous.width/2+(target.left+target.width/2-previous.left-previous.width/2)*ease;
          const y=previous.top+previous.height/2+(target.top+target.height/2-previous.top-previous.height/2)*ease;
          cursor.style.transform=`translate(${x-origin.left-scene.clientLeft}px,${y-origin.top-scene.clientTop}px)`;
          cursor.style.opacity=reduced||time<2.2?'0':'1';
          const pulse=(local-.7)/.6;circle.style.opacity=!reduced&&pulse>=0&&pulse<1?String(1-pulse):'0';circle.style.transform=`scale(${.4+Math.max(0,pulse)*1.6})`;
          scene.dataset.cursorTarget=targets[index];scene.dataset.cursorTime=time.toFixed(3);
        };
        tl.to({},{duration:6.3},2.2);tl.eventCallback('onUpdate',draw);
        const steps=stepTimeline([3.7,1.5,1.5,1.8]);
        const hint=document.createElement('span');hint.className='demo-step-hint';hint.textContent='→ 또는 Space로 다음 단계';scene.append(hint);hint.hidden=!reduced;
        for(let i=0;i<4;i++)tl.addPause(steps.endAt(i),()=>{scene.dataset.playing='final';hint.hidden=false;});
        const player={element:scene,advance(direction){const p=tl.time(),exit=steps.boundary(p,direction)||(direction>0&&steps.indexAt(p)===3?1:0);if(exit)return exit;const i=Math.max(0,Math.min(3,steps.indexAt(p)+direction));if(reduced)tl.time(steps.endAt(i),true).pause();else{hint.hidden=true;scene.dataset.playing='playing';tl.play(steps.starts[i]);}draw();return 0;},sync(){}};
        demos.push(player);cleanups.push(()=>{hint.remove();const i=demos.indexOf(player);if(i>=0)demos.splice(i,1);});

        const observer=new ResizeObserver(draw);observer.observe(scene);layoutObservers.set(scene,observer);
      }
      if(k==='break')enter('.break-clock',0,{scale:.95});
      if(wowKinds.has(k)&&tl.duration()<3)tl.to({},{duration:3-tl.duration()});
      if(reduced){tl.progress(1).pause();scene.dataset.playing='final';if(wowKinds.has(k)){scene.dataset.wowProgress='1';scene.dataset.wowState='final';}}else if(tl.duration()<2)tl.to({},{duration:2-tl.duration()});
    },scene);contexts.set(scene,ctx);
  }
  for(const scene of scenes){
    if(['demo','everyday','personalize'].includes(scene.dataset.scene)){const demo=scene.dataset.scene==='demo'?mountDemo(scene,reduced,options):mountIntro(scene,reduced,options);demos.push(demo);cleanups.push(()=>demo.dispose());}
    else play(scene);
    if(scene.querySelector('.work-sheet')){
      const form=scene.querySelector('.work-sheet'),key=`worksheet:${options.storageKey}:${form.dataset.sheet}`;
      let answers={};try{const saved=JSON.parse(sessionStorage.getItem(key) || '{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))answers=saved;}catch{}
      form.querySelectorAll('[data-answer]').forEach(input=>input.value=typeof answers[input.dataset.answer]==='string'?answers[input.dataset.answer]:'');
      const save=event=>{if(!event.target.matches('[data-answer]'))return;answers[event.target.dataset.answer]=event.target.value;try{sessionStorage.setItem(key,JSON.stringify(answers));}catch{}};
      const preventSubmit=event=>event.preventDefault();form.addEventListener('submit',preventSubmit);cleanups.push(()=>form.removeEventListener('submit',preventSubmit));
      form.addEventListener('input',save);cleanups.push(()=>form.removeEventListener('input',save));
    }
    if(scene.dataset.scene==='anatomy'){
      const device=scene.querySelector('.anatomy-device');
      const observer=new ResizeObserver(()=>{const {w,projection,projectionScale}=anatomyProjection(device);if(device.dataset.layout===`${state.expanded}:${w}:${projectionScale.toFixed(3)}:${projection}`)return;finishTimeline(scene);anatomy(scene,state.expanded,state.selected,true);});
      // The scene also changes height when the viewport changes but width does
      // not. Initial observer delivery must still preserve the entry timeline.
      observer.observe(device);observer.observe(scene);cleanups.push(()=>observer.disconnect());
    }
    const click=event=>{
      const memeAction=event.target.closest('[data-meme-action]');if(memeAction){const showingConcept=memeAction.dataset.memeAction==='reveal';memeState(scene,showingConcept?'concept':'meme');play(scene,true);scene.querySelector(`[data-meme-action=${showingConcept?'replay':'reveal'}]`)?.focus({preventScroll:true});return;}
      if(event.target.closest('.replay-scene')){play(scene);if(scene.dataset.scene==='anatomy'&&options.role==='host')options.onControl?.({type:'anatomy',expanded:false,selected:state.selected});return;}
      if(event.target.closest('.anatomy-toggle,[data-part]')){
        const expanded=event.target.closest('.anatomy-toggle')?!state.expanded:true,selected=event.target.closest('[data-part]')?Number(event.target.closest('[data-part]').dataset.part):state.selected;
        finishTimeline(scene);anatomy(scene,expanded,selected);if(options.role==='host')options.onControl?.({type:'anatomy',expanded,selected});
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
  return {play,dispose(){layoutObservers.forEach(observer=>observer.disconnect());contexts.forEach(ctx=>ctx.revert());cleanups.forEach(fn=>fn());gsap.killTweensOf(root.querySelectorAll('*'));},finish(){reduced=true;scenes.filter(s=>s.dataset.scene!=='demo').forEach(scene=>play(scene));},sync(room){demos.forEach(d=>d.sync(room));const scene=root.querySelector('[data-scene=anatomy]'),remote=room.anatomy;if(!scene||!remote)return;const revision=`${remote.expanded}:${remote.selected}`;if(revision===anatomyRemote)return;anatomyRemote=revision;if(state.expanded!==remote.expanded||state.selected!==remote.selected){finishTimeline(scene);anatomy(scene,remote.expanded,remote.selected);}},demos};
}
