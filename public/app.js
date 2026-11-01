import {demoKeyDirection} from './demo-steps.js';
import { splitSlides, escapeHTML, flowText } from './markdown.js';
import { mountScenes } from './scenes.js';

const $ = selector => document.querySelector(selector);
const app = $('#app');
let slides=[], room=null, socket=null, reconnectTimer, heartbeat, toastTimer, attempt=0;
let viewer=false, uiTimer=0, lastUiSent='', replayCount=0, replayTarget=0, appliedReplay='', appliedUi='';
let code='', role='', identity=null, connected=false, finished=false, following=true, viewIndex=0;
let modalController=null, modalOpener=null;
let renderedIndex=-1, lastPointer=0, lastPong=Date.now(), sceneController=null, clockInterval, serverOffset=0;
let lastSharedDemoView='';
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const newId=()=>{if(globalThis.crypto?.randomUUID)try{return crypto.randomUUID();}catch{}const b=new Uint8Array(16);if(globalThis.crypto?.getRandomValues)crypto.getRandomValues(b);else for(let i=0;i<16;i++)b[i]=Math.random()*256|0;b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;};
const codePattern=/^[A-HJ-NP-Z2-9]{6}$/;
const stored = {
  get(key) { try{return JSON.parse(sessionStorage.getItem(key));}catch{return null;} },
  set(key,value) {try{sessionStorage.setItem(key,JSON.stringify(value));}catch{/* Current tab still works without persistence. */}}
};
function toast(message) {
  const el=$('#toast');el.textContent=message;el.classList.add('visible');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),1600);
}
async function api(path,body) {
  const response=await fetch(path,{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  const data=await response.json();
  if(!response.ok) {const error=new Error(data.error || '요청을 처리하지 못했어요.');error.status=response.status;throw error;}
  return data;
}
function header(extra='') {
  return `<header class="site-header"><a class="brand" href="/">올유저 <span>라이브 클래스</span></a>${extra}</header>`;
}
function footer() {return '<footer class="site-footer"><span>이전 장도 다시 볼 수 있어요.</span><a href="/host">강사 입장 ↗</a></footer>';}
function formError(message) {$('#form-error').textContent=message;}
function joinScreen(prefill='') {
  app.innerHTML=header('<span class="header-note">수업 화면을 함께 봐요</span>')+`<main id="main" class="entry-layout"><section class="entry-intro"><h1>한 걸음 내딛는<br><strong>에이전트</strong><br>시간</h1><p class="intro-copy">수업 코드를 넣으면 선생님 화면을 함께 봐요.<br>지난 장은 언제든 다시 볼 수 있어요.</p><div class="entry-steps"><span><b>01</b> 코드 입력</span><span><b>02</b> 이름 적기</span><span><b>03</b> 함께 시작</span></div></section><section class="entry-panel"><h2>반가워요.</h2><p class="muted">강사에게 받은 수업 코드로 들어오세요.</p><form id="join-form"><label for="class-code">수업 코드</label><input id="class-code" name="code" class="code-input" maxlength="6" minlength="6" pattern="[A-HJ-NP-Z2-9]{6}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" value="${escapeHTML(prefill)}" required><p class="field-hint">영문과 숫자 6자리 · 0, O, 1, I 제외</p><label for="student-name">이름 또는 별명</label><input id="student-name" name="name" maxlength="20" autocomplete="off" placeholder="예: 김선생" required><p class="field-hint">강사가 알아볼 수 있는 이름으로 적어 주세요.</p><p id="form-error" class="error" role="alert"></p><button type="submit" class="primary wide">수업 들어가기 <span aria-hidden="true">↗</span></button></form><div class="privacy-note"><span aria-hidden="true">ⓘ</span><p>이름 외의 개인정보는 입력하지 않아요.<br>수업 기록은 종료 후 또는 24시간 뒤 정리돼요.</p></div></section></main>`+footer();
  $('#class-code').addEventListener('input',event=>{event.target.value=event.target.value.toUpperCase().replace(/\s/g,'');});
  $('#join-form').addEventListener('submit',async event=> {
    event.preventDefault();const button=event.submitter;button.disabled=true;formError('');
    const value=$('#class-code').value.toUpperCase().trim(),name=$('#student-name').value.trim();
    try {
      if(!codePattern.test(value) || !name || [...name].length>20) throw new Error('수업 코드와 이름을 확인해 주세요.');
      await api(`/api/rooms/${value}`);
      stored.set(`participant:${value}`,{name,id:stored.get(`participant:${value}`)?.id || newId()});
      location.assign(`/c/${value}`);
    }catch(error){formError(error.message);button.disabled=false;}
  });
}
async function hostScreen() {
  const session=await api('/api/session');
  app.innerHTML=header('<a class="quiet-link" href="/">참가자로 입장 ↗</a>')+`<main id="main" class="host-entry"><h1>함께할 수업을<br><strong>열어 볼까요.</strong></h1><p class="muted">수업을 만들고 코드를 나눠 주세요.</p><p class="view-link"><a class="button" href="/view" target="_blank" rel="noopener">상설 강의 페이지 열기 <span aria-hidden="true">↗</span></a><span class="field-hint">강의 뒤에 나눌 주소예요. 코드 없이 강의 전체와 실습 자료를 언제든 볼 수 있어요.</span></p><section class="entry-panel compact">${session.authenticated?'<span class="pill">강사 로그인됨</span><h2>오늘의 수업</h2><button id="create-class" class="primary wide">새 수업 만들기 <span>＋</span></button><div class="divider"><span>또는 이어서 진행</span></div><form id="resume-form"><label for="resume-code">기존 수업 코드</label><div class="input-row"><input id="resume-code" maxlength="6" minlength="6" placeholder="ABC234" autocomplete="off" required><button type="submit">이어 하기</button></div></form><button id="logout" class="text-button">로그아웃</button>':'<h2>강사 로그인</h2><form id="login-form"><label for="password">강사 비밀번호</label><input id="password" type="password" autocomplete="current-password" required><p class="field-hint">운영자가 설정한 비밀번호를 입력해 주세요.</p><button type="submit" class="primary wide">로그인 <span>→</span></button></form>'}<p id="form-error" class="error" role="alert"></p></section><p class="field-hint">수업은 생성 후 최대 24시간 동안 이어갈 수 있어요.</p></main>`+footer();
  $('#login-form')?.addEventListener('submit',async event=>{
    event.preventDefault();event.submitter.disabled=true;
    try{await api('/api/login',{password:$('#password').value});await hostScreen();}catch(error){formError(error.message);event.submitter.disabled=false;}
  });
  $('#create-class')?.addEventListener('click',async event=>{
    event.currentTarget.disabled=true;
    try{const data=await api('/api/rooms',{});location.assign(`/host/${data.code}`);}catch(error){formError(error.message);$('#create-class').disabled=false;}
  });
  $('#resume-form')?.addEventListener('submit',async event=>{
    event.preventDefault();const value=$('#resume-code').value.trim().toUpperCase();
    if(!codePattern.test(value)){formError('6자리 코드를 확인해 주세요.');return;}
    try{await api(`/api/rooms/${value}`);location.assign(`/host/${value}`);}catch(error){formError(error.message);}
  });
  $('#logout')?.addEventListener('click',async()=>{await api('/api/logout',{});await hostScreen();});
}
// Permanent read-only copy of the whole lecture: no class code, no socket, free navigation.
function viewerScreen() {
  viewer=true;role='student';code='VIEW';following=false;
  room={index:-1,reveal:0,revealEnabled:false,maxVisited:slides.length-1,pointer:null,timer:null,demo:null,demoView:null,anatomy:null,ui:null,checks:{}};
  viewIndex=Math.min(slides.length-1,Math.max(0,(Number(location.hash.slice(1)) || 1)-1));
  document.body.classList.add('is-viewer');
  roomScreen();
  $('.room-header').innerHTML='<span class="quiet">언제든 다시 보는 강의</span>';
  $('#mode-label').textContent='내 속도로 다시 보는 중';
  const parts=[['에이전트 알아보기',0],['오늘의 방법',14],['직접 만들기',19],['내 일에 옮기기',32]];
  const toc=document.createElement('nav');toc.id='viewer-toc';toc.className='viewer-toc';toc.setAttribute('aria-label','장 목록');
  toc.innerHTML='<div class="toc-head"><strong>장 목록</strong><button type="button" class="toc-close" aria-label="목록 닫기">닫기</button></div>'+parts.map(([label,start],k)=>{const end=parts[k+1]?.[1] ?? slides.length;return `<section><h3>${escapeHTML(label)}</h3><ol>${slides.slice(start,end).map((slide,j)=>`<li><button type="button" data-goto="${start+j}"><span>${String(start+j+1).padStart(2,'0')}</span>${escapeHTML(slide.title)}</button></li>`).join('')}</ol></section>`;}).join('');
  const backdrop=document.createElement('div');backdrop.className='toc-backdrop';
  document.body.append(backdrop,toc);
  const toggle=document.createElement('button');toggle.type='button';toggle.id='toc-toggle';toggle.className='toc-toggle';toggle.setAttribute('aria-controls','viewer-toc');toggle.setAttribute('aria-expanded','false');toggle.innerHTML='<span aria-hidden="true">☰</span> 목차';
  $('.participant-dock').prepend(toggle);
  const setOpen=open=>{document.body.classList.toggle('toc-open',open);toggle.setAttribute('aria-expanded',String(open));if(open){toc.querySelector('[aria-current]')?.scrollIntoView({block:'center'});toc.querySelector('[aria-current]')?.focus({preventScroll:true});}};
  toggle.onclick=()=>setOpen(!document.body.classList.contains('toc-open'));
  backdrop.onclick=()=>setOpen(false);toc.querySelector('.toc-close').onclick=()=>{setOpen(false);toggle.focus();};
  addEventListener('keydown',e=>{if(e.key==='Escape' && document.body.classList.contains('toc-open')){setOpen(false);toggle.focus();}});
  toc.addEventListener('click',e=>{const b=e.target.closest('[data-goto]');if(!b)return;viewIndex=Number(b.dataset.goto);renderCurrent();setOpen(false);});
  addEventListener('hashchange',()=>{const next=Number(location.hash.slice(1))-1;if(Number.isInteger(next) && next>=0 && next<slides.length && next!==viewIndex){viewIndex=next;renderCurrent();}});
  renderCurrent();
}
function roomScreen() {
  document.body.classList.add('in-room',role==='host'?'is-host':'is-student');
  const nav=`<nav class="slide-controls" aria-label="슬라이드 이동"><button id="prev" aria-label="이전 슬라이드">← <span>이전</span></button><button id="next" aria-label="다음 슬라이드"><span>다음</span> →</button></nav>`;
  const timer=`<div ${role==='student'?'hidden':''} class="timer-display" id="timer-display" role="timer" aria-label="실습 타이머"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle id="timer-ring" cx="20" cy="20" r="16"/></svg><span><small>실습 타이머</small><b id="timer-text">대기</b></span></div>`;
  const toolbar=role==='host'?`<div class="host-toolbar">${nav}<div class="reveal-controls"><button id="start-reveal" aria-pressed="false" title="켜면 항목을 하나씩 공개해요. 끄면 장 전체를 보여 줘요.">하나씩 보여 주기 · 꺼짐</button><button id="reveal-next" title="다음 자리표시에 내용을 공개해요.">다음 항목</button><button id="reveal-all" title="남은 항목을 한 번에 공개해요.">전부 보이기</button><span id="reveal-count" class="quiet"></span></div><button id="desk-toggle" aria-expanded="false">수업 도구</button><button id="presentation" aria-pressed="false" title="P 키">발표 모드 <kbd>P</kbd></button></div>`:'';
  const dock=role==='student'?`<div class="participant-dock">${nav}<button id="follow" class="follow-state" aria-pressed="true">● 따라가는 중</button><div class="checkin-group"><p id="completion-hint"></p><div class="checkin-actions"><button id="check-done" aria-pressed="false">완료</button><button id="check-help" aria-pressed="false" aria-expanded="false">도움 필요</button></div><div id="help-sent" role="status" hidden><span>강사에게 도움 요청을 보냈어요</span><button id="withdraw-help">요청 취소</button></div></div>${timer}<div id="help-reasons" class="help-reasons" hidden><span>어디에서 막혔나요?</span>${['자료','실행','파일','스킬'].map(s=>`<button data-reason="${s}">${s}</button>`).join('')}<button id="cancel-help" aria-label="도움 사유 닫기">×</button></div></div>`:'';
  app.innerHTML=header(`<div class="room-header"><span class="quiet">수업 코드</span><button id="copy-code" class="code-badge" aria-label="수업 코드 복사">${code}</button><span id="connection" class="connection" role="status">연결 중</span></div>`)+`<main id="main" class="classroom ${role==='host'?'host-layout':'student-layout'}"><section class="stage-area">${toolbar}${role==='host'?'<details id="help-alert" class="help-alert" hidden><summary id="help-alert-label" role="status"></summary><div id="help-requests"></div></details>':''}<div class="stage-meta"><span class="eyebrow" id="mode-label">${role==='host'?'강사 화면':'선생님 화면 따라가는 중'}</span><span id="slide-counter" class="slide-counter"></span></div><div id="connection-banner" class="connection-banner" hidden>연결이 끊겼어요. 자동으로 다시 연결하고 있어요.</div><div class="slide-frame"><div class="slide-scroll"><article id="slide" class="slide" aria-label="현재 슬라이드"></article></div><div class="scroll-cue" hidden>아래에 더 있어요 <span aria-hidden="true">↓</span></div></div>${role==='host'?'<section class="host-notes" aria-label="강사 메모"><div><strong>강사 메모</strong><span id="slide-timing"></span><a href="/samples/S9" target="_blank" rel="noopener noreferrer">검토 기준 S9 ↗</a></div><p id="host-note"></p></section>':''}</section>${role==='host'?`<aside class="host-sidebar" aria-label="수업 현황"><section class="side-section"><div class="side-heading"><h2>함께하는 선생님</h2><span class="pill"><b id="online-count">0</b>명 접속</span></div><div id="roster" class="roster"></div></section><section class="side-section"><p class="eyebrow">현재 장 체크인</p><div class="stat-grid"><div><span>완료</span><strong id="done-count">0</strong></div><div id="help-stat"><span>도움</span><strong id="help-count">0</strong></div></div><div class="progress-track" role="progressbar" aria-label="완료 비율" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="done-progress"></span></div><p id="progress-label" class="field-hint"></p><div id="help-list" class="help-list" aria-live="polite"></div></section><section class="side-section timer-panel">${timer}<p class="field-hint">참가자 화면에도 보여요</p><div class="timer-presets">${[5,8,12].map(n=>`<button data-minutes="${n}">${n}분</button>`).join('')}</div><form id="timer-form"><label for="timer-minutes">직접 입력 (1~60분)</label><div class="input-row"><input id="timer-minutes" type="number" min="1" max="60" step="1" value="5" required><button type="submit">시작</button></div></form><div class="timer-actions"><button id="timer-stop">정지</button><button id="timer-extend">+1분</button></div></section><section class="side-section"><p class="eyebrow">다음 슬라이드</p><div id="preview" class="preview"></div></section><button id="end-class" class="end-button">수업 종료</button></aside>`:''}</main>${dock}<dialog id="end-dialog"><h2>수업을 마칠까요?</h2><p>수업을 마치고 기록을 정리해요.</p><div class="dialog-actions"><button id="cancel-end">계속 진행</button><button id="confirm-end" class="primary">수업 종료하기</button></div></dialog>`;
  placeHostNotes();
  $('#copy-code').onclick=()=>copyText(code,'수업 코드를 복사했어요.');
  $('#prev').onclick=()=>navigate(-1);$('#next').onclick=()=>navigate(1);
  if(role==='host') {
    $('#start-reveal').onclick=()=>send({type:'reveal',enabled:!room.revealEnabled,reveal:room.revealEnabled?slides[room.index].steps:0});
    $('#reveal-next').onclick=()=>send({type:'reveal',enabled:true,reveal:Math.min(room.reveal+1,slides[room.index].steps)});
    $('#reveal-all').onclick=()=>send({type:'reveal',enabled:true,reveal:slides[room.index].steps});
    $('#help-requests').onclick=e=>{const b=e.target.closest('[data-resolve-help]');if(b)send({type:'resolveHelp',id:b.dataset.resolveHelp,index:Number(b.dataset.index),at:Number(b.dataset.at)});};
    $('#presentation').onclick=togglePresentation;
    $('#desk-toggle').onclick=()=>{document.body.classList.toggle('desk-open');$('#desk-toggle').setAttribute('aria-expanded',String(document.body.classList.contains('desk-open')));};
    $('#end-class').onclick=()=>$('#end-dialog').showModal();$('#cancel-end').onclick=()=>$('#end-dialog').close();
    $('#confirm-end').onclick=()=>{send({type:'end'});$('#end-dialog').close();};
    document.querySelectorAll('[data-minutes]').forEach(b=>b.onclick=()=>send({type:'timer',action:'start',seconds:Number(b.dataset.minutes)*60}));
    $('#timer-form').onsubmit=e=>{e.preventDefault();send({type:'timer',action:'start',seconds:Number($('#timer-minutes').value)*60});};
    $('#timer-stop').onclick=()=>send({type:'timer',action:'stop'});$('#timer-extend').onclick=()=>send({type:'timer',action:'extend'});
  } else {
    $('#follow').onclick=()=>{following=true;viewIndex=room.index;lastSharedDemoView='';renderCurrent();};
    $('#check-done').onclick=()=>send({type:'checkin',index:viewIndex,status:room.checks?.[viewIndex]==='done'?null:'done'});
    $('#check-help').onclick=()=>{
      if(room.checks?.[viewIndex]==='help'){send({type:'checkin',index:viewIndex,status:null});$('#help-reasons').hidden=true;$('#check-help').setAttribute('aria-expanded','false');return;}
      $('#help-reasons').hidden=!$('#help-reasons').hidden;$('#check-help').setAttribute('aria-expanded',String(!$('#help-reasons').hidden));
      if(!$('#help-reasons').hidden)$('#help-reasons [data-reason]').focus();
    };
    $('#withdraw-help').onclick=()=>send({type:'checkin',index:viewIndex,status:null});
    $('#cancel-help').onclick=()=>{$('#help-reasons').hidden=true;$('#check-help').setAttribute('aria-expanded','false');$('#check-help').focus();};
    document.querySelectorAll('[data-reason]').forEach(b=>b.onclick=()=>{send({type:'checkin',index:viewIndex,status:'help',reason:b.dataset.reason});$('#help-reasons').hidden=true;$('#check-help').setAttribute('aria-expanded','false');$('#check-help').focus();});
  }
  const dockElement=$('.participant-dock');if(dockElement)new ResizeObserver(()=>document.documentElement.style.setProperty('--dock-height',`${dockElement.getBoundingClientRect().height}px`)).observe(dockElement);
  const scroller=$('.slide-scroll');
  scroller.addEventListener('scroll',updateScrollCue,{passive:true});
  new ResizeObserver(updateScrollCue).observe(scroller);
  new ResizeObserver(updateScrollCue).observe($('#slide'));
  $('#slide').addEventListener('toggle',updateScrollCue,true);
  $('#slide').addEventListener('click',async event=>{
    const wowOpen=event.target.closest('.wow-open-demo');
    const wowBack=event.target.closest('.wow-back');
    if(wowOpen||wowBack){
      const view=wowOpen?'demo':'wow';
      if(role==='host'){
        const demo=slides[room.index].scenes.find(scene=>scene.kind==='demo');
        if(demo)send({type:'demoView',index:room.index,id:demo.data.fields.id?.[0],view});
        return;
      }
      // Student previews stay local until the teacher changes the shared view.
      $('#slide').dataset.demoView=view;$('.slide-scroll').scrollTop=0;
      if(wowOpen){const scene=$('#slide [data-scene=demo]');if(!following)sceneController?.play(scene);else sceneController?.sync(room);}
      requestAnimationFrame(updateScrollCue);return;
    }
    const briefCopy=event.target.closest('.brief-copy');
    if(briefCopy){const card=briefCopy.closest('.practice-card'),prompts=[...card.querySelectorAll('.practice-original-prompts .prompt-card code')];const prompt=prompts[Number(briefCopy.dataset.promptIndex)];if(prompt)await copyText(prompt.textContent,'지시문을 복사했어요.');return;}
    const demo=event.target.closest('.open-demo');if(demo){openDemo(demo.dataset.demoId,demo);return;}
    const quick=event.target.closest('.quick-copy');if(quick){await copyText(quick.closest('.practice-card').querySelector('.practice-copy code').textContent,'지시문을 복사했어요.');return;}
    const jump=event.target.closest('.jump-copy');
    if(jump){jump.closest('.practice-card').querySelector('.practice-sections button')?.click();const target=jump.closest('.practice-card').querySelector('.practice-copy');target.scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth',block:'start'});target.querySelector('button').focus({preventScroll:true});return;}
    const sample=event.target.closest('.copy-sample');if(sample){await copyText(sample.dataset.url,'자료 주소를 복사했어요.');return;}
    const copy=event.target.closest('.copy-prompt');
    if(copy){const ok=await copyText(copy.closest('.prompt-card').querySelector('code').textContent);if(ok){copy.textContent='✓ 복사됨';copy.classList.add('copied');setTimeout(()=>{copy.textContent='복사';copy.classList.remove('copied');},2200);}return;}
    const flip=event.target.closest('.flip-card');
    if(flip){const pressed=flip.getAttribute('aria-pressed')!=='true';flip.setAttribute('aria-pressed',String(pressed));flip.querySelector('.flip-front').hidden=pressed;flip.querySelector('.flip-back').hidden=!pressed;return;}
    if(role==='host' && !event.target.closest('a,button,input,textarea,select,label,summary') && (!event.target.closest('[data-scene]') || event.target.closest('.rule-card'))){const el=event.target.closest('[data-element]');if(el)send({type:'pointer',element:el.dataset.element});}
  });
  if(role==='host'){const queue=()=>{clearTimeout(uiTimer);uiTimer=setTimeout(sendUi,150);};document.addEventListener('click',event=>{const replay=event.target.closest('#slide .replay-scene');if(replay){replayCount++;replayTarget=[...$('#slide').querySelectorAll('.replay-scene')].indexOf(replay);}queue();});$('#slide').addEventListener('toggle',queue,true);$('#slide').addEventListener('input',queue);}
  $('#slide').addEventListener('change',event=>{if(event.target.matches('[data-check],[data-watch]')){const card=event.target.closest('.practice-card');const values=[...card.querySelectorAll('[data-check],[data-watch]')].map(c=>c.checked);stored.set(`practice:${code}:${viewIndex}:${card.dataset.practiceIndex}`,values);updatePracticeReady();}});
  clearInterval(clockInterval);clockInterval=setInterval(updateClock,250);updateConnection(false);
}
function closeDemo(){const dialog=document.querySelector('.demo-modal');if(!dialog)return;modalController?.dispose();modalController=null;dialog.close();dialog.remove();modalOpener?.focus();modalOpener=null;}
function openDemo(id,opener){
  const slide=slides.find(s=>s.scenes.some(b=>b.kind==='demo'&&b.data.fields.id?.[0]===id));if(!slide)return;
  closeDemo();modalOpener=opener;
  const dialog=document.createElement('dialog');dialog.className='demo-modal';dialog.setAttribute('aria-label','시연 다시 보기');
  const temp=document.createElement('div');temp.innerHTML=slide.html;
  dialog.innerHTML='<div class="demo-modal-header"><h2>시연 다시 보기</h2><button class="close-demo" aria-label="시연 닫기">닫기</button></div>';
  dialog.append(temp.querySelector('[data-scene=demo]'));const cue=document.createElement('div');cue.className='demo-scroll-cue';cue.textContent='아래에 더 있어요 ↓';dialog.append(cue);document.body.append(dialog);dialog.showModal();
  const update=()=>cue.hidden=dialog.scrollHeight-dialog.clientHeight-dialog.scrollTop<12;dialog.addEventListener('scroll',update,{passive:true});dialog.addEventListener('toggle',()=>requestAnimationFrame(update),true);const observer=new ResizeObserver(update);observer.observe(dialog);observer.observe(dialog.querySelector('.scene-demo'));dialog.addEventListener('close',()=>observer.disconnect(),{once:true});requestAnimationFrame(update);
  modalController=mountScenes(dialog,reduceMotion.matches,{role,local:true});
  dialog.querySelector('.close-demo').onclick=closeDemo;dialog.addEventListener('cancel',e=>{e.preventDefault();closeDemo();});
}
function updateScrollCue(){
  const el=$('.slide-scroll'),cue=$('.scroll-cue');if(!el || !cue)return;
  cue.hidden=el.scrollHeight-el.clientHeight-el.scrollTop<12;
}
function placeHostNotes(){const notes=document.querySelector('.host-notes'),stage=document.querySelector('.stage-area'),sidebar=document.querySelector('.host-sidebar');if(!notes||!sidebar)return;if(innerWidth>=1100&&!document.body.classList.contains('presenting'))sidebar.prepend(notes);else stage.append(notes);}
window.addEventListener('resize',placeHostNotes);
function togglePresentation(){document.body.classList.toggle('presenting');$('#presentation').setAttribute('aria-pressed',String(document.body.classList.contains('presenting')));$('#presentation').innerHTML=document.body.classList.contains('presenting')?'현황 보기 <kbd>P</kbd>':'발표 모드 <kbd>P</kbd>';placeHostNotes();}
function setupPractice() {
  const cards=[...$('#slide').querySelectorAll('.practice-card')];
  cards.forEach((card,i)=>{card.dataset.practiceIndex=i;const values=stored.get(`practice:${code}:${viewIndex}:${i}`) || [];card.querySelectorAll('[data-check],[data-watch]').forEach((c,j)=>c.checked=!!values[j]);});
  cards.forEach(card=>{
    const prep=document.createElement('section');prep.className='practice-prep';
    prep.append(card.querySelector('.practice-steps'),card.querySelector('.practice-materials'));
    for(const extra of card.querySelectorAll('.practice-details,.practice-original-prompts'))prep.append(extra);
    card.querySelector('.practice-top').after(prep);
    const nav=document.createElement('nav');nav.className='practice-sections';nav.setAttribute('aria-label','실습 단계');
    const panels=[['지시문','.practice-copy'],['순서·자료','.practice-prep'],['확인','.practice-bottom'],['도움','.practice-help']];
    const choose=index=>{card.dataset.view=String(index);nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.panel)===index)));requestAnimationFrame(updateScrollCue);};
    panels.forEach(([label,selector],index)=>{const panel=card.querySelector(selector);if(!panel)return;panel.dataset.practicePanel=index;const b=document.createElement('button');b.type='button';b.dataset.panel=String(index);b.textContent=label;b.onclick=()=>choose(index);nav.append(b);});
    card.querySelector('.practice-top').append(nav);choose(card.querySelector('.practice-copy')?0:1);
    const help=card.querySelector('.practice-help'),helpCards=[...help.querySelectorAll('.help-card')];
    if(helpCards.length){
      const choices=document.createElement('nav');choices.className='practice-help-choices';choices.setAttribute('aria-label','막힌 상황 선택');
      const chooseHelp=index=>{help.dataset.choice=index;choices.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));requestAnimationFrame(updateScrollCue);};
      helpCards.forEach((item,index)=>{item.dataset.helpPanel=index;const b=document.createElement('button');b.type='button';b.textContent=item.querySelector('h4').textContent;b.onclick=()=>chooseHelp(index);choices.append(b);});
      help.querySelector('summary').after(choices);chooseHelp(0);
    }

  });
  const trackCards=cards.filter(card=>card.dataset.track);
  if(trackCards.length){
    const selector=document.createElement('section');selector.className='practice-track-picker';
    selector.innerHTML='<div><strong>내 수업 준비 트랙</strong><p>선택과 메모는 이 탭에만 저장돼요. 강사에게 보내지 않아요.</p></div><nav class="practice-track-options" aria-label="수업 준비 트랙 선택"></nav>';
    const nav=selector.querySelector('nav'),tracks=[...new Set(trackCards.map(card=>card.dataset.track))];
    trackCards.forEach((card,i)=>{
      const id=card.dataset.practiceId || card.dataset.track;
      const memo=document.createElement('label');memo.className='practice-track-memo';
      const label=document.createElement('span');label.textContent='내 검토 메모 · 이 탭에만 저장';
      const input=document.createElement('textarea');input.rows=2;input.maxLength=600;input.dataset.trackMemo=id;
      input.setAttribute('aria-label',`${card.dataset.track==='elementary'?'초등':'중등'} 검토 메모`);
      input.placeholder='고친 기준이나 다음 입력에서 확인할 것을 적어요. 실제 학생 정보는 쓰지 않아요.';
      const key=`practice-memo:${code}:${id}`;
      const saved=stored.get(key);input.value=typeof saved==='string'?saved:'';
      input.addEventListener('input',()=>stored.set(key,input.value));
      memo.append(label,input);card.querySelector('.practice-bottom').append(memo);
    });
    const choose=track=>{
      trackCards.forEach(card=>{card.hidden=card.dataset.track!==track;card.closest('.slide-block').classList.toggle('track-inactive',card.hidden);});
      nav.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.trackChoice===track)));
      stored.set(`practice-track:${code}`,track);updatePracticeReady();requestAnimationFrame(updateScrollCue);
    };
    tracks.forEach(track=>{const button=document.createElement('button');button.type='button';button.dataset.trackChoice=track;button.textContent=track==='elementary'?'초등 담임':'중등 교과';button.onclick=()=>choose(track);nav.append(button);});
    trackCards[0].closest('.slide-block').before(selector);
    const saved=stored.get(`practice-track:${code}`);choose(tracks.includes(saved)?saved:tracks[0]);
  } else if(cards.length>1){
    const nav=document.createElement('nav');nav.className='practice-tabs';nav.setAttribute('aria-label','실습 업무 선택');
    let selected=stored.get(`practice-choice:${code}:${viewIndex}`) || 0;selected=Math.min(selected,cards.length-1);
    const choose=i=>{cards.forEach((c,j)=>c.hidden=i!==j);nav.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));stored.set(`practice-choice:${code}:${viewIndex}`,i);updatePracticeReady();requestAnimationFrame(updateScrollCue);};
    cards.forEach((card,i)=>{const b=document.createElement('button');b.type='button';b.textContent=card.dataset.practiceTitle;b.onclick=()=>choose(i);nav.append(b);});
    cards[0].closest('.slide-block').before(nav);choose(selected);
  }
  updatePracticeReady();
}
function updatePracticeReady(){
  const checks=[...document.querySelectorAll('#slide .practice-card:not([hidden]) [data-check]')];
  const ready=checks.length>0 && checks.every(c=>c.checked);$('#check-done')?.classList.toggle('ready',ready);
  const card=document.querySelector('#slide .practice-card:not([hidden])');
  const hint=$('#completion-hint');if(hint)hint.textContent=card?`완료 기준: ${card.dataset.completion}. 모두 확인했으면 눌러 주세요.`:'이 장을 다 봤으면 완료를 눌러 주세요.';
  $('#check-done')?.setAttribute('title',ready?'완료 기준을 모두 확인했어요. 완료를 눌러 알려 주세요.':'결과를 확인한 뒤 완료를 눌러 주세요.');
}
function updateClock(){
  if(!room || finished || !$('#timer-text'))return;
  const now=Date.now()+serverOffset, timer=room.timer;
  const seconds=timer?Math.max(0,Math.ceil((timer.endAt-now)/1000)):0;
  const timeText=timer?(seconds?`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`:'시간이 다 됐어요'):'대기';
  $('#timer-text').textContent=timeText;
  if(role==='student')$('#timer-display').hidden=!timer;
  const breakClock=$('.break-clock');
  if(breakClock){
    breakClock.querySelector('b').textContent=timer?timeText:'05:00';
    breakClock.querySelector('.break-status').textContent=timer?(seconds?'화면에서 눈을 떼고 쉬어 가요.':'쉬는 시간이 끝났어요.'):'정지 상태 · 강사가 시작하면 함께 흘러가요';
    breakClock.querySelector('.break-progress').style.strokeDashoffset=String(100*(1-(timer?Math.min(1,seconds*1000/timer.duration):1)));
  }
  $('#timer-display').classList.toggle('urgent',!!timer && seconds<=60);
  $('#timer-display').classList.toggle('finished',!!timer && seconds===0);
  if(role==='host')document.querySelectorAll('[data-request-at]').forEach(el=>el.textContent=helpAge(Number(el.dataset.requestAt)));
  $('#timer-display').setAttribute('aria-label',timer?(seconds?`실습 타이머 ${seconds}초 남음`:'실습 시간이 끝났어요'):'실습 타이머 대기');
  $('#timer-ring').style.strokeDashoffset=String(100.53*(1-(timer?Math.min(1,seconds*1000/timer.duration):0)));
  if(role==='host'){
    $('#timer-stop').disabled=!connected || !timer;$('#timer-extend').disabled=!connected || !timer;
    const note=slides[room.index]?.note || '',plan=note.split('\n')[0];
    const elapsed=Math.max(0,Math.floor((now-(room.slideStartedAt || now))/1000));
    $('#slide-timing').textContent=`계획 ${plan} · 경과 ${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}`;
    const planned=Number(plan.match(/,\s*(\d+)분/)?.[1] || 0);
    $('#slide-timing').classList.toggle('over-time',!!planned && elapsed>planned*60);
  }
}
function send(data) {if(connected && socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(data));else toast('연결이 복구되면 다시 눌러 주세요.');}
function navigate(direction) {
  if(!room)return;
  if(role==='host'){const index=room.index+direction;if(index>=0 && index<slides.length)send({type:'move',index});}
  else{const next=viewIndex+direction;if(next>=0 && next<=room.maxVisited){following=false;viewIndex=next;renderCurrent();}}
}
function applySharedDemoView() {
  const index=role==='host'?room?.index:viewIndex;
  if(!room || index!==room.index || (role!=='host'&&!following) || !$('#slide [data-scene=assembly],#slide [data-scene=reuse]'))return;
  const id=slides[index].scenes.find(scene=>scene.kind==='demo')?.data.fields.id?.[0];
  if(!id)return;
  const shared=room.demoView?.index===index&&room.demoView.id===id?room.demoView:null;
  const view=shared?.view==='demo'?'demo':'wow',revision=`${index}:${id}:${shared?.revision || 0}:${view}`;
  if(lastSharedDemoView===revision)return;
  lastSharedDemoView=revision;
  if($('#slide').dataset.demoView!==view){$('#slide').dataset.demoView=view;$('.slide-scroll').scrollTop=0;}
}
function kineticHeading() {
  const heading=$('#slide h1');if(!heading)return;
  const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){const fragment=document.createDocumentFragment();for(const word of node.textContent.split(/(\s+)/)){if(!word.trim()){fragment.append(document.createTextNode(word));continue;}const span=document.createElement('span');span.className='word-mask';const inner=document.createElement('span');inner.className='title-word';inner.textContent=word;span.append(inner);fragment.append(span);}node.replaceWith(fragment);}
}
function setupEfficiency(){
  const form=$('#slide .efficiency-record');if(!form)return;
  const key=`efficiency:${code}`,inputs=[...form.querySelectorAll('[data-efficiency]')],saved=stored.get(key)||[];
  inputs.forEach((input,i)=>input.value=typeof saved[i]==='string'?saved[i]:'');
  const update=()=>{const values=inputs.map(el=>el.value.trim()),output=form.querySelector('output');
    if(values.some((v,i)=>v===''||!inputs[i].validity.valid||!Number.isFinite(Number(v)))){output.textContent='실측값 여섯 칸을 적으면 합계와 차이가 나와요.';return;}
    const first=values.slice(0,3).reduce((a,b)=>a+Number(b),0),again=values.slice(3).reduce((a,b)=>a+Number(b),0),delta=first-again;
    const fmt=n=>Number(n.toFixed(1));output.textContent=`처음 ${fmt(first)}분 · 다시 ${fmt(again)}분 · ${Math.abs(delta)<.05?'같은 시간이 들었어요':delta>0?`${fmt(delta)}분 덜 걸렸어요`:`${fmt(-delta)}분 더 걸렸어요`}`;
  };
  form.addEventListener('submit',event=>event.preventDefault());
  form.addEventListener('input',()=>{stored.set(key,inputs.map(x=>x.value));update();});update();
}
function setupCompletion(){
  const panel=$('#slide .completion-board');if(!panel)return;
  const key=`agent-complete:${code}`,checks=[...panel.querySelectorAll('[data-achievement]')];
  const saved=stored.get(key)||[];checks.forEach((el,i)=>el.checked=!!saved[i]);
  const update=()=>{const done=checks.every(el=>el.checked);panel.dataset.complete=String(done);panel.querySelector('[data-achievement-status]').textContent=done?'내 에이전트 완성':'직접 확인한 단계만 체크해요';};
  checks.forEach(el=>el.addEventListener('change',()=>{stored.set(key,checks.map(x=>x.checked));update();}));update();
}
function renderCurrent() {
  if(!room || finished)return;
  const index=role==='host'?room.index:viewIndex;
  if(renderedIndex!==index) {
    const direction=index<renderedIndex?-1:1;
    closeDemo();sceneController?.dispose();
    $('#slide').innerHTML=slides[index].html;appliedUi='';
    $('#slide').dataset.slide=String(index+1);$('#slide').dataset.demoView='wow';lastSharedDemoView='';
    if($('#slide [data-scene=assembly],#slide [data-scene=reuse]')){
      const demo=$('#slide [data-scene=demo]');if(demo){const back=document.createElement('button');back.type='button';back.className='wow-back';back.textContent='← 큰 그림으로 돌아가기';demo.prepend(back);}
    }
    $('#slide').dataset.slideKind=$('#slide .practice-card')?'practice':$('#slide [data-meme-id]')?'meme':$('#slide [data-scene=hero],#slide [data-scene=chapter],#slide [data-scene=assembly],#slide [data-scene=reuse],#slide [data-scene=journey],#slide [data-scene=finale],#slide [data-scene=secretary],#slide [data-scene=anatomy]')?'wow':'concept';
    document.body.dataset.slideKind=$('#slide').dataset.slideKind;
    $('#slide').classList.toggle('hero-slide',!!$('#slide [data-scene=hero]'));kineticHeading();
    $('.slide-scroll').scrollTop=0;
    if(role==='student'){$('#help-reasons').hidden=true;$('#check-help').setAttribute('aria-expanded','false');}
    applySharedDemoView();
    setupPractice();setupCompletion();setupEfficiency();sceneController=mountScenes($('#slide'),reduceMotion.matches,{role,storageKey:code+':'+viewIndex,onControl:send,now:()=>Date.now()+serverOffset});
    if(!reduceMotion.matches) {
      $('#slide').animate([{transform:`translateX(${direction*55}px)`,opacity:0},{transform:'translateX(0)',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
      $('#slide').querySelectorAll('.slide-block,tbody tr').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,delay:Math.min(i*65,320),fill:'backwards'}));
      $('#slide').querySelectorAll('.title-word').forEach((word,i)=>word.animate([{transform:'translateY(16px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:320,delay:Math.min(i*35,210),fill:'backwards'}));
    }
    renderedIndex=index;
    $('#slide-counter').textContent=`${String(index+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
    if(!reduceMotion.matches)$('#slide-counter').animate([{transform:`translateY(${direction*28}px)`,opacity:0},{transform:'translateY(0)',opacity:1}],{duration:420});
  }
  const reveal=index===room.index?room.reveal:slides[index].steps;
  $('#slide').querySelectorAll('[data-step]').forEach(el=>{
    const pending=Number(el.dataset.step)>reveal,wasPending=el.classList.contains('reveal-pending');
    el.hidden=false;el.classList.toggle('reveal-pending',pending);el.inert=pending;
    if(pending)el.setAttribute('aria-hidden','true');else el.removeAttribute('aria-hidden');
    if(wasPending&&!pending){
      el.querySelectorAll('[data-scene]').forEach(scene=>sceneController?.play(scene));
      if(!reduceMotion.matches)el.animate([{backgroundColor:'color-mix(in srgb, var(--success) 30%, transparent)',outline:'3px solid var(--success)'},{backgroundColor:'transparent',outline:'3px solid transparent'}],{duration:1200});
    }
  });
  $('#slide-counter').textContent=`${String(index+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
  if(viewer){if(location.hash!=='#'+(index+1))history.replaceState(null,'','#'+(index+1));document.querySelectorAll('#viewer-toc [data-goto]').forEach(b=>{if(Number(b.dataset.goto)===index){b.setAttribute('aria-current','page');if(!document.body.classList.contains('toc-open'))b.scrollIntoView({block:'nearest'});}else b.removeAttribute('aria-current');});}
  $('#prev').disabled=index===0 || (role==='host'&&!connected);
  $('#next').disabled=index>=(role==='host'?slides.length-1:room.maxVisited) || (role==='host'&&!connected);
  if(role==='student') {
    $('#follow').textContent=following?'● 따라가는 중':'↗ 따라가기';$('#follow').setAttribute('aria-pressed',String(following));$('#mode-label').textContent=following?'선생님 화면 따라가는 중':'내 속도로 다시 보는 중';
    $('#help-sent').hidden=room.checks?.[index]!=='help';$('#withdraw-help').disabled=!connected;
    for(const status of ['done','help']) {const button=$(`#check-${status}`);button.setAttribute('aria-pressed',String(room.checks?.[index]===status));button.disabled=!connected;}
  }else{
    const canReveal=slides[index].steps>1;
    $('#reveal-count').textContent=`${room.reveal}/${slides[index].steps} 공개됨`;
    $('#start-reveal').textContent=`하나씩 보여 주기 · ${room.revealEnabled?'켜짐':'꺼짐'}`;
    $('#start-reveal').setAttribute('aria-pressed',String(!!room.revealEnabled));
    $('#reveal-next').disabled=!connected || !canReveal || !room.revealEnabled || room.reveal>=slides[index].steps;
    $('#start-reveal').disabled=!connected || !canReveal;
    $('#reveal-all').disabled=!connected || !canReveal || !room.revealEnabled || room.reveal===slides[index].steps;
    for(const [id,tip] of [['start-reveal','켜면 항목을 하나씩 공개해요. 끄면 장 전체를 보여 줘요.'],['reveal-next','다음 자리표시에 내용을 공개해요.'],['reveal-all','남은 항목을 한 번에 공개해요.']]){
      const button=$('#'+id);button.title=canReveal?tip:'이 장은 나누어 보여 줄 항목이 없어요.';
      button.parentElement.dataset.revealAvailable=String(canReveal);
    }
    $('#end-class').disabled=!connected;
    $('#host-note').innerHTML=flowText(slides[index].note.split('\n').slice(1).join(' '));
    const next=slides[index+1];
    $('#preview').innerHTML=next?`<span class="preview-number">${String(index+2).padStart(2,'0')}</span><h3>${escapeHTML(next.title)}</h3>`:'<p>마지막 슬라이드예요.<br>함께한 배움을 나눠 주세요.</p>';
    $('#preview').querySelectorAll('button,a').forEach(el=>{el.setAttribute('tabindex','-1');});
    $('#preview').inert=true;
  }
  // Reveal the shared surface before the existing player measures and synchronizes it.
  applySharedDemoView();
  if(index===room.index)sceneController?.sync(room);
  if(role==='student' && following && index===room.index && room.ui?.index===index && appliedUi!==index+':'+room.ui.at){appliedUi=index+':'+room.ui.at;applyUi(room.ui.state);}
  updateClock();updatePracticeReady();requestAnimationFrame(updateScrollCue);
  if(room.pointer && room.pointer.at!==lastPointer && index===room.index && Date.now()-room.pointer.at<2200) {
    lastPointer=room.pointer.at;const element=$(`#slide [data-element="${room.pointer.element}"]`);
    if(element){element.classList.add('highlight');setTimeout(()=>element.classList.remove('highlight'),1800);}
  }
}
function numberUpdate(selector,value) {
  const el=$(selector);if(el.dataset.target===String(value))return;
  const from=Number(el.textContent)||0;el.dataset.target=value;
  if(el._frame)cancelAnimationFrame(el._frame);
  if(reduceMotion.matches){el.textContent=value;return;}
  const start=performance.now();const tick=now=>{const t=Math.min(1,(now-start)/450);el.textContent=String(Math.round(from+(value-from)*(1-Math.pow(1-t,3))));if(t<1)el._frame=requestAnimationFrame(tick);};el._frame=requestAnimationFrame(tick);
}
function helpAge(at){return !at?'요청 시각 없음':Date.now()+serverOffset-at<60000?'방금 전':`${Math.floor((Date.now()+serverOffset-at)/60000)}분 전`;}
function renderStats() {
  if(role!=='host')return;
  numberUpdate('#online-count',room.connected);numberUpdate('#done-count',room.counts.done);numberUpdate('#help-count',room.counts.help);
  const ratio=room.counts.total?room.counts.done/room.counts.total:0;
  $('#done-progress').style.transform=`scaleX(${ratio})`;
  $('.progress-track').setAttribute('aria-valuenow',String(Math.round(ratio*100)));
  $('#progress-label').textContent=`완료 ${room.counts.done}/${room.counts.total}명 · 접속 종료한 응답도 포함`;
  const requests=room.helpRequests || [],alert=$('#help-alert');alert.hidden=!requests.length;if(!requests.length)alert.open=false;
  $('#help-alert-label').textContent=`도움 요청 ${requests.length}건 · 펼쳐서 확인해요`;
  $('#help-stat').classList.toggle('has-requests',requests.length>0);
  $('#help-stat').title=requests.length?`전체 미해결 도움 요청 ${requests.length}건`:'미해결 도움 요청이 없어요.';
  const signatureHelp=JSON.stringify(requests);
  if(alert.dataset.requests!==signatureHelp){
    const previous=JSON.parse(alert.dataset.requests || '[]');
    if(requests.some(r=>!previous.some(p=>p.id===r.id&&p.index===r.index&&p.at===r.at))&&!reduceMotion.matches)alert.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],{duration:400});
    alert.dataset.requests=signatureHelp;
    $('#help-requests').innerHTML=requests.map(r=>`<div class="help-request"><span>${escapeHTML(r.name)} · ${r.index+1}장 · ${escapeHTML(r.reason)}<small data-request-at="${r.at}">${helpAge(r.at)}</small></span><button data-resolve-help="${escapeHTML(r.id)}" data-index="${r.index}" data-at="${r.at}">확인함</button></div>`).join('');
  }
  $('#help-list').replaceChildren();
  if(room.helpNames.length) {const title=document.createElement('strong');title.textContent='도움이 필요한 선생님';$('#help-list').append(title);for(const person of room.roster.filter(p=>p.status==='help')){const p=document.createElement('p');p.textContent=`${person.name} · ${person.reason || '사유 없음'}`;$('#help-list').append(p);}}
  else $('#help-list').textContent='도움 요청이 오면 여기에 보여요.';
  // Preserve existing chips so check-ins don't replay every entrance animation.
  const names=room.roster.filter(p=>p.online).map(p=>p.name);
  const signature=JSON.stringify(names);
  if($('#roster').dataset.signature!==signature){$('#roster').dataset.signature=signature;$('#roster').replaceChildren();if(!names.length)$('#roster').textContent='수업 코드를 나누고 함께 시작해요.';for(const name of names){const chip=document.createElement('span');chip.className='avatar-chip';const avatar=document.createElement('b');avatar.textContent=[...name][0];const label=document.createElement('span');label.textContent=name;chip.append(avatar,label);$('#roster').append(chip);}}
}
function updateConnection(value) {
  connected=value;
  if(viewer){renderCurrent();return;}
  const el=$('#connection');if(!el)return;
  el.textContent=value?'연결됨':'다시 연결 중';el.classList.toggle('online',value);
  $('#connection-banner').hidden=value;
  renderCurrent();
  if(!room) document.querySelectorAll('.slide-controls button,.reveal-controls button,.checkin-actions button,#end-class').forEach(el=>el.disabled=true);
}
function endScreen(message='오늘 수업이 끝났어요.') {
  finished=true;closeDemo();clearTimeout(reconnectTimer);clearInterval(heartbeat);clearInterval(clockInterval);sceneController?.dispose();socket?.close();document.body.classList.remove('in-room','is-host','is-student','presenting','desk-open');
  app.innerHTML=header()+`<main id="main" class="end-screen"><span class="end-mark" aria-hidden="true">✓</span><h1>${escapeHTML(message)}</h1><p>다음 주에 맡길 일과 업무 안내서 한 줄을 확인해요.</p><a href="${role==='host'?'/host':'/'}" class="button primary">${role==='host'?'강사 화면으로':'입장 화면으로'}</a></main>`;
}
function connect() {
  if(finished)return;
  clearTimeout(reconnectTimer);
  const url=new URL(`/api/rooms/${code}/ws`,location.origin);url.protocol=location.protocol==='https:'?'wss:':'ws:';url.searchParams.set('role',role);
  if(identity){url.searchParams.set('id',identity.id);url.searchParams.set('name',identity.name);}
  socket=new WebSocket(url);
  const current=socket;let initialSnapshot=true;
  current.onopen=()=>{if(current!==socket)return;attempt=0;lastPong=Date.now();updateConnection(true);clearInterval(heartbeat);heartbeat=setInterval(()=>{if(Date.now()-lastPong>45000){current.close();return;}if(current.readyState===WebSocket.OPEN)current.send('ping');},20000);};
  current.onmessage=event=> {
    if(current!==socket)return;
    if(event.data==='pong'){lastPong=Date.now();return;}
    let data;try{data=JSON.parse(event.data);}catch{return;}
    if(data.type==='ended'){endScreen();return;}
    if(data.type==='error'){toast(data.message);return;}
    if(data.type==='state') {
      if(initialSnapshot){lastSharedDemoView='';initialSnapshot=false;}
      const moved=room && data.index!==room.index;if(moved){lastUiSent='';replayCount=0;}room=data;serverOffset=data.serverNow-Date.now();
      if(role==='host' || following)viewIndex=room.index;
      renderCurrent();renderStats();
      if(moved && role==='student')toast(following?'선생님이 넘겼어요':'선생님이 넘겼어요. 준비되면 돌아오세요.');
    }
  };
  current.onclose=async event=> {
    if(current!==socket || finished)return;
    clearInterval(heartbeat);updateConnection(false);
    if(event.code===4001){endScreen('다른 창에서 연결했어요.');return;}
    try {
      await api(`/api/rooms/${code}${identity?`?participant=${encodeURIComponent(identity.id)}`:''}`);
      if(role==='host' && !(await api('/api/session')).authenticated){endScreen('강사 로그인이 만료됐어요.');return;}
    }catch(error){if([404,410].includes(error.status)){endScreen();return;}if(error.status===429){endScreen('수업 정원 300명이 찼어요.');return;}}
    if(!finished && current===socket)reconnectTimer=setTimeout(connect,Math.min(1000*2**attempt++,10000)+Math.random()*300);
  };
  current.onerror=()=>{if(current===socket)updateConnection(false);};
}
// Snapshot of in-slide UI the host changed: open panels, chosen tab, flipped cards, level, meme side.
function uiSnapshot() {
  const slide=$('#slide');if(!slide)return '';
  const bits=list=>list.map(x=>x?1:0).join('');
  const parts=['d'+bits([...slide.querySelectorAll('details:not(.demo-transcript)')].map(x=>x.open)),'f'+bits([...slide.querySelectorAll('.flip-card')].map(x=>x.getAttribute('aria-pressed')==='true'))];
  const tabs=[...slide.querySelectorAll('[data-work]')],tab=tabs.findIndex(x=>x.getAttribute('aria-selected')==='true');if(tab>=0)parts.push('w'+tab);
  const level=slide.querySelector('[data-scene=autonomy] input');if(level)parts.push('l'+Number(level.value));
  const meme=slide.querySelector('[data-meme-id]');if(meme)parts.push('m'+(meme.dataset.memeState==='concept'?1:0));
  const cards=[...slide.querySelectorAll('.practice-card')];if(cards.length)parts.push('p'+cards.map(x=>Number(x.dataset.view)||0).join(''),'h'+cards.map(x=>{const c=x.querySelector('.practice-help')?.dataset.choice;return c===undefined?9:Number(c);}).join(''));
  const modal=document.querySelector('.demo-modal[open]'),openers=[...slide.querySelectorAll('.open-demo')];if(openers.length)parts.push('o'+(modal?Math.max(0,openers.indexOf(modalOpener)):'x'));
  if(replayCount)parts.push('r'+replayCount+'x'+replayTarget);
  return parts.join('.');
}
function sendUi() {
  if(role!=='host' || !room || viewIndex!==room.index)return;
  const state=uiSnapshot(),key=room.index+':'+state;if(key===lastUiSent)return;lastUiSent=key;
  send({type:'ui',index:room.index,state});
}
function applyUi(state) {
  const slide=$('#slide');if(!slide || !state)return;
  for(const part of state.split('.')){
    const kind=part[0],value=part.slice(1);
    if(kind==='d')slide.querySelectorAll('details:not(.demo-transcript)').forEach((x,i)=>{const open=value[i]==='1';if(i<value.length && x.open!==open)x.open=open;});
    if(kind==='f')slide.querySelectorAll('.flip-card').forEach((x,i)=>{if(i<value.length && (x.getAttribute('aria-pressed')==='true')!==(value[i]==='1'))x.click();});
    if(kind==='w'){const tab=slide.querySelectorAll('[data-work]')[Number(value)];if(tab && tab.getAttribute('aria-selected')!=='true')tab.click();}
    if(kind==='l'){const input=slide.querySelector('[data-scene=autonomy] input');if(input && input.value!==value){input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));}}
    if(kind==='p')slide.querySelectorAll('.practice-card').forEach((card,i)=>{if(i<value.length && card.dataset.view!==value[i])card.querySelector(`.practice-sections button[data-panel="${value[i]}"]`)?.click();});
    if(kind==='h')slide.querySelectorAll('.practice-card').forEach((card,i)=>{const help=card.querySelector('.practice-help');if(i<value.length && value[i]!=='9' && help && help.dataset.choice!==value[i])card.querySelectorAll('.practice-help-choices button')[Number(value[i])]?.click();});
    if(kind==='o'){const open=document.querySelector('.demo-modal[open]');if(value==='x'){if(open)closeDemo();}else if(!open){const opener=slide.querySelectorAll('.open-demo')[Number(value)];if(opener)openDemo(opener.dataset.demoId,opener);}}
    if(kind==='r'){const key=room.index+':'+value;if(appliedReplay!==key){appliedReplay=key;slide.querySelectorAll('.replay-scene')[Number(value.split('x')[1])]?.click();}}
    if(kind==='m'){const meme=slide.querySelector('[data-meme-id]');if(meme && (meme.dataset.memeState==='concept')!==(value==='1'))slide.querySelector(value==='1'?'[data-meme-action=reveal]':'[data-meme-action=replay]')?.click();}
  }
}
async function copyText(text,message) {
  try{await navigator.clipboard.writeText(text);if(message)toast(message);return true;}
  catch{toast('복사하지 못했어요. 텍스트를 선택해 직접 복사해 주세요.');return false;}
}
window.addEventListener('offline',()=>{socket?.close();updateConnection(false);});
window.addEventListener('online',()=>{if(role && !finished && socket?.readyState!==WebSocket.OPEN)connect();});
window.addEventListener('pagehide',()=>{finished=true;closeDemo();clearTimeout(reconnectTimer);clearInterval(heartbeat);clearInterval(clockInterval);sceneController?.dispose();socket?.close();document.body.classList.remove('in-room','is-host','is-student','presenting','desk-open');});
document.addEventListener('keydown',event=>{
  if(!room || finished || $('#end-dialog')?.open)return;
  const modal=document.querySelector('.demo-modal[open]'),controller=modal?modalController:sceneController;
  const visibleDemos=(controller?.demos||[]).filter(d=>d.advance&&d.element.checkVisibility({checkVisibilityCSS:true})&&d.element.getBoundingClientRect().height>0);
  const demo=visibleDemos[0];
  const direction=demoKeyDirection(event);
  // Several stepped scenes can share one slide: a finished scene hands the key to the next one, and only the last exit leaves the slide.
  if(demo&&direction){event.preventDefault();const ordered=direction>0?visibleDemos:[...visibleDemos].reverse();let exit=0;for(const d of ordered){exit=d.advance(direction);if(!exit)break;}if(exit){if(modal)closeDemo();navigate(exit);}return;}
  if(demo&&['ArrowLeft','ArrowRight',' '].includes(event.key))return;
  if(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest('input,textarea,select,[contenteditable="true"]') || modal || event.target.closest('.demo-controls,[role=tab],.anatomy-tools'))return;
  if(role==='host' && event.key.toLowerCase()==='p'){event.preventDefault();togglePresentation();return;}
  if(event.key==='Escape' && $('#help-reasons')){$('#help-reasons').hidden=true;$('#check-help').setAttribute('aria-expanded','false');}
  if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();navigate(event.key==='ArrowRight'?1:-1);}
});
reduceMotion.addEventListener('change',()=>{const dialog=document.querySelector('.demo-modal[open]');if(dialog){modalController?.dispose();modalController=mountScenes(dialog,reduceMotion.matches,{role,local:true});}sceneController?.dispose();if($('#slide'))sceneController=mountScenes($('#slide'),reduceMotion.matches,{role,storageKey:code+':'+viewIndex,onControl:send,now:()=>Date.now()+serverOffset});if(viewIndex===room?.index)sceneController?.sync(room);if(reduceMotion.matches)document.querySelectorAll('#slide, #slide *, #slide-counter').forEach(el=>el.getAnimations().forEach(a=>a.finish()));});
try {
  const content=await api(`/api/content${/^\/host\//.test(location.pathname)?'?role=host':''}`);slides=splitSlides(content.markdown,{origin:location.origin,samples:content.samples});
  const path=location.pathname,match=path.match(/^\/(host|c)\/([A-HJ-NP-Z2-9]{6})$/);
  if(path==='/')joinScreen();
  else if(path==='/view')viewerScreen();
  else if(path==='/host')await hostScreen();
  else if(match){
    role=match[1]==='host'?'host':'student';code=match[2];
    await api(`/api/rooms/${code}`);
    if(role==='host' && !(await api('/api/session')).authenticated)location.replace('/host');
    else {
      identity=role==='student'?stored.get(`participant:${code}`):null;
      if(role==='student' && !identity)joinScreen(code);
      else{roomScreen();connect();}
    }
  }else endScreen('페이지를 찾을 수 없어요.');
}catch(error){app.innerHTML=header()+`<main id="main" class="end-screen"><h1>확인해 주세요.</h1><p role="alert">${escapeHTML(error.message)}</p><a href="/" class="button primary">다시 입장하기</a></main>`;}
