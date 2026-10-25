import {escapeHTML as e} from './markdown.js';
import {value,demoDurations} from './block-data.js';
import {folders} from './folders.js';
export function demoHTML(data, options={}) {
  const id=value(data,'id'), story=options.stories?.[id] || {}, payload={...data,story};
  return `<div class="demo-player" data-demo="${e(JSON.stringify(payload))}"><p class="demo-disclaimer">ChatGPT 데스크톱 앱 · 재현 화면</p><div class="demo-viewport"><div class="demo-camera"><div class="demo-app"><header class="demo-window-bar"><span class="neutral-dots" aria-hidden="true">● ● ●</span><b>ChatGPT</b></header><aside class="demo-sidebar"><b>새 대화</b><span>대화</span><span>파일</span><span>스킬</span></aside><div class="demo-mode"><span data-mode="Chat">Chat</span><span data-mode="Work">Work</span></div><main class="demo-workspace"><div class="demo-welcome">어떤 일을 맡길까요?</div><div class="demo-plan"><small>계획을 세워요</small><p>폴더를 읽어요 → 필요한 정보를 확인해요 → 새 파일을 만들어요</p></div><ol class="demo-log"></ol><div class="demo-results"></div></main><div class="demo-composer"><span class="demo-attached"></span><div class="demo-typed"></div><span class="demo-attach">＋</span><span class="demo-send" aria-label="전송" aria-disabled="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19 V5 M5 12 L12 5 L19 12"/></svg></span></div><div class="demo-folder-dialog"><small>바탕화면 · 폴더를 골라요</small><strong></strong><span>이 폴더 연결하기</span></div><div class="demo-skill-popup"><small>스킬을 골라요</small><strong></strong></div></div><svg class="demo-cursor" viewBox="0 0 40 48" aria-hidden="true"><path d="M4 3 L32 28 L20 29 L15 43 Z"/><circle cx="8" cy="9" r="12"/></svg></div></div><div class="demo-caption" aria-live="polite"></div><div class="demo-mobile-detail"></div><div class="demo-progress" role="progressbar" aria-label="시연 진행" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="demo-controls"><button data-demo-action="previous" aria-label="이전 샷">←</button><button data-demo-action="play">일시정지</button><button data-demo-action="next" aria-label="다음 샷">→</button><button data-demo-action="speed" aria-label="재생 속도">1×</button><button data-demo-action="restart">처음부터</button><span class="demo-time"></span><button data-demo-action="follow" hidden>선생님과 함께 보기</button></div><details class="demo-transcript"><summary>시연 순서 읽기</summary><ol>${(data.fields.shot || []).map(x=>`<li>${e(x)}</li>`).join('')}</ol><p>${e(value(data,'prompt'))}</p></details></div>`;
}
export function mountDemo(scene, reduced, options={}) {
  const el=scene.querySelector('.demo-player'), data=JSON.parse(el.dataset.demo), id=value(data,'id'), story=data.story;
  const shots=(data.fields.shot || []).map(x=>x.split('|').map(s=>s.trim())), durations=demoDurations(data), starts=durations.map((_,i)=>durations.slice(0,i).reduce((a,b)=>a+b,0)), length=durations.reduce((a,b)=>a+b,0);
  const q=s=>el.querySelector(s), gsap=globalThis.gsap;
  let position=reduced?length:0,playing=!reduced,speed=1,anchor=performance.now(),anchorPosition=position,raf,disposed=false,detached=!!options.local,lastRevision='',remote=null,lastShot=-1;
  const mode3=id==='practice3b', folder=folders[mode3?'F2':'F1'];
  q('.demo-folder-dialog strong').textContent=folder?.name || '';
  q('.demo-skill-popup strong').textContent=story.skill || '';
  const log=story.logs || [];
  q('.demo-log').innerHTML=log.map(([tag,text])=>`<li><b>${e(tag)}</b><span>${e(text)}</span></li>`).join('');
  q('.demo-results').innerHTML=(story.outputs || []).map((x,i)=>`<article><small>0${i+1} · 새 파일</small><strong>${e(x)}</strong></article>`).join('')+`<p>${e(story.report || '파일을 열어 확인해요.')}</p>`;
  function indexAt(p){let i=starts.findLastIndex(s=>p>=s);return Math.max(0,Math.min(shots.length-1,i));}
  const stageNames=mode3?['open','folder','skill','type','log','result']:['open','mode','folder','type','send','log','result'];
  const targets={open:[450,250,1],mode:[520,100,2.2],folder:[500,250,1.8],skill:[575,300,1.9],type:[535,410,1.65],send:[690,415,1.8],log:[530,225,1.65],result:[530,280,1.2]};
  const cursors={open:[230,135],mode:[588,70],folder:[625,320],skill:[645,335],type:[470,420],send:[825,450],log:[730,250],result:[660,290]};
  let camera;
  function cursorPoint(x,y){return matchMedia('(max-width:600px)').matches?{x:Math.min(300,Math.max(30,(x-195)*.46+12)),y:y>380?y-30:y}:{x,y};}
  function buildCamera(){
    camera?.kill();camera=gsap.timeline({paused:true});
    const viewport=q('.demo-viewport'),w=viewport.clientWidth,h=viewport.clientHeight,mobile=matchMedia('(max-width:600px)').matches,base=mobile?w/340:Math.min(w/900,h/500);
    const mobileTargets={open:[170,150,1],mode:[170,90,1],folder:[170,250,1],skill:[170,245,1],type:[170,325,1],send:[170,325,1],log:[170,260,1],result:[170,270,1]};
    const tx=([x,y,z],stage='open')=>{if(mobile)[x,y,z]=mobileTargets[stage];const scale=base*z;return {scale,x:w/2-x*scale,y:h/2-y*scale};};
    camera.set(q('.demo-camera'),tx(targets.open),0);
    stageNames.forEach((stage,i)=>{
      camera.to(q('.demo-camera'),{...tx(stage==='folder'?[400,420,1.8]:stage==='skill'?[500,410,1.7]:targets[stage],stage),duration:1.5,ease:'power3.inOut'},starts[i]);
      if(stage==='folder'||stage==='skill'){
        camera.to(q('.demo-camera'),{...tx(targets[stage],stage),duration:1.5,ease:'power3.inOut'},starts[i]+3);
        camera.to(q('.demo-cursor'),{...cursorPoint(...cursors[stage]),duration:1.3,ease:'power3.inOut'},starts[i]+4.1);
        camera.fromTo(q('.demo-cursor circle'),{scale:.4,opacity:0},{scale:2,opacity:.8,duration:.35,repeat:1,yoyo:true},starts[i]+5.4);
      }
      if(stage==='send')camera.to(q('.demo-camera'),{...tx(targets.log,'log'),duration:1.5,ease:'power3.inOut'},starts[i]+3.4);
      if(mode3&&stage==='type'){
        camera.to(q('.demo-cursor'),{...cursorPoint(825,450),duration:1.2,ease:'power3.inOut'},starts[i]+6);
        camera.fromTo(q('.demo-cursor circle'),{scale:.4,opacity:0},{scale:2,opacity:.8,duration:.35,repeat:1,yoyo:true},starts[i]+7.2);
      }
      camera.to(q('.demo-cursor'),{...cursorPoint(stage==='folder'?218:stage==='skill'?420:cursors[stage][0],stage==='folder'?460:stage==='skill'?420:cursors[stage][1]),duration:1.4,ease:'power3.inOut'},starts[i]+1.2);
      camera.fromTo(q('.demo-cursor circle'),{scale:.4,opacity:0},{scale:2,opacity:.8,duration:.35,repeat:1,yoyo:true},starts[i]+2.6);
    });
    camera.to(q('.demo-camera'),{...tx(targets.open,mobile?'result':'open'),duration:1.6,ease:'power3.inOut'},length-2);
    camera.time(position,false);
  }
  function render(){
    const i=indexAt(position),stage=stageNames[i],t=position-starts[i],modeOn=mode3||i>1||(i===1&&t>2.6);
    el.dataset.shot=String(i);el.dataset.stage=stage;el.dataset.playing=String(playing);el.dataset.position=position.toFixed(3);el.dataset.duration=String(length);
    scene.dataset.playing=playing?'playing':'final';camera?.time(position,false);
    q('[data-mode=Work]').classList.toggle('selected',modeOn);q('[data-mode=Chat]').classList.toggle('selected',!modeOn);
    q('.demo-folder-dialog').hidden=stage!=='folder'||t<2.8||t>durations[i]-1.2;
    q('.demo-attached').textContent=(i>(mode3?1:2)||stage==='folder'&&t>6.2)?folder.name:'';
    q('.demo-skill-popup').hidden=stage!=='skill'||t<2.8||t>durations[i]-1.5;
    el.dataset.overlay=String(!q('.demo-folder-dialog').hidden||!q('.demo-skill-popup').hidden);
    const typing=stage==='type',pastType=i>stageNames.indexOf('type'),prompt=value(data,'prompt');
    q('.demo-typed').textContent=stage==='skill'?(t>durations[i]-1.5?'@'+story.skill:'@'):(typing?prompt.slice(0,Math.max(0,Math.floor((t-2)/.045))):pastType?prompt:'');
    q('.demo-send').setAttribute('aria-disabled',String(!q('.demo-typed').textContent.trim()));
    q('.demo-welcome').hidden=i>=stageNames.indexOf(mode3?'log':'send');
    q('.demo-plan').hidden=!(stage==='send'&&t>3||stage==='log'&&t<2);
    el.dataset.plan=String(!q('.demo-plan').hidden);
    q('.demo-log').hidden=stage!=='log';
    const count=Math.max(0,Math.floor((t-1)/(durations[i]-2)*log.length)+1);
    q('.demo-log').querySelectorAll('li').forEach((li,n)=>{li.hidden=n>=count;const fraction=Math.max(0,Math.min(1,(t-1-n*(durations[i]-2)/log.length)/.55));li.style.clipPath=`inset(0 ${(1-fraction)*100}% 0 0)`;});
    q('.demo-results').hidden=stage!=='result';
    const workspace=q('.demo-workspace'),composer=q('.demo-composer');
    // Intersect the app workspace with the camera's visible rectangle. This
    // also keeps the newest row inside the viewport during zoom transitions.
    const transform=new DOMMatrixReadOnly(getComputedStyle(q('.demo-camera')).transform);
    const cameraScale=transform.a || 1,viewportHeight=q('.demo-viewport').clientHeight;
    const progressStage=stage==='log'||stage==='result';
    workspace.style.top=progressStage?`${Math.max(matchMedia('(max-width:600px)').matches?70:105,(12-transform.f)/cameraScale)}px`:'';
    composer.style.bottom=progressStage?`${Math.max(20,500-(viewportHeight-12-transform.f)/cameraScale)}px`:'';
    workspace.style.bottom=`${500-composer.offsetTop+12}px`;
    if(stage==='log')workspace.scrollTop=workspace.scrollHeight;else if(lastShot!==i)workspace.scrollTop=0;
    workspace.classList.toggle('has-scrolled-log',stage==='log' && workspace.scrollTop>1);
    const detail=q('.demo-mobile-detail');
    detail.textContent=stage==='type'?q('.demo-typed').textContent:stage==='result'?[...(story.outputs || []),story.report].filter(Boolean).join(' · '):stage==='folder'?folder.name:stage==='skill'?'@'+story.skill:stage==='log'?log[Math.max(0,Math.min(log.length-1,count-1))]?.[1] || '':'';
    detail.hidden=!detail.textContent;
    q('.demo-caption').textContent=`${i+1} · ${shots[i]?.[0] || ''} — ${shots[i]?.[1] || ''}`;
    q('.demo-progress i').style.transform=`scaleX(${position/length})`;q('.demo-progress').setAttribute('aria-valuenow',String(Math.round(position/length*100)));
    q('[data-demo-action=play]').textContent=playing?'일시정지':'재생';q('[data-demo-action=speed]').textContent=`${speed}×`;
    q('[data-demo-action=previous]').disabled=i===0;q('[data-demo-action=next]').disabled=i===shots.length-1;
    q('[data-demo-action=follow]').hidden=options.role!=='student'||!detached||!!options.local;
    q('.demo-time').textContent=`${Math.floor(position)} / ${length}초`;
    if(lastShot!==i){lastShot=i;el.dispatchEvent(new CustomEvent('demo-shot',{bubbles:true,detail:{index:i}}));}
  }
  function update(){if(disposed)return;if(playing){position=Math.min(length,anchorPosition+(performance.now()-anchor)/1000*speed);if(position>=length)playing=false;}render();raf=requestAnimationFrame(update);}
  function seek(p,run=playing){position=Math.max(0,Math.min(length,p));playing=run&&position<length;anchorPosition=position;anchor=performance.now();render();}
  function publish(){lastRevision='';if(options.role==='host'&&!options.local)options.onControl?.({type:'demo',id,position,playing,speed});}
  function action(name){
    if(name==='follow'){detached=false;lastRevision='';if(remote)sync(remote);return;}
    if(options.role==='student'&&!options.local)detached=true;
    if(name==='play'){if(position>=length)seek(0,true);else seek(position,!playing);}
    if(name==='previous')seek(starts[Math.max(0,indexAt(position)-1)]);
    if(name==='next')seek(starts[Math.min(shots.length-1,indexAt(position)+1)]);
    if(name==='speed'){speed=speed===1?.75:1;seek(position);}
    if(name==='restart')seek(0,!reduced);
    publish();render();
  }
  const click=e=>{const button=e.target.closest('[data-demo-action]');if(button)action(button.dataset.demoAction);};el.addEventListener('click',click);
  const observer=new ResizeObserver(buildCamera);observer.observe(q('.demo-viewport'));buildCamera();update();
  function sync(room){remote=room;const s=room.demo;if(options.local||detached||!s||s.id!==id)return;const revision=JSON.stringify(s);if(revision===lastRevision)return;lastRevision=revision;speed=s.speed;
    if(reduced){seek(length,false);return;}
    const now=options.now?.() || Date.now();seek(s.position+(s.playing?Math.max(0,now-s.at)/1000*s.speed:0),s.playing);
  }
  return {element:scene,sync,restart:()=>action('restart'),dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();camera?.kill();el.removeEventListener('click',click);}};
}
