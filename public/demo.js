import {stepTimeline} from './demo-steps.js';
import {escapeHTML as e,flowText} from './markdown.js';
import {value,demoDurations} from './block-data.js';
import {folders} from './folders.js';
export function demoHTML(data, options={}) {
  const id=value(data,'id'), story=options.stories?.[id] || {}, payload={...data,story};
  return `<div class="demo-player" data-demo="${e(JSON.stringify(payload))}"><p class="demo-disclaimer">Codex 작업 순서 · 설명용 모형 (실제 메뉴 위치는 수업 전 확인)</p><div class="demo-viewport"><div class="demo-camera"><div class="demo-app"><header class="demo-window-bar"><span class="neutral-dots" aria-hidden="true">● ● ●</span><b class="demo-app-icon">◎ Codex · 작업 순서</b></header><aside class="demo-sidebar"><b>업무 폴더</b><span>받은 공문함</span><span>업무 안내서</span><span>결재 올릴 문서함</span></aside><div class="demo-mode"><span data-mode="Chat">Chat</span><span data-mode="Codex">Codex</span></div><main class="demo-workspace"><div class="demo-welcome">어떤 일을 맡길까요?</div><div class="demo-plan"><small>계획을 세워요</small><p>폴더를 읽어요 → 필요한 정보를 확인해요 → 새 파일을 만들어요</p></div><ol class="demo-log"></ol><div class="demo-results"></div></main><div class="demo-composer"><span class="demo-attached"></span><div class="demo-typed"></div><span class="demo-attach">폴더</span><span class="demo-send" aria-label="전송" aria-disabled="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19 V5 M5 12 L12 5 L19 12"/></svg></span></div><div class="demo-folder-dialog"><small>바탕화면 · 폴더를 골라요</small><strong></strong><span>이 폴더에서 작업해요</span></div><div class="demo-instruction"><small>미리 만든 업무 안내서 확인</small><strong>원본 보존 · 근거 표시 · 미정 유지</strong><p>책상에 붙여 둔 약속을 먼저 읽어요.</p></div><div class="demo-skill-popup"><small>절차서 이름으로 불러요</small><strong></strong></div></div></div><svg class="demo-cursor" viewBox="0 0 40 48" aria-hidden="true"><path d="M0 0 L28 25 L16 26 L11 40 Z"/><circle cx="0" cy="0" r="12"/></svg></div><div class="demo-caption" aria-live="polite"></div><div class="demo-mobile-detail"></div><div class="demo-progress" role="progressbar" aria-label="시연 진행" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="demo-controls"><button data-demo-action="previous" aria-label="이전 샷">←</button><button data-demo-action="play">일시정지</button><button data-demo-action="next" aria-label="다음 샷">→</button><button data-demo-action="speed" aria-label="재생 속도">1×</button><button data-demo-action="restart">처음부터</button><span class="demo-time"></span><span class="demo-step-hint" hidden>→ 또는 Space로 다음 단계</span><button data-demo-action="follow" hidden>선생님과 함께 보기</button></div><details class="demo-transcript"><summary>시연 순서 읽기</summary><ol>${(data.fields.shot || []).map(x=>`<li>${flowText(x)}</li>`).join('')}</ol><p>${flowText(value(data,'prompt'))}</p></details></div>`;
}
export function mountDemo(scene, reduced, options={}) {
  const el=scene.querySelector('.demo-player'), data=JSON.parse(el.dataset.demo), id=value(data,'id'), story=data.story;
  const shots=(data.fields.shot || []).map(x=>x.split('|').map(s=>s.trim())), durations=demoDurations(data), timeline=stepTimeline(durations), {starts,length,indexAt,endAt}=timeline;
  const q=s=>el.querySelector(s),flowCache=new WeakMap();
  const renderFlowText=(node,text)=>{
    if(flowCache.get(node)===text)return;
    node.innerHTML=flowText(text);flowCache.set(node,text);
  };
  let position=reduced?length:0,playing=!reduced,speed=1,anchor=performance.now(),anchorPosition=position,raf,disposed=false,detached=!!options.local,lastRevision='',remote=null,lastShot=-1,lastViewRevision;
  const mode3=id==='practice3b', folder=folders.A;
  // Preserve each filename while allowing path breaks after slash separators.
  // flowText escapes all source text; added spans/WBR do not alter textContent.
  q('.demo-folder-dialog strong').innerHTML=flowText(folder?.name || '');
  q('.demo-skill-popup strong').innerHTML=flowText(story.skill || '');
  const log=story.logs || [];
  q('.demo-log').innerHTML=log.map(([tag,text])=>`<li><b>${flowText(tag)}</b><span>${flowText(text)}</span></li>`).join('');
  q('.demo-results').innerHTML=(story.outputs || []).map((x,i)=>`<article><small>0${i+1} · 새 파일</small><strong>${flowText(x)}</strong></article>`).join('')+`<p>${flowText(story.report || '파일을 열어 확인해요.')}</p>`;
  const stageNames=mode3?['open','folder','skill','type','log','result']:['open','folder','instruction','type','send','log','result'];
  // Measure real layout, then fit the target and its context inside the frame.
  // The cursor lives outside the transformed camera, with its SVG tip at (0, 0).
  function frameTarget(stage,t) {
    const viewport=q('.demo-viewport'),camera=q('.demo-camera');
    const w=viewport.clientWidth,h=viewport.clientHeight;
    el.dataset.compact=String(w<600);
    // The camera follows its viewport through CSS, even before resize delivery.
    camera.style.transform='none';
    const bar=q('.demo-window-bar');bar.style.transform='none';bar.style.width='100%';
    const workspace=q('.demo-workspace'),composer=q('.demo-composer');
    workspace.style.bottom=`${camera.clientHeight-composer.offsetTop+12}px`;
    if(stage==='log')workspace.scrollTop=workspace.scrollHeight;else if(lastShot!==indexAt(position))workspace.scrollTop=0;
    workspace.classList.toggle('has-scrolled-log',stage==='log' && workspace.scrollTop>1);
    let selector=({open:'.demo-app-icon',mode:'[data-mode=Codex]',instruction:'.demo-instruction strong',folder:t<2.8?'.demo-attach':'.demo-folder-dialog strong',skill:t<2.8?'.demo-typed':'.demo-skill-popup strong',type:mode3&&t>=6?'.demo-send':'.demo-typed',send:'.demo-send',log:'.demo-log li:not([hidden]):last-of-type',result:'.demo-results article'})[stage];
    if(stage==='log')selector=q('.demo-log li:not([hidden])')?'.demo-log li:not([hidden])':'.demo-plan';
    const candidates=el.querySelectorAll(selector),target=candidates[stage==='log'?candidates.length-1:0];
    if(!target)return;
    // The folder row stretches across the dialog; point at the name itself.
    const targetBounds=()=>{
      if(target.matches('.demo-folder-dialog strong,.demo-skill-popup strong')){
        const range=document.createRange();range.selectNodeContents(target);
        return range.getBoundingClientRect();
      }
      return target.getBoundingClientRect();
    };
    const context=stage==='instruction'?q('.demo-instruction'):stage==='mode'?q('.demo-workspace'):stage==='folder'&&t>=2.8?q('.demo-folder-dialog'):stage==='skill'&&t>=2.8?q('.demo-skill-popup'):['type','send'].includes(stage)||stage==='folder'?q('.demo-composer'):target;
    const origin=camera.getBoundingClientRect(),r=context.getBoundingClientRect(),tr=targetBounds();
    // Frame every visible text-bearing panel, including the composer behind a
    // folder/skill picker. Fitting just the click target can bisect nearby text.
    const panels=[r,tr,...[...el.querySelectorAll('.demo-mode,.demo-welcome,.demo-composer,.demo-folder-dialog,.demo-skill-popup,.demo-instruction')]
      .filter(node=>node.checkVisibility({checkVisibilityCSS:true}))
      .map(node=>node.getBoundingClientRect())];
    const left=Math.min(...panels.map(r=>r.left))-origin.left,top=Math.min(...panels.map(r=>r.top))-origin.top;
    const right=Math.max(...panels.map(r=>r.right))-origin.left,bottom=Math.max(...panels.map(r=>r.bottom))-origin.top;
    const pad=12,barHeight=bar.offsetHeight,progressStage=stage==='log'||stage==='result';
    const desired=stage==='open'||progressStage?1:1.3;
    const scale=Math.max(1,Math.min(desired,(w-2*pad)/(right-left),(h-barHeight-2*pad)/(bottom-top)));
    const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
    const x=clamp(w/2-(left+right)/2*scale,w-w*scale,0);
    const y=clamp((h+barHeight)/2-(top+bottom)/2*scale,h-h*scale,0);
    camera.style.transform=`translate(${x}px,${y}px) scale(${scale})`;
    // Keep the application title bar anchored while its contents are magnified.
    bar.style.transform=`translate(${-x/scale}px,${-y/scale}px) scale(${1/scale})`;
    const v=viewport.getBoundingClientRect(),actual=targetBounds();
    const tipX=actual.left+actual.width/2-v.left-viewport.clientLeft,tipY=actual.top+actual.height/2-v.top-viewport.clientTop;
    q('.demo-cursor').style.transform=`translate(${tipX}px,${tipY}px)`;
    el.dataset.target=selector;el.dataset.zoom=scale.toFixed(3);
    const clickAt=(stage==='folder'||stage==='skill')&&t>=2.8?5.4:mode3&&stage==='type'&&t>=6?7.2:2.6;
    const pulse=(t-clickAt)/.7,circle=q('.demo-cursor circle');
    const clickable=['mode','folder','skill','send'].includes(stage)||(mode3&&stage==='type'&&t>=6);
    circle.style.opacity=!reduced&&clickable&&pulse>=0&&pulse<=1?String(1-pulse):'0';
    el.dataset.clicking=String(!reduced&&clickable&&pulse>=0&&pulse<=1);
    circle.style.transform=`scale(${.4+Math.max(0,pulse)*1.6})`;
  }
  function render(){
    const i=indexAt(position),stage=stageNames[i],t=position-starts[i],modeOn=true;
    el.dataset.shot=String(i);el.dataset.stage=stage;el.dataset.playing=String(playing);el.dataset.position=position.toFixed(3);el.dataset.duration=String(length);
    scene.dataset.playing=playing?'playing':'final';
    q('[data-mode=Codex]').classList.toggle('selected',modeOn);q('[data-mode=Chat]').classList.toggle('selected',!modeOn);
    q('.demo-instruction').hidden=stage!=='instruction';
    q('.demo-folder-dialog').hidden=stage!=='folder'||t<2.8;
    renderFlowText(q('.demo-attached'),(i>(mode3?1:2)||stage==='folder'&&t>6.2?folder.name:''));
    q('.demo-skill-popup').hidden=stage!=='skill'||t<2.8;
    el.dataset.overlay=String(!q('.demo-folder-dialog').hidden||!q('.demo-skill-popup').hidden||!q('.demo-instruction').hidden);
    const typing=stage==='type',pastType=i>stageNames.indexOf('type'),prompt=value(data,'prompt');
    const typedText=stage==='skill'?(t>durations[i]-1.5?story.skill+' 스킬을 사용해 줘':'업무 절차서'):(typing?prompt.slice(0,Math.max(0,Math.floor((t-2)/.045))):pastType?prompt:'');
    renderFlowText(q('.demo-typed'),typedText);
    q('.demo-typed').dataset.placeholder=stage==='folder'?'압축을 푼 업무 폴더를 열어요':stage==='skill'?'스킬 이름이나 경로를 알려 줘요':'지시문을 붙여 넣어요';
    q('.demo-send').setAttribute('aria-disabled',String(!q('.demo-typed').textContent.trim()));
    q('.demo-welcome').hidden=i>=stageNames.indexOf(mode3?'log':'send');
    q('.demo-plan').hidden=!(stage==='send'&&t>3||stage==='log'&&t<2);
    el.dataset.plan=String(!q('.demo-plan').hidden);
    q('.demo-log').hidden=stage!=='log';
    const count=Math.max(0,Math.floor((t-1)/(durations[i]-2)*log.length)+1);
    q('.demo-log').querySelectorAll('li').forEach((li,n)=>{li.hidden=n>=count;});
    q('.demo-results').hidden=stage!=='result';
    const detail=q('.demo-mobile-detail');
    const detailText=stage==='type'?q('.demo-typed').textContent:stage==='result'?[...(story.outputs || []),story.report].filter(Boolean).join(' · '):stage==='folder'?folder.name:stage==='instruction'?'AGENTS.md · 원본 보존 · 근거 표시 · 미정 유지':stage==='skill'?story.skill:stage==='log'?log[Math.max(0,Math.min(log.length-1,count-1))]?.[1] || '':'';
    renderFlowText(detail,detailText || '');
    detail.hidden=!detail.textContent;
    renderFlowText(q('.demo-caption'),`${i+1} · ${shots[i]?.[0] || ''}. ${shots[i]?.[1] || ''}`);
    q('.demo-progress i').style.transform=`scaleX(${position/length})`;q('.demo-progress').setAttribute('aria-valuenow',String(Math.round(position/length*100)));
    q('[data-demo-action=play]').textContent=playing?'일시정지':'이 단계 재생';q('.demo-step-hint').hidden=playing;q('[data-demo-action=speed]').textContent=`${speed}×`;
    q('[data-demo-action=speed]').disabled=reduced;q('[data-demo-action=restart]').textContent=reduced?'다시 보기':'처음부터';
    q('[data-demo-action=previous]').disabled=i===0;q('[data-demo-action=next]').disabled=i===shots.length-1;
    q('[data-demo-action=follow]').hidden=options.role!=='student'||!detached||!!options.local;
    q('.demo-time').textContent=`${Math.floor(position)} / ${length}초`;
    // Complete text, controls and visibility first; then measure one final layout.
    frameTarget(stage,t);
    if(lastShot!==i){lastShot=i;el.dispatchEvent(new CustomEvent('demo-shot',{bubbles:true,detail:{index:i}}));}
  }
  function schedule(){if(!disposed&&playing&&raf===undefined)raf=requestAnimationFrame(update);}
  function update(){
    raf=undefined;if(disposed||!playing)return;
    position=timeline.sample(anchorPosition,(performance.now()-anchor)/1000,speed);
    const ended=position>=endAt(indexAt(anchorPosition));if(ended)playing=false;
    render();if(ended)publish();schedule();
  }
  function seek(p,run=playing){position=Math.max(0,Math.min(length,p));playing=!reduced&&run&&position<length;anchorPosition=position;anchor=performance.now();render();schedule();}
  // Publish the same static step when the host requests reduced motion.
  function publish(){lastRevision='';if(options.role==='host'&&!options.local)options.onControl?.({type:'demo',id,position,playing,speed});}
  function step(index){seek(reduced?endAt(index):starts[index],!reduced);}
  function action(name){
    if(name==='follow'){detached=false;lastRevision='';if(remote)sync(remote);return;}
    if(options.role==='student'&&!options.local)detached=true;
    if(name==='play'){const i=indexAt(position);if(reduced)seek(endAt(i),false);else if(position>=endAt(i))seek(starts[i],true);else seek(position,!playing);}
    if(name==='previous')step(Math.max(0,indexAt(position)-1));
    if(name==='next')step(Math.min(shots.length-1,indexAt(position)+1));
    if(name==='speed'&&!reduced){speed=speed===1?2:speed===2?.75:1;seek(position);}
    if(name==='restart')seek(reduced?length:0,!reduced);
    publish();render();
  }
  const click=e=>{const button=e.target.closest('[data-demo-action]');if(button)action(button.dataset.demoAction);};el.addEventListener('click',click);
  const observer=new ResizeObserver(render);observer.observe(q('.demo-viewport'));render();schedule();
  function sync(room){remote=room;const s=room.demo;if(options.local||detached||!s||s.id!==id)return;const revision=JSON.stringify(s);if(revision===lastRevision)return;lastRevision=revision;speed=s.speed;
    const viewRevision=room.demoView?.revision??0,opening=s.position===0&&viewRevision!==lastViewRevision;lastViewRevision=viewRevision;
    if(reduced){seek(timeline.staticPosition(s.position,opening),false);return;}
    const now=options.now?.() || Date.now(),p=timeline.sample(s.position,s.playing?Math.max(0,now-s.at)/1000:0,s.speed);seek(p,s.playing&&p<endAt(indexAt(s.position)));
  }
  return {element:scene,sync,advance(direction){const exit=timeline.boundary(position,direction)||(direction>0&&indexAt(position)===durations.length-1?1:0);if(exit)return exit;action(direction<0?'previous':'next');return 0;},restart:()=>action('restart'),dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();el.removeEventListener('click',click);}};
}
