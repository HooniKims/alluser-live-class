import {stepTimeline} from './demo-steps.js';
import {escapeHTML as e, inline} from './markdown.js';
import {value, demoLength} from './block-data.js';

// These are explanatory diagrams, not recordings or a model's private thoughts.
const ring = (large=false) => `<div class="intro-loop"><svg viewBox="${large ? '75 25 170 170' : '0 0 320 220'}" aria-hidden="true"><ellipse class="intro-track gpt-track" cx="156" cy="110" rx="77" ry="77"/><ellipse class="intro-track claude-track" cx="164" cy="110" rx="77" ry="77"/><g class="intro-orbit gpt-orbit"><circle cx="156" cy="33" r="7"/></g><g class="intro-orbit claude-orbit"><circle cx="164" cy="33" r="7"/></g></svg><span class="loop-step step-0">생각해요</span><span class="loop-step step-1">검색해요<small>도구</small></span><span class="loop-step step-2">결과를 확인해요</span><span class="loop-step step-3">다시 판단해요</span><b class="intro-lap">같은 반복 구조</b></div>`;
export function introHTML(kind, data) {
  const v=key=>value(data,key);
  const controls='<button type="button" class="intro-follow" hidden>선생님과 함께 보기</button>';
  if(kind==='everyday')return `<div class="intro-player" data-intro="${e(JSON.stringify(data))}"><div class="intro-services"><section class="intro-service service-gpt"><header><img src="/brand/openai-blossom.svg" alt="OpenAI" width="36" height="36"><b>ChatGPT</b><span>OpenAI</span></header></section><section class="intro-service service-claude"><header><img class="claude-logo" src="/brand/claude-logo.png" alt="Claude" width="1280" height="275"><span>Anthropic</span></header></section></div><p class="intro-context">필요할 때, 두 서비스 모두 이렇게 일해요 · 이해를 돕는 예시예요</p><div class="intro-paths"><section class="intro-direct"><h2>바로 대답해요</h2><p class="intro-question">${inline(v('ask'))}</p><div class="intro-straight"><span>입력</span><i aria-hidden="true"></i><span>답변</span></div><p class="intro-answer">${inline(v('answer'))}</p><b class="intro-label">바로 대답 · 에이전트 아님</b></section><section class="intro-agent"><h2>여러 단계를 스스로 거쳐요</h2><p class="intro-task">${inline(v('task'))}</p><div class="intro-camera">${ring(true)}<p class="intro-result">${inline(v('result'))}</p></div><b class="intro-label">스스로 여러 단계 · 에이전트처럼 일함</b></section></div><p class="intro-finale">${v('caption').split(' ').map(word=>`<span>${e(word)}</span>`).join(' ')}</p>${controls}</div>`;
  return `<div class="intro-player" data-intro="${e(JSON.stringify(data))}"><div class="intro-assembly"><div class="intro-core">${ring()}<h2 class="intro-core-title">우리만의 에이전트</h2></div>${data.rows.slice(0,4).map((row,i)=>`<article class="intro-piece piece-${i}"><small>0${i+1}</small><h2>${inline(row[0])}</h2><p>${inline(row[1] || '')}</p></article>`).join('')}</div><div class="intro-explanation"><p>${inline(v('caption'))}</p><p><strong>${inline(v('sub'))}</strong></p></div><p class="intro-next">${inline(v('next'))}</p>${controls}</div>`;
}

export function mountIntro(scene,reduced,options={}) {
  const gsap=globalThis.gsap, el=scene.querySelector('.intro-player'), data=JSON.parse(el.dataset.intro);
  const id=value(data,'id'), duration=demoLength(data), q=s=>[...el.querySelectorAll(s)], now=options.now || Date.now;
  const steps=stepTimeline(scene.dataset.scene==='everyday'?[4,1.5,4,4.1,4.4]:[3.5,2,2,2,5.5]);
  let remote=null, detached=!!options.local, anchor=now(), anchorPosition=reduced?duration:0, playing=!reduced, disposed=false, frame, lastFocus='',lastRevision='',lastViewRevision;
  const hint=document.createElement('span');hint.className='demo-step-hint';hint.textContent='→ 또는 Space로 다음 단계';el.append(hint);
  const tl=gsap.timeline({paused:true,defaults:{duration:.85,ease:'power3.out'}});
  const enter=(selector,at,extra={})=>tl.from(q(selector),{autoAlpha:0,y:18,...extra},at);
  if(scene.dataset.scene==='everyday') {
    enter('.intro-service',0,{x:i=>i?35:-35,y:0,stagger:.25});
    enter('.intro-context',.8);enter('.intro-direct',1.2);
    tl.from(q('.intro-straight i'),{scaleX:0,transformOrigin:'left',duration:.7},2);
    enter('.intro-answer',2.6);enter('.intro-direct .intro-label',3.2);
    enter('.intro-agent',4);tl.fromTo(q('.intro-camera'),{scale:.88},{scale:1,duration:1.5,ease:'power3.inOut'},4.5);
    // Two full revolutions; both service colours follow the same cycle.
    tl.fromTo(q('.gpt-orbit'),{rotation:0,svgOrigin:'156 110'},{rotation:720,duration:8,ease:'none'},5.5);
    tl.fromTo(q('.claude-orbit'),{rotation:0,svgOrigin:'164 110'},{rotation:720,duration:8,ease:'none'},5.5);
    for(let lap=0;lap<2;lap++)for(let step=0;step<4;step++){
      tl.fromTo(q(`.step-${step}`),{scale:1},{scale:1.12,duration:.4,yoyo:true,repeat:1},5.5+lap*4+step);
    }
    enter('.intro-result,.intro-agent .intro-label',13.6,{stagger:.3});
    enter('.intro-finale span',15,{y:26,stagger:.15,duration:1.1});
  } else {
    enter('.intro-core',0,{scale:.9});
    tl.fromTo(q('.gpt-orbit'),{rotation:0,svgOrigin:'156 110'},{rotation:360,duration:9,ease:'none'},0);
    tl.fromTo(q('.claude-orbit'),{rotation:0,svgOrigin:'164 110'},{rotation:360,duration:9,ease:'none'},0);
    q('.intro-piece').forEach((piece,i)=>tl.from(piece,{autoAlpha:0,x:i%2?60:-60,y:i<2?-28:28,scale:.9,duration:1.2,ease:'power3.inOut'},1.5+i*2));
    enter('.intro-core-title',9,{scale:.8});enter('.intro-explanation',10,{stagger:.4});enter('.intro-next',12.5);
  }
  tl.to({},{duration:.01},duration-.01);
  function position() {return steps.sample(anchorPosition,playing?Math.max(0,now()-anchor)/1000:0,remote?.speed||1);}
  function publish(){if(options.role==='host'&&!options.local)options.onControl?.({type:'demo',id,position:anchorPosition,playing,speed:remote?.speed||1});}
  function seek(p,run){anchorPosition=p;anchor=now();playing=!reduced&&run;render();}
  function render() {
    const p=position();if(playing&&p>=steps.endAt(steps.indexAt(anchorPosition))){playing=false;anchorPosition=p;publish();}
    tl.time(p,false);el.dataset.position=p.toFixed(3);el.dataset.shot=String(steps.indexAt(p));hint.hidden=playing;
    scene.dataset.playing=playing?'playing':'final';
    el.dataset.laps=String(scene.dataset.scene==='everyday'?Math.min(2,Math.max(0,Math.floor((p-5.5)/4))):0);
    const lap=el.querySelector('.intro-lap');
    if(scene.dataset.scene==='everyday')lap.hidden=p>=13.6;
    if(scene.dataset.scene==='everyday')lap.textContent=p<5.5?'같은 반복 구조':p>=13.5?'2번 확인했어요':`${p<9.5?1:2}번째 확인 중`;
    el.querySelector('.intro-follow').hidden=!detached || !!options.local;
    // Keep the current teaching beat visible in the existing internal scroll area.
    // Move only at beat boundaries, so readers can still scroll freely in between.
    if(!reduced && (detached || !remote || remote.playing)) {
      const beat=scene.dataset.scene==='everyday'?(p<1.6?'start':p<5?'direct':p<16.5?'loop':'end'):(p<1.5?'start':p<11?'assembly':'end');
      if(beat!==lastFocus) {
        lastFocus=beat;
        const scroll=scene.closest('.slide-scroll');
        const target=el.querySelector({start:'.intro-services, .intro-assembly',direct:'.intro-direct',loop:'.intro-agent',assembly:'.intro-core',end:'.intro-finale, .intro-explanation'}[beat]);
        if(scroll && target) {
          const box=target.getBoundingClientRect(), viewport=scroll.getBoundingClientRect();
          if(beat==='start')scroll.scrollTo({top:0,behavior:'smooth'});
          else if(box.bottom>viewport.bottom-12 || box.top<viewport.top+12)scroll.scrollTo({top:beat==='end'?scroll.scrollHeight:scroll.scrollTop+box.top-viewport.top-18,behavior:'smooth'});
        }
      }
    }
  }
  function tick(){if(disposed)return;render();if(!reduced)frame=requestAnimationFrame(tick);}
  function restart(){if(options.role==='student')detached=true;lastFocus='';seek(reduced?duration:0,!reduced);publish();}
  function sync(room){const s=room.demo;if(!s||s.id!==id)return;remote=s;if(detached)return;const revision=JSON.stringify(s);if(revision===lastRevision)return;lastRevision=revision;const viewRevision=room.demoView?.revision??0,opening=s.position===0&&viewRevision!==lastViewRevision;lastViewRevision=viewRevision;const p=reduced?steps.staticPosition(s.position,opening):steps.sample(s.position,s.playing?Math.max(0,now()-s.at)/1000:0,s.speed);seek(p,s.playing&&p<steps.endAt(steps.indexAt(s.position)));}
  const follow=()=>{detached=false;lastRevision='';if(remote)sync({demo:remote});};el.querySelector('.intro-follow').addEventListener('click',follow);
  tick();
  return {element:scene,restart,sync,advance(direction){const p=position(),exit=steps.boundary(p,direction)||(direction>0&&steps.indexAt(p)===steps.starts.length-1?1:0);if(exit)return exit;const i=Math.max(0,Math.min(steps.starts.length-1,steps.indexAt(p)+direction));if(options.role==='student')detached=true;seek(reduced?steps.endAt(i):steps.starts[i],!reduced);publish();return 0;},dispose(){disposed=true;cancelAnimationFrame(frame);tl.revert();el.querySelector('.intro-follow').removeEventListener('click',follow);}};
}
