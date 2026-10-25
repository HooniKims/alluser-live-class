// Small, deliberately limited Markdown renderer. Raw HTML is always text.
import { sceneHTML, folderCard } from './scenes.js';
import { sceneKinds, parseBlock, value } from './block-data.js';
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

export function safeURL(value) {
  return /^(https?:\/\/|\/(?!\/))[^\s<>]*$/i.test(value) && !/[\\\u0000-\u001f]/.test(value) ? escapeHTML(value) : '';
}

export function inline(text) {
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|!\[[^\]]*\]\([^\s)]+\)|\[[^\]]+\]\([^\s)]+\))/g;
  let result = '', last = 0;
  for (const match of text.matchAll(pattern)) {
    result += escapeHTML(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('`')) result += `<code>${escapeHTML(token.slice(1, -1))}</code>`;
    else if (token.startsWith('**')) result += `<strong>${escapeHTML(token.slice(2, -2))}</strong>`;
    else {
      const [, image, label, url] = token.match(/^(!?)\[([^\]]*)\]\(([^)]+)\)$/);
      const safe = safeURL(url);
      result += !safe ? escapeHTML(label) : image
        ? `<img src="${safe}" alt="${escapeHTML(label)}" loading="lazy">`
        : `<a href="${safe}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)}</a>`;
    }
    last = match.index + token.length;
  }
  return result + escapeHTML(text.slice(last));
}

export function resolveSamples(text, origin) {
  let base;try { base = new URL(origin).origin; } catch { return text; }
  if(!/^https?:\/\//.test(base)) return text;
  return text.replace(/\{\{sample:(S\d+)\}\}/g, (_, id) => `${base}/samples/${id}`).replace(/\{\{site:museum\}\}/g, `${base}/museum/`);
}
export function stripNotes(markdown) { return markdown.replace(/^```note:\s*\n[\s\S]*?^```\s*$/gm, ''); }
export function promptHTML(text) {return `<section class="prompt-card"><div class="prompt-heading"><span>복사해서 앱에 붙여넣기</span><button class="copy-prompt" type="button">복사</button></div><pre><code>${escapeHTML(text)}</code></pre></section>`;}
const HELP = {
  '폴더':['폴더 연결이 안 되나요?','폴더 안 파일을 모두 끌어다 첨부해요. 누리집을 못 열면 주소를 다시 붙여 넣어요.','첨부한 파일을 모두 읽고 진행해 줘. 누리집을 못 열면 알려 줘.'],
  '자료':['자료를 읽지 못하나요?','TXT를 내려받아 앱에 첨부해요. 로컬 주소는 외부 앱에서 접근하지 못할 수 있어요.','첨부한 자료를 읽고 제목과 버전부터 알려 줘. 읽을 수 없다면 추측하지 말고 기다려.'],
  '실행':['추가 질문이나 권한 요청이 왔나요?','이번 자료 읽기·파일 생성에 필요한 권한인지 확인해요. 불필요한 전송·연결은 승인하지 않아요.','자료에 없는 정보는 임의로 정하지 말고 [확인 필요]로 남긴 채 가능한 부분을 진행해 줘. 외부 전송·공개는 하지 마.'],
  '파일':['파일이 열리지 않나요?','파일이 있다는 답변만으로 완료하지 말고 직접 열어 봐요.','다운로드하거나 열 수 있는 파일이 실제로 있는지 확인해 줘. 만들 수 없다면 그 사실과 현재 제공 가능한 결과를 구분해 줘.'],
  '스킬':['스킬이 목록에 없나요?','초안만 받은 상태인지 확인하고 @ 메뉴에서 직접 골라요. 안 되면 하단에서 도움을 요청해요.','스킬 초안과 실제 저장 상태를 구분해 알려 줘. 현재 환경에서 선택할 수 있는지 확인하고 남은 조작을 알려 줘.']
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
  for(const line of body.split('\n')) {if(line.startsWith('```')){code=!code;continue;}if(code)continue;const m=line.match(/^(title|steps|samples|outputs|checks|help|folders|site|watch|demo):\s*(.*)$/);if(m)fields[m[1]]=m[2];}
  const list=key=>(fields[key] || '').split('|').map(s=>s.trim()).filter(Boolean);
  const prompts=[...body.matchAll(/```prompt\n([\s\S]*?)\n```/g)].map(m=>promptHTML(m[1])).join('');
  const help=(fields.help || '').split(',').map(s=>s.trim()).filter(s=>HELP[s]).map(s=>{const [title,action,prompt]=HELP[s];return `<div class="help-card"><h4>${title}</h4><p>${action}</p>${promptHTML(prompt)}</div>`;}).join('');
  return `<section class="practice-card" data-completion="${escapeHTML(list('checks').join(' · '))}" data-practice-title="${escapeHTML(fields.title || '실습')}"><div class="practice-top"><span class="eyebrow">지금 할 일</span><h2>${escapeHTML(fields.title || '실습')}</h2>${prompts?'<button type="button" class="quick-copy">지시문 복사</button><button type="button" class="jump-copy">복사 카드로 이동 ↓</button>':''}${options.demos?.[fields.demo]?`<button type="button" class="open-demo" data-demo-id="${escapeHTML(fields.demo)}">시연 다시 보기</button>`:''}<ol class="practice-steps">${list('steps').map((s,i)=>`<li><span>${i+1}</span>${inline(s)}</li>`).join('')}</ol></div><div class="practice-materials"><h3>자료</h3><div class="sample-grid">${(fields.samples || '').split(',').map(s=>sampleCard(s.trim(),options)).join('')}${(fields.folders || '').split(',').map(s=>folderCard(s.trim())).join('')}${fields.site==='museum'?'<a class="site-card" href="/museum/" target="_blank" rel="noopener noreferrer">가상 과학관 누리집 열기 ↗</a>':''}</div></div>${prompts?`<div class="practice-copy"><h3>복사 카드</h3>${prompts}</div>`:''}<div class="practice-bottom"><section><h3>기대 결과</h3><div class="output-chips">${list('outputs').map(s=>`<span>${escapeHTML(s)}</span>`).join('')}</div></section>${list('watch').length?`<fieldset class="practice-watch"><legend>관찰할 거리 <small>이 탭에만 저장돼요</small></legend>${list('watch').map((s,i)=>`<label><input type="checkbox" data-watch="${i}"><span>${inline(s)}</span></label>`).join('')}</fieldset>`:''}<fieldset class="practice-checks"><legend>완료 기준 <small>이 탭에만 저장돼요</small></legend>${list('checks').map((s,i)=>`<label><input type="checkbox" data-check="${i}"><span>${inline(s)}</span></label>`).join('')}</fieldset></div><details class="practice-help"><summary>막혔을 때 · 대응 문장 복사</summary>${help}<p class="practice-follow-tip">아직 실행 중이라면 이전 장에서 마친 뒤 하단 따라가기로 돌아와요.</p></details></section>`;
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
    const outputs=(practice?value(practice,'outputs'):'').split('|').map(s=>s.trim()).filter(Boolean);
    const demo=parseBlock(body);
    stories[id]={skill,outputs,logs:id==='practice1'?logs:(demo.fields.shot || []).map(s=>['행동',s.split('|')[1]?.trim() || s]),report:id==='practice1'?logs.at(-1)?.[1]:'파일을 열어 날짜와 회신 현황을 확인해요.'};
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
  return {title, html:blocks.join('\n'), steps:step, note, scenes:[...markdown.matchAll(/^:::(\w+)\n([\s\S]*?)^:::\s*$/gm)].map(m=>({kind:m[1],data:parseBlock(m[2])}))};
}
