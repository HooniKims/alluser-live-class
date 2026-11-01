// Small, deliberately limited Markdown renderer. Raw HTML is always text.
import { efficiencyHTML } from './round22-markup.js';
import { glossary } from './round22-data.js';
import { sceneHTML, folderCard } from './scenes.js';
import { sceneKinds, parseBlock, value } from './block-data.js';
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

export function safeURL(value) {
  return /^(https?:\/\/|\/(?!\/))[^\s<>]*$/i.test(value) && !/[\\\u0000-\u001f]/.test(value) ? escapeHTML(value) : '';
}

// Keep compound identifiers intact, including a Korean particle attached to a
// filename. Plain words remain plain text; only dots, underscores and hyphens
// inside an identifier create a wrapper. Escape raw slices before adding markup.
const compoundToken = /[\p{L}\p{M}\p{N}]+(?:[_.\-\u2010\u2011][\p{L}\p{M}\p{N}]+)+/gu;
export function flowText(text) {
  return String(text).split('/').map(part=>{
    let result='',last=0;
    for(const match of part.matchAll(compoundToken)) {
      result+=escapeHTML(part.slice(last,match.index));
      result+=`<span class="file-token">${escapeHTML(match[0])}</span>`;
      last=match.index+match[0].length;
    }
    return result+escapeHTML(part.slice(last));
  }).join('/<wbr>');
}
export function inline(text) {
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|!\[[^\]]*\]\([^\s)]+\)|\[[^\]]+\]\([^\s)]+\))/g;
  let result = '', last = 0;
  for (const match of text.matchAll(pattern)) {
    result += flowText(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('`')) result += `<code>${flowText(token.slice(1, -1))}</code>`;
    else if (token.startsWith('**')) result += `<strong>${flowText(token.slice(2, -2))}</strong>`;
    else {
      const [, image, label, url] = token.match(/^(!?)\[([^\]]*)\]\(([^)]+)\)$/);
      const safe = safeURL(url);
      result += !safe ? escapeHTML(label) : image
        ? `<img src="${safe}" alt="${escapeHTML(label)}" loading="lazy">`
        : `<a href="${safe}" target="_blank" rel="noopener noreferrer">${flowText(label)}</a>`;
    }
    last = match.index + token.length;
  }
  return result + flowText(text.slice(last));
}

export function resolveSamples(text, origin) {
  let base;try { base = new URL(origin).origin; } catch { return text; }
  if(!/^https?:\/\//.test(base)) return text;
  return text.replace(/\{\{sample:(S\d+)\}\}/g, (_, id) => `${base}/samples/${id}`).replace(/\{\{site:museum\}\}/g, `${base}/museum/`);
}
export function stripNotes(markdown) { return markdown.replace(/^```note:\s*\n[\s\S]*?^```\s*$/gm, ''); }
export function promptHTML(text) {return `<section class="prompt-card"><div class="prompt-heading"><span>복사해서 앱에 붙여넣기</span><button class="copy-prompt" type="button">복사</button></div><pre><code>${flowText(text)}</code></pre></section>`;}
const HELP = {
  '폴더':['업무 폴더가 안 보이나요?','ZIP을 먼저 풀고 Codex에서 업무 폴더를 열어요. 파일 첨부만으로는 지침·스킬의 로컬 저장을 확인할 수 없어요.','현재 작업 폴더 경로와 inputs에 있는 파일 이름을 알려 줘. 이 폴더에 AGENTS.md와 outputs 파일을 만들 수 있는지 확인해 줘.'],
  '자료':['자료를 읽지 못하나요?','업무 폴더 안 inputs와 START-HERE.md를 확인해요. 실제 학생 자료로 바꾸지 않아요.','inputs 안 자료를 읽고 파일 이름과 버전부터 알려 줘. 읽을 수 없다면 추측하지 말고 알려 줘.'],
  '실행':['추가 질문이나 권한 요청이 왔나요?','이번 자료 읽기·파일 생성에 필요한 권한인지 확인해요. 불필요한 전송·연결은 승인하지 않아요.','자료에 없는 정보는 임의로 정하지 말고 [확인 필요]로 적은 채 가능한 부분을 진행해 줘. 외부 전송·공개는 하지 마.'],
  '파일':['파일이 열리지 않나요?','파일이 있다는 답변만으로 완료하지 말고 직접 열어 봐요.','다운로드하거나 열 수 있는 파일이 실제로 있는지 확인해 줘. 만들 수 없다면 그 사실과 현재 제공 가능한 결과를 구분해 줘.'],
  '스킬':['업무 절차서가 안 보이나요?','저장한 업무 절차서 파일을 직접 확인해요. 새 대화에서 읽게 한 뒤 적용했는지 봐요.','이 업무 폴더에 저장한 회의록 업무 절차서를 찾아 읽어 줘. 없으면 없다고 알려 줘.']
};
export function sampleCard(id, options={}) {
  if(!/^S\d+$/.test(id) || id==='S9') return '';
  const meta=options.samples?.[id] || {}, url=resolveSamples(`{{sample:${id}}}`,options.origin || '');
  const href=safeURL(url) || `/samples/${id}`;
  const notion=typeof meta.notion==='string' && /^https:\/\//.test(meta.notion)?safeURL(meta.notion):'';
  return `<article class="sample-card"><div><span class="sample-id">${id}</span><span class="sample-version">v${escapeHTML(meta.version || '1.0')}</span><span class="sample-badge">가상 자료</span></div><strong>${escapeHTML(meta.title || id+' 자료')}</strong><div class="sample-actions"><a href="${href}" target="_blank" rel="noopener noreferrer">열기 ↗</a><button type="button" class="copy-sample" data-url="${href}">주소 복사</button><a href="/samples/${id}.txt" download>TXT 받기 ↓</a>${notion?`<a href="${notion}" target="_blank" rel="noopener noreferrer">노션에서 보기 ↗</a>`:''}</div></article>`;
}
function practiceHTML(body, options) {
  const fields={};let code=false;
  for(const line of body.split('\n')) {if(line.startsWith('```')){code=!code;continue;}if(code)continue;const m=line.match(/^(title|steps|samples|outputs|checks|help|folders|site|watch|demo|track|id|goal|brief|details|promptLabels):\s*(.*)$/);if(m)fields[m[1]]=m[2];}
  const track=['elementary','secondary'].includes(fields.track)?fields.track:'';
  const list=key=>(fields[key] || '').split('|').map(s=>s.trim()).filter(Boolean);
  const prompts=[...body.matchAll(/```prompt\n([\s\S]*?)\n```/g)].map(m=>promptHTML(m[1])).join('');
  const brief=list('brief');
  const summary=brief.length?`<div class="practice-summary" data-practice-brief><p class="practice-goal">${inline(fields.goal || '')}</p><ol class="brief-list">${brief.map((x,i)=>`<li><span>${i+1}</span>${inline(x)}</li>`).join('')}</ol><div class="brief-copies">${list('promptLabels').map((x,i)=>`<button type="button" class="brief-copy" data-prompt-index="${i}"><span>${eLabel(x)}</span><b>복사 ↗</b></button>`).join('')}</div></div>`:'';
  const conditions=list('details').length?`<section class="practice-details"><h3>세부 조건</h3><ul>${list('details').map(x=>`<li>${inline(x)}</li>`).join('')}</ul></section>`:'';
  const original=brief.length?`<details class="practice-original-prompts"><summary>복사되는 지시문 전문 보기</summary>${prompts}</details>`:'';
  function eLabel(text){return escapeHTML(text);}
  const help=(fields.help || '').split(',').map(s=>s.trim()).filter(s=>HELP[s]).map(s=>{const [title,action,prompt]=HELP[s];return `<div class="help-card"><h4>${title}</h4><p>${action}</p>${promptHTML(prompt)}</div>`;}).join('');
  return `<section class="practice-card" data-track="${track}" data-practice-id="${escapeHTML(fields.id || '')}" data-completion="${escapeHTML(list('checks').join(' · '))}" data-brief="${brief.length>0}" data-practice-title="${escapeHTML(fields.title || '실습')}"><div class="practice-top"><h2>${escapeHTML(fields.title || '실습')}</h2>${prompts&&!brief.length?'<button type="button" class="quick-copy">지시문 복사</button><button type="button" class="jump-copy">복사 카드로 이동 ↓</button>':''}${options.demos?.[fields.demo]?`<button type="button" class="open-demo" data-demo-id="${escapeHTML(fields.demo)}">시연 다시 보기</button>`:''}<ol class="practice-steps">${list('steps').map((s,i)=>`<li><span class="step-number">${i+1}</span><span class="step-text">${inline(s)}</span></li>`).join('')}</ol></div><div class="practice-materials"><h3>자료</h3><div class="sample-grid">${(fields.samples || '').split(',').map(s=>sampleCard(s.trim(),options)).join('')}${(fields.folders || '').split(',').map(s=>folderCard(s.trim())).join('')}${fields.site==='museum'?'<a class="site-card" href="/museum/" target="_blank" rel="noopener noreferrer">가상 과학관 누리집 열기 ↗</a>':''}</div></div>${conditions}${original}${prompts?`<div class="practice-copy">${brief.length?summary:`<h3>복사 카드</h3>${prompts}`}</div>`:''}<div class="practice-bottom"><section><h3>기대 결과</h3><div class="output-chips">${list('outputs').map(s=>`<span>${flowText(s)}</span>`).join('')}</div></section>${list('watch').length?`<fieldset class="practice-watch"><legend>관찰할 거리 <small>이 탭에만 저장돼요</small></legend>${list('watch').map((s,i)=>`<label><input type="checkbox" data-watch="${i}"><span>${inline(s)}</span></label>`).join('')}</fieldset>`:''}<fieldset class="practice-checks"><legend>완료 기준 <small>이 탭에만 저장돼요</small></legend>${list('checks').map((s,i)=>`<label><input type="checkbox" data-check="${i}"><span>${inline(s)}</span></label>`).join('')}</fieldset></div><details class="practice-help"><summary>막혔을 때 · 대응 문장 복사</summary>${help}<p class="practice-follow-tip">실행 중이면 이전 장에서 마치고 ‘따라가기’로 돌아와요.</p></details></section>`;
}

export function splitSlides(markdown, options={}) {
  markdown=resolveSamples(markdown,options.origin || '');
  const slides = [], lines = [];
  let fence = null;
  for (const line of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
    }
    if (!fence && /^\s*---\s*$/.test(line)) { slides.push(lines.join('\n')); lines.length = 0; }
    else lines.push(line);
  }
  slides.push(lines.join('\n'));
  const allBlocks=[...markdown.matchAll(/^:::(\w+)\n([\s\S]*?)^:::\s*$/gm)];
  const demos=Object.fromEntries(allBlocks.filter(m=>m[1]==='demo').map(m=>[value(parseBlock(m[2]),'id'),m[2]]));
  const logs=parseBlock(allBlocks.find(m=>m[1]==='agentlog')?.[2] || '').rows;
  const skill=value(parseBlock(allBlocks.find(m=>m[1]==='skill')?.[2] || ''),'right');
  const stories={};
  for(const [id,body] of Object.entries(demos)){
    const practice=allBlocks.filter(m=>m[1]==='practice').map(m=>parseBlock(m[2])).find(d=>value(d,'demo')===id);
    const demo=parseBlock(body);
    const outputs=(value(demo,'outputs') || (practice?value(practice,'outputs'):'')).split('|').map(s=>s.trim()).filter(Boolean);
    stories[id]={skill:value(demo,'skill') || skill,outputs,logs:id==='practice1'?logs:(demo.fields.shot || []).map(s=>['행동',s.split('|')[1]?.trim() || s]),report:value(demo,'report') || (id==='practice1'?logs.at(-1)?.[1]:'새 입력과 결과를 직접 대조해요.')};
  }
  return slides.filter(s => s.trim()).map(s=>renderSlide(s,{...options,demos,stories}));
}

export function renderSlide(markdown, options={}) {
  let note='';
  markdown=resolveSamples(markdown,options.origin || '').replace(/^```note:\s*\n([\s\S]*?)^```\s*$/gm,(_,text)=>{note=text.trim();return '';});
  const lines = markdown.trim().split('\n');
  let i = 0, step = 0, title = '같이 배우는 시간';
  const blocks = [];
  const block = html => `<div class="slide-block" data-element="e${++step}" data-step="${step}">${html}</div>`;
  const row = line => line.trim().replace(/^\||\|$/g, '').split('|').map(s => s.trim());
  const special = line => !line.trim() || /^(#{1,6}\s|```|~~~|:::|>\s?|[-*]\s|\d+\.\s|\|)/.test(line);
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      if (heading[1].length === 1) {
        title = heading[2].replace(/\*\*/g, '');
        blocks.push(`<h1 data-element="title">${inline(heading[2])}</h1>`);
      } else blocks.push(block(`<h${Math.min(heading[1].length, 4)}>${inline(heading[2])}</h${Math.min(heading[1].length, 4)}>`));
      i++; continue;
    }
    const fence = line.match(/^(`{3,}|~{3,})([\w-]*)\s*$/);
    if (fence) {
      const code = []; i++;
      while (i < lines.length && !new RegExp(`^${fence[1][0]}{${fence[1].length},}\\s*$`).test(lines[i])) code.push(lines[i++]);
      i++;
      const value = escapeHTML(code.join('\n'));
      blocks.push(block(fence[2] === 'prompt'
        ? `<section class="prompt-card"><div class="prompt-heading"><span>붙여 넣고 내 일로 바꿔요</span><button class="copy-prompt" type="button">복사</button></div><pre><code>${value}</code></pre></section>`
        : `<pre class="code-block"><code>${value}</code></pre>`));
      continue;
    }
    if (line===':::practice' || sceneKinds.some(kind=>line===':::'+kind)) {
      const kind = line.slice(3), body = []; i++;
      while (i < lines.length && lines[i] !== ':::') body.push(lines[i++]);
      i++;
      if(kind==='route') continue;
      if(kind==='practice') blocks.push(block(practiceHTML(body.join('\n'),options)));
      else if(kind==='rules' || kind==='findings') {let html=sceneHTML(kind,body.join('\n'),options);html=html.replace(/<(section|article) class="(rule-card|finding-card)">/g,(_,tag,cls)=>`<${tag} class="${cls}" data-element="e${++step}" data-step="${step}">`);if(kind==='findings') html=html.replace('<p class="scene-caption">',`<p class="scene-caption" data-element="e${++step}" data-step="${step}">`);blocks.push(`<div class="slide-block">${html}</div>`);}
      else if(kind!=='flip') blocks.push(block(sceneHTML(kind,body.join('\n'),options)));
      else blocks.push(block(`<section class="motion-scene v5-scene scene-flip" data-scene="flip"><button type="button" class="replay-scene" aria-label="장면 다시 재생">↻ 다시 보기</button><div class="flip-grid">${body.filter(s=>s.includes('|')).map(s => {const [front,back] = row(s); return `<button type="button" class="flip-card" aria-pressed="false"><span class="flip-front"><small>이렇게 생각했나요?</small>${inline(front)}</span><span class="flip-back" hidden><small>이렇게 이해해요</small>${inline(back || '')}</span><span class="flip-hint">눌러서 바로잡기 ↗</span></button>`;}).join('')}</div></section>`));
      continue;
    }
    if (line.startsWith('|') && /^\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i+1] || '')) {
      const headers = row(line); i+=2;
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(row(lines[i++]));
      blocks.push(block(`<div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th scope="col">${inline(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${headers.map((_,j)=>`<td>${inline(r[j] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`));
      continue;
    }
    if (/^([-*]|\d+\.)\s/.test(line)) {
      const ordered = /^\d/.test(line), items = [];
      while (i < lines.length && /^([-*]|\d+\.)\s/.test(lines[i])) {
        items.push(`<li data-element="e${++step}" data-step="${step}">${inline(lines[i++].replace(/^([-*]|\d+\.)\s/, ''))}</li>`);
      }
      blocks.push(`<${ordered?'ol':'ul'} class="slide-list">${items.join('')}</${ordered?'ol':'ul'}>`); continue;
    }
    if (/^>/.test(line)) {
      const quote=[];
      while (i<lines.length && /^>/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/,''));
      blocks.push(block(`<blockquote>${inline(quote.join(' '))}</blockquote>`)); continue;
    }
    const paragraph=[line]; i++;
    while (i<lines.length && !special(lines[i])) paragraph.push(lines[i++]);
    blocks.push(block(`<p>${inline(paragraph.join(' '))}</p>`));
  }
  const routeMatch=markdown.match(/^:::route\nstage: ([1-4])\nnow: (.+)\n:::/m);
  const stage=Number(routeMatch?.[1]);
  if(stage){
    const now=routeMatch?.[2] || '';
    const route=`<aside class="lesson-route" data-scene="route" aria-label="오늘의 네 단계"><ol>${['책상 내드리기','안내서 드리기','일 시키기','절차서로 저장'].map((label,i)=>`<li ${i+1===stage?'aria-current="step"':''}><span>${i+1}</span>${label}</li>`).join('')}</ol><p>${inline(now)}</p></aside>`;
    blocks.splice(1,0,route);
    if(markdown.includes(':::practice'))blocks.splice(2,0,`<details class="lesson-glossary"><summary>책상 위 단어장 · 필요할 때 펼쳐요</summary><dl>${glossary.map(([name,original,metaphor])=>`<div><dt>${inline(name)}<small>(${inline(original)})</small></dt><dd>${inline(metaphor)}</dd></div>`).join('')}</dl></details>`);
  }
  if(/id: (A|reuse|skill)\n/.test(markdown))blocks.push(`<details class="practice-time-record"><summary>처음 / 다시 쓴 시간 기록 · 이 탭에만 남아요</summary>${efficiencyHTML()}</details>`);
  return {title, html:blocks.join('\n'), steps:step, note, scenes:[...markdown.matchAll(/^:::(\w+)\n([\s\S]*?)^:::\s*$/gm)].map(m=>({kind:m[1],data:parseBlock(m[2])}))};
}
