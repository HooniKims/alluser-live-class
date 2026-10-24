// Semantic final states are visible before animation and with reduced motion.
const replay = '<button type="button" class="replay-scene" aria-label="장면 다시 재생">↻ 다시 보기</button>';
const wrap = (name, body) => `<section class="motion-scene scene-${name}" data-scene="${name}" aria-label="${({hero:'오늘의 산출물',compare:'Chat과 Work의 작업 초점',loop:'계획 실행 확인 수정',skill:'프롬프트와 저장된 스킬',flow:'자료에서 재사용까지',windows:'실습 창 배치',rules:'연수의 세 가지 규칙',break:'5분 휴식'})[name]}">${replay}${body}</section>`;
export function sceneHTML(kind) {
  if(kind==='rules') return wrap(kind,`<div class="rules-grid">${[['◇','가상 자료','실제 학생 정보 대신, 창작 자료만 써요.'],['＋','새 파일 만들기','자료를 읽고, 결과물을 새로 만들어요.'],['✓','마지막 확인은 교사','발송·게시 전, 원문과 직접 대조해요.']].map(([icon,title,body])=>`<section class="rule-card"><span aria-hidden="true">${icon}</span><h2>${title}</h2><p>${body}</p></section>`).join('')}</div>`);
  if(kind==='break') return wrap(kind,`<div class="break-clock" role="timer" aria-label="휴식 타이머"><svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="184"/><circle class="break-progress" cx="200" cy="200" r="184" pathLength="100"/></svg><div><span>잠깐, 5분의 여유</span><b>05:00</b><p class="break-status">정지 상태 · 강사가 시작하면 함께 흘러가요</p></div></div>`);
  if(kind==='hero') return wrap(kind,`<div class="hero-kicker">두 시간, 세 가지 결과</div><div class="hero-line"><span class="hero-rise">대답을 넘어,</span></div><div class="hero-line"><span class="hero-rise">일을 <span class="weight-word"><span>맡기다.</span><b aria-hidden="true">맡기다.</b></span></span></div><div class="hero-outcomes">${['안내문 초안','확인 목록','재사용 스킬'].map((label,i)=>`<div class="outcome"><span class="outcome-number" data-count="${i+1}">0${i+1}</span><span>${label}</span></div>`).join('')}</div>`);
  if(kind==='compare') return wrap(kind,`<div class="compare-diagram"><section class="chat-lane"><div class="lane-label"><b>Chat</b><span>질문과 대화</span></div><div class="scene-input">안내문을 준비해 줘</div><div class="typing" aria-hidden="true"><i></i><i></i><i></i></div><div class="chat-answer"><span>안내문 초안입니다.</span><div class="text-lines"><i></i><i></i><i></i></div></div><div class="lane-end compare-ending">대답은 여기서 끝</div></section><section class="work-lane"><div class="lane-label"><b>Work</b><span>여러 단계 위임</span></div><div class="scene-input">안내문을 준비해 줘</div><div class="work-plan">${['자료 읽기','초안 만들기','근거 확인'].map(s=>`<div><span class="plan-check">✓</span>${s}</div>`).join('')}</div><div class="work-progress"><span></span></div><div class="work-files"><div class="work-file"><span>DOCX</span>가정통신문_v1.docx</div><div class="work-file"><span>TXT</span>확인목록_v1.txt</div></div><div class="verify-stamp">원문 대조 ✓</div><div class="compare-ending">일은 결과물로 끝</div></section></div><p class="scene-caption">작업 초점의 차이예요. <strong>Chat도 도구를 사용할 수 있어요.</strong></p>`);
  if(kind==='loop') return wrap(kind,`<div class="loop-diagram"><svg class="loop-ring" viewBox="0 0 400 400" aria-hidden="true"><circle class="ring-base" cx="200" cy="200" r="180"/><circle class="ring-path" cx="200" cy="200" r="180" pathLength="100"/><g class="orbit"><circle class="orbit-glow" cx="200" cy="20" r="12"/><circle class="orbit-dot" cx="200" cy="20" r="5"/></g></svg>${['계획','실행','확인','수정'].map((s,i)=>`<div class="loop-node node-${i}"><small>0${i+1}</small><b>${s}</b><i class="node-light"></i></div>`).join('')}<div class="loop-center"><small>일을 맡기고</small><div class="phase-labels">${['계획을 세우고','도구로 실행하고','원문과 비교하고','다시 고쳐요'].map(s=>`<span class="phase-label" aria-hidden="true">${s}</span>`).join('')}<strong class="loop-final">마지막 <span>확인은</span><br>교사</strong></div></div></div>`);
  if(kind==='flow') return wrap(kind,`<div class="flow-path">${['자료','실행','대조','수정','저장','재사용'].map((s,i)=>`<div class="flow-stop"><span class="flow-line"></span><span class="flow-dot"></span><small>0${i+1}</small><b>${s}</b><p class="flow-description">${['원문을 읽어요','파일을 만들어요','근거를 맞춰요','바뀐 곳을 고쳐요','절차를 남겨요','새 일에 써요'][i]}</p></div>`).join('')}</div>`);
  if(kind==='skill') return wrap(kind,`<div class="skill-diagram"><div class="one-off"><span class="eyebrow">일회용 프롬프트</span><div class="loose-paper">이번 일을<br>부탁해요<div class="paper-lines"></div></div><div class="one-off-memory"><div class="paper-ghost" aria-hidden="true"></div><span class="one-off-end">한 번 쓰고 끝</span><p class="one-off-repeat">다음에도 처음부터 다시 설명</p></div></div><div class="skill-build"><span class="eyebrow">스킬 · 다시 쓰는 절차</span><div class="manual-stack"><i class="manual-paper"></i><i class="manual-paper"></i><i class="manual-paper"></i><div class="manual-cover"><small>업무 매뉴얼 초안</small><strong>학교 안내문<br>준비</strong><span>검토 → 저장</span></div></div><div class="new-chat"><span>새 대화</span><div class="installed-skill">✓ 저장 → 새 대화에서 @선택</div><strong>다른 자료로 실행</strong></div></div></div><p class="scene-caption">매뉴얼 초안 ≠ 저장된 스킬. <strong>새 대화에서 선택하고 시험해요.</strong></p>`);
  if(kind==='windows') return wrap(kind,`<div class="window-layout"><div class="mini-window meeting-window"><div class="window-bar">화상회의</div><div class="meeting-person"><span>강사</span></div><span class="window-foot">설명 듣기</span></div><div class="mini-window platform-window"><div class="window-bar">라이브 클래스</div><div class="mini-prompt"><i></i><i></i><b>복사 ↗</b></div><span class="window-foot">자료와 실습 카드</span></div><div class="mini-window app-window"><div class="window-bar">ChatGPT 앱 · Work</div><div class="mini-result"><b>붙여넣기</b><span>✓ 파일 열기</span></div><span class="window-foot">맡기고 검토하기</span></div></div><svg class="scene-cursor" viewBox="0 0 40 48" aria-hidden="true"><path d="M4 3L33 29L20 30L15 43Z"/><circle cx="8" cy="9" r="7"/></svg><div class="window-route">${['복사','붙여넣기','확인','체크인'].map((s,i)=>`<span><small>${i+1}</small>${s}${i<3?'<i>→</i>':''}</span>`).join('')}</div>`);
  return '';
}

export function mountScenes(root, reduced=false) {
  const scenes=[...root.querySelectorAll('[data-scene]')];
  const states=new Map();
  function play(scene) {
    let state=states.get(scene);if(state){state.animations.forEach(a=>a.cancel());state.frames.forEach(cancelAnimationFrame);}
    state={animations:[],frames:[]};states.set(scene,state);
    const q=s=>[...scene.querySelectorAll(s)];
    const animate=(selector,frames,duration=500,delay=0,extra={})=>q(selector).forEach((el,i)=>{
      if(reduced)return;
      state.animations.push(el.animate(frames,{duration,delay:typeof delay==='function'?delay(i):delay,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both',...extra}));
    });
    const enter=(selector,delay=0,x=0,y=24)=>animate(selector,[{opacity:0,transform:`translate(${x}px,${y}px)`},{opacity:1,transform:'translate(0,0)'}],650,delay);
    scene.dataset.playing=reduced?'final':'playing';
    q('[data-count]').forEach(el=>{el.textContent=String(el.dataset.count).padStart(2,'0');});
    if(reduced)return;
    if(scene.dataset.scene==='rules')enter('.rule-card',i=>i*240,0,35);
    if(scene.dataset.scene==='hero') {
      animate('.hero-rise',[{transform:'translateY(115%)'},{transform:'translateY(0)'}],950,i=>150+i*180);
      animate('.weight-word b',[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],1100,1050);
      enter('.outcome',i=>1550+i*180);
      q('[data-count]').forEach((el,i)=>{const start=performance.now()+1550+i*180;const tick=now=>{const t=Math.max(0,Math.min(1,(now-start)/600));el.textContent=String(Math.round(Number(el.dataset.count)*t)).padStart(2,'0');if(t<1)state.frames.push(requestAnimationFrame(tick));};state.frames.push(requestAnimationFrame(tick));});
    }
    if(scene.dataset.scene==='compare') {
      enter('.scene-input',0,0,12);
      animate('.typing',[{opacity:0,offset:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0,offset:1}],1250,350);
      animate('.typing i',[{transform:'translateY(0)'},{transform:'translateY(-5px)'},{transform:'translateY(0)'}],400,i=>400+i*110,{iterations:3,fill:'backwards'});
      enter('.chat-answer',1550,-12,10);
      enter('.work-plan>div',i=>500+i*550,16,0);
      enter('.plan-check',i=>800+i*550,0,-8);
      animate('.work-progress span',[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],1900,1100);
      animate('.work-file',[{opacity:0,transform:'translate(90px,25px) scale(.9)',boxShadow:'0 0 0 #0000'},{opacity:1,transform:'translate(-6px,-6px) scale(1.03)',boxShadow:'0 18px 28px #0003',offset:.7},{opacity:1,transform:'translate(0,0) scale(1)',boxShadow:'0 8px 18px #0002'}],750,i=>2700+i*400);
      enter('.compare-ending',i=>3900+i*200,0,20);
      animate('.verify-stamp',[{opacity:0,transform:'scale(1.7) rotate(-16deg)'},{opacity:1,transform:'scale(1) rotate(-7deg)'}],450,3800);
    }
    if(scene.dataset.scene==='loop') {
      animate('.ring-path',[{strokeDashoffset:100},{strokeDashoffset:0}],4000,100,{easing:'linear'});
      animate('.loop-node b',[{scale:1,fontWeight:500},{scale:1.18,fontWeight:900,offset:.4},{scale:1,fontWeight:500}],1100,i=>i*950,{easing:'linear'});
      animate('.orbit',[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],4000,100,{easing:'linear'});
      animate('.node-light',[{opacity:0,offset:0},{opacity:1,offset:.1},{opacity:1,offset:.75},{opacity:0,offset:1}],1100,i=>i*950,{easing:'linear'});
      animate('.phase-label',[{opacity:0,offset:0},{opacity:1,offset:.1},{opacity:1,offset:.8},{opacity:0,offset:1}],1000,i=>i*1000,{easing:'linear'});
      enter('.loop-final',4100,0,10);
      animate('.phase-label',[{transform:'translateY(14px) scale(.9)'},{transform:'translateY(0) scale(1.05)',offset:.4},{transform:'translateY(-8px) scale(1)'}],1000,i=>i*1000,{easing:'linear'});
    }
    if(scene.dataset.scene==='flow') {
      animate('.flow-line',[{transform:'scaleX(0) scaleY(0)'},{transform:'scaleX(1) scaleY(1)'}],500,i=>i*450);
      enter('.flow-stop>small',i=>i*450+150);enter('.flow-stop>b',i=>i*450+150);enter('.flow-dot',i=>i*450+50,0,0);enter('.flow-description',i=>i*450+300,0,12);
    }
    if(scene.dataset.scene==='skill') {
      animate('.loose-paper',[{opacity:1,transform:'translate(0,0) rotate(-5deg)',offset:0},{opacity:1,transform:'translate(0,0) rotate(-5deg)',offset:.4},{opacity:0,transform:'translate(-160px,-140px) rotate(-48deg)',offset:1}],2200,0,{easing:'linear'});
      enter('.one-off-memory',2000,0,12);
      animate('.manual-paper',[{opacity:0,transform:'translate(70px,-40px) rotate(25deg)'},{opacity:1,transform:'translate(0,0) rotate(0deg)'}],800,i=>500+i*350);enter('.manual-cover',1700,0,25);
      animate('.manual-stack',[{transform:'translateY(0) scale(1)',offset:0},{transform:'translateY(0) scale(1)',offset:.65},{transform:'translateY(10px) scale(1)',offset:1}],3600);
      enter('.new-chat',2700,0,40);enter('.installed-skill',3550,0,-25);
    }
    if(scene.dataset.scene==='windows') {
      const sceneBox=scene.getBoundingClientRect();
      const targets=['.mini-prompt b','.mini-result b','.mini-result>span','.window-route>span:last-child'].map(selector=>{const r=scene.querySelector(selector).getBoundingClientRect();return {transform:`translate(${r.left-sceneBox.left+r.width*.65}px,${r.top-sceneBox.top+r.height*.5}px)`};});
      enter('.mini-window',i=>i*400,35,30);
      enter('.window-route>span',i=>1450+i*600,15,0);
      animate('.scene-cursor',targets.flatMap((frame,i)=>[{...frame,offset:i/4},{...frame,offset:(i+.7)/4}]).concat([{...targets[3],offset:1}]),3200,1400,{easing:'ease-in-out'});
      animate('.scene-cursor circle',[{opacity:0,scale:.4},{opacity:1,scale:1.8},{opacity:0,scale:2.4}],800,1400,{iterations:4});
    }
  }
  for(const scene of scenes){play(scene);scene.addEventListener('click',e=>{if(e.target.closest('a,input,.rule-card'))return;play(scene);});}
  return {dispose(){for(const state of states.values()){state.animations.forEach(a=>a.cancel());state.frames.forEach(cancelAnimationFrame);}},finish(){reduced=true;scenes.forEach(play);},play};
}
