// Self-contained browser callback. Text-node offsets, not guessed font widths,
// determine whether one authored token occupies more than one rendered line.
export function typographyAudit({rootSelector='body',includeCoverage=false}={}){
 const root=document.querySelector(rootSelector);
 if(!root)return {failures:[{kind:'missing-typography-root',rootSelector}],tokensMeasured:0,pseudoTokens:0,flowRuns:0,textNodes:0};
 const styles=new WeakMap(),visibility=new WeakMap(),subtrees=new WeakMap(),pseudoNodes=[];
 const style=el=>{if(!styles.has(el))styles.set(el,getComputedStyle(el));return styles.get(el);};
 const traversable=el=>{
  if(subtrees.has(el))return subtrees.get(el);
  let value=!el.closest('script,style,template,noscript,.sr-only,.reveal-pending')&&!(el.closest('.skip-link')&&!el.closest('.skip-link').matches(':focus'));
  for(let p=el;value&&p;p=p.parentElement){const s=style(p);if(s.display==='none'||s.contentVisibility==='hidden'||Number(s.opacity)<=0||s.clipPath==='inset(50%)'||s.clip==='rect(0px, 0px, 0px, 0px)')value=false;}
  subtrees.set(el,value);return value;
 };
 const nativeVisible=el=>{
  // A closed native details subtree can have phantom Range boxes even when
  // every authored ancestor reports display:block/content-visibility:visible.
  // Its first summary is still painted. Do not replace this with viewport
  // bounds: offscreen text in an intentional scroll area remains auditable.
  for(let p=el;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open){
   const summary=[...p.children].find(child=>child.tagName==='SUMMARY');
   if(!summary||(summary!==el&&!summary.contains(el)))return false;
  }
  // display:contents has no principal box, but its direct text is rendered.
  // Check the nearest box's native rendering state and the text parent's own
  // CSS visibility separately, allowing a child to restore visibility.
  let box=el;while(box&&style(box).display==='contents')box=box.parentElement;
  return !!box?.checkVisibility({checkOpacity:true,checkVisibilityCSS:false});
 };
 const visible=el=>{
  if(visibility.has(el))return visibility.get(el);
  const own=style(el),value=traversable(el)&&own.visibility!=='hidden'&&own.visibility!=='collapse'&&nativeVisible(el);
  visibility.set(el,value);return value;
 };
 const describe=el=>el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+((el.getAttribute('class')||'').trim()?'.'+el.getAttribute('class').trim().split(/\s+/).join('.'):'');
 const round=n=>Math.round(n*100)/100;
 const plainRect=r=>({left:round(r.left),top:round(r.top),right:round(r.right),bottom:round(r.bottom),width:round(r.width),height:round(r.height)});
 // Adjacent inline nodes remain one text stream: <strong>AGENTS.</strong>md
 // is one token. Actual blocks, controls, BR and source whitespace separate it.
 const boundary=el=>{
  if(el===root)return false;
  if(['BUTTON','INPUT','SELECT','TEXTAREA','HR','RT','RP'].includes(el.tagName))return true;
  const d=style(el).display;
  return d!=='contents'&&!d.startsWith('inline')&&d!=='ruby'&&d!=='ruby-base'&&d!=='ruby-text';
 };
 const runs=[];let current=null,textNodes=0;
 const flush=()=>{if(current?.text)runs.push(current);current=null;};
 const add=(node,owner)=>{
  if(!node.data||!visible(node.parentElement))return;
  if(current&&current.owner!==owner)flush();
  if(!current)current={owner,text:'',parts:[]};
  current.parts.push({node,start:current.text.length,end:current.text.length+node.data.length});current.text+=node.data;textNodes++;
 };
 const walk=(el,owner)=>{
  // visibility can be restored by a child; unlike display:none it does not
  // make the entire subtree unmeasurable.
  if(!traversable(el))return;
  if(el.tagName==='BR'){flush();return;}
  if(el.tagName==='WBR')return; // A discretionary break inside a token is still audited.
  const split=boundary(el);if(split)flush();
  const nextOwner=split?el:owner;
  for(const child of el.childNodes){if(child.nodeType===Node.TEXT_NODE)add(child,nextOwner);else if(child.nodeType===Node.ELEMENT_NODE)walk(child,nextOwner);}
  if(split)flush();
 };
 // Range cannot select pseudo text. Materialize only the existing empty
 // composer placeholder, copying its actual typography; :empty removes the
 // original pseudo during measurement. Every temporary span is removed below.
 try{
  for(const el of root.querySelectorAll('.demo-typed:empty')){
   if(!visible(el))continue;
   const ps=getComputedStyle(el,'::before'),text=el.dataset.placeholder||'';
   if(!text||ps.content==='none'||ps.content==='normal'||ps.display==='none'||ps.visibility==='hidden'||Number(ps.opacity)<=0)continue;
   const span=document.createElement('span');span.dataset.egoTypographyPseudo='before';span.textContent=text;
   for(const property of ['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','wordSpacing','whiteSpace','wordBreak','overflowWrap','hyphens','textTransform','color'])span.style[property]=ps[property];
   el.append(span);pseudoNodes.push(span);
  }
  walk(root,root);flush();
  const range=document.createRange(),failures=[];
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  const graphemes=text=>segmenter?[...segmenter.segment(text)].map(x=>({text:x.segment,index:x.index})):(()=>{let index=0;return Array.from(text,c=>{const item={text:c,index};index+=c.length;return item;});})();
  // Text-only ranges avoid ancestor inline-block rectangles that can span
  // several lines and falsely merge them. No viewport clipping is applied:
  // text in an intentional scroll area must also keep every word intact.
  const rectsFor=(run,start,end)=>{
   const rects=[];
   for(const part of run.parts){
    if(part.end<=start)continue;if(part.start>=end)break;
    range.setStart(part.node,Math.max(0,start-part.start));range.setEnd(part.node,Math.min(part.node.data.length,end-part.start));
    for(const r of range.getClientRects())if(r.width>.1&&r.height>.1)rects.push(r);
   }
   return rects;
  };
  // A wrap both moves into another line band and resets inline progress.
  // Inline progress avoids treating superscripts or differently sized spans
  // as new lines; the reset still detects even very tight, overlapping lines.
  const resets=(previous,next,vertical,rtl)=>{
   const cross=Math.abs((vertical?next.left:next.top)-(vertical?previous.left:previous.top));
   if(cross<=1)return false;
   if(vertical)return next.top<previous.bottom-1;
   return rtl?next.right>previous.left+1:next.left<previous.right-1;
  };
  const splitLines=(rects,vertical,rtl)=>{
   const lines=[];let previous=null;
   for(const r of rects){if(!lines.length||previous&&resets(previous,r,vertical,rtl))lines.push([]);lines.at(-1).push(r);previous=r;}
   return lines;
  };
  let tokensMeasured=0,pseudoTokens=0,candidateTokens=0;const coverage=[];
  for(const run of runs){
   const vertical=/^vertical|^sideways/.test(style(run.owner).writingMode),rtl=style(run.owner).direction==='rtl';let runTokens=0;
   // Unicode words and filenames are semantic units. Slash, middle dot,
   // comma and other punctuation delimit units; internal filename periods,
   // hyphens and attached Korean particles remain in the same unit. WBR
   // creates no semantic boundary, so AGENTS.<wbr>md still fails if split.
   for(const match of run.text.matchAll(/\.?[\p{L}\p{M}\p{N}_]+(?:[.\-\u2010\u2011][\p{L}\p{M}\p{N}_]+)*/gu)){
    const token=match[0],start=match.index,end=start+token.length;
    if(!/[\p{L}\p{N}]/u.test(token))continue;
    const glyphs=graphemes(token);if(glyphs.length<2)continue;
    const rects=rectsFor(run,start,end);if(!rects.length)continue;
    tokensMeasured++;runTokens++;
    const parts=run.parts.filter(p=>p.start<end&&p.end>start),pseudo=parts.some(p=>p.node.parentElement.closest('[data-ego-typography-pseudo]'));
    if(pseudo)pseudoTokens++;
    // Full-line fragments may start farther right when centered, so do not
    // require an inline reset until individual grapheme boxes are available.
    const candidate=rects.some((r,i)=>i>0&&Math.abs((vertical?r.left:r.top)-(vertical?rects[i-1].left:rects[i-1].top))>1);if(!candidate)continue;
    candidateTokens++;
    const glyphRects=[];
    for(const glyph of glyphs)glyphRects.push(...rectsFor(run,start+glyph.index,start+glyph.index+glyph.text.length));
    // The visible bidi run can differ from its owner's direction (for
    // example an English filename inside a right-to-left wrapper). Prefer
    // actual same-band glyph advance, with strong script as the fallback
    // when a very narrow control puts just one glyph on each line.
    let tokenRtl=rtl;
    if(!vertical){
     const advance=glyphRects.slice(1).map((r,i)=>({r,previous:glyphRects[i]})).find(({r,previous})=>Math.abs(r.top-previous.top)<=1&&Math.abs((r.left+r.right)-(previous.left+previous.right))>2);
     if(advance)tokenRtl=(advance.r.left+advance.r.right)<(advance.previous.left+advance.previous.right);
     else if(/[\p{Script=Latin}\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Cyrillic}\p{Script=Greek}0-9]/u.test(token))tokenRtl=false;
     else if(/[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(token))tokenRtl=true;
    }
    const lines=splitLines(glyphRects,vertical,tokenRtl);if(lines.length<2)continue;
    failures.push({kind:'token-split-across-lines',token,element:describe(run.owner),pseudo,lineCount:lines.length,textNodeParts:parts.length,writingMode:style(run.owner).writingMode,inlineDirection:vertical?'down':tokenRtl?'rtl':'ltr',
     lines:lines.map(line=>({bounds:plainRect({left:Math.min(...line.map(r=>r.left)),top:Math.min(...line.map(r=>r.top)),right:Math.max(...line.map(r=>r.right)),bottom:Math.max(...line.map(r=>r.bottom)),width:Math.max(...line.map(r=>r.right))-Math.min(...line.map(r=>r.left)),height:Math.max(...line.map(r=>r.bottom))-Math.min(...line.map(r=>r.top))})}))});
   }
   if(includeCoverage&&runTokens)coverage.push({element:describe(run.owner),tokensMeasured:runTokens});
  }
  return {failures,tokensMeasured,pseudoTokens,flowRuns:runs.length,textNodes,candidateTokens,...(includeCoverage?{coverage}:{})};
 }finally{for(const el of pseudoNodes)el.remove();}
}

// Exercise real wrapping behavior. These known-width fixtures test the output
// of the Range detector, rather than asserting an implementation detail.
export async function runTypographyControls({host,foreground,stable,check,report}){
 await foreground(host);
 const fixtureIds=await host.evaluate(()=>{
  if(document.querySelector('#ego-typography-controls'))throw Error('Typography control fixture already exists');
  const box=document.createElement('div');box.id='ego-typography-controls';
  Object.assign(box.style,{position:'fixed',left:'8px',top:'8px',width:'290px',padding:'8px',zIndex:'2147483647',background:'white',color:'black',fontFamily:'sans-serif',fontSize:'20px',lineHeight:'30px',textAlign:'left'});
  const make=(id,width,whiteSpace,wordBreak)=>{const el=document.createElement('div');el.id=id;Object.assign(el.style,{display:'block',width,margin:'4px 0',padding:'0',border:'0',fontFamily:'sans-serif',fontSize:'20px',lineHeight:'30px',whiteSpace,wordBreak,overflowWrap:'normal',overflow:'visible',letterSpacing:'normal',textTransform:'none'});box.append(el);return el;};
  make('ego-typo-korean','24px','normal','break-all').textContent='중간줄바꿈검출';
  const tight=make('ego-typo-tight','20px','normal','break-all');tight.style.lineHeight='8px';tight.style.textAlign='center';tight.textContent='Wi';
  const file=make('ego-typo-file','44px','normal','break-all'),strong=document.createElement('strong');file.style.textAlign='center';file.style.direction='rtl';strong.textContent='AGENTS.';strong.style.font='inherit';file.append(strong,document.createTextNode('md'));
  const broken=make('ego-typo-file-wbr','100px','normal','normal');broken.append(document.createTextNode('AGENTS.m'),document.createElement('wbr'),document.createTextNode('d로'));
  make('ego-typo-nowrap','44px','nowrap','normal').textContent='AGENTS.md';
  const scroll=make('ego-typo-scroll','44px','nowrap','normal');scroll.style.overflowX='auto';scroll.textContent='questions.md';
  const spaced=make('ego-typo-space','48px','normal','keep-all');spaced.textContent='단어 사이';
  const explicit=make('ego-typo-br','100px','normal','keep-all');explicit.append(document.createTextNode('서로'),document.createElement('br'),document.createTextNode('다른'));
  const baseline=make('ego-typo-baseline','260px','nowrap','normal'),large=document.createElement('span'),small=document.createElement('span');large.textContent='AGENTS.';large.style.fontSize='28px';small.textContent='md';small.style.fontSize='14px';baseline.append(large,small);
  const raised=make('ego-typo-raised','260px','nowrap','normal'),normal=document.createElement('span'),up=document.createElement('span');normal.textContent='AGENTS.';up.textContent='md';up.style.verticalAlign='16px';raised.append(normal,up);
  const path=make('ego-typo-path','176px','normal','keep-all');
  for(const [index,segment] of ['.agents','skills','secondary-lesson','SKILL.md를'].entries()){const part=document.createElement('span');part.style.whiteSpace='nowrap';part.textContent=segment;path.append(part);if(index<3)path.append(document.createTextNode('/'),document.createElement('wbr'));}
  const listed=make('ego-typo-delimiters','60px','normal','keep-all');
  for(const [index,segment] of ['원문','숫자','빠진'].entries()){listed.append(document.createTextNode(segment));if(index<2)listed.append(document.createTextNode(index===0?'·':','),document.createElement('wbr'));}
  document.body.append(box);return [...box.children].map(el=>el.id);
 });
 try{
  if(stable)await stable(host);
  const audit=await host.evaluate(typographyAudit,{rootSelector:'#ego-typography-controls',includeCoverage:true}),forId=id=>audit.failures.filter(x=>x.element.includes('#'+id));
  check('typography negative control detects Korean mid-word wrap',forId('ego-typo-korean').some(x=>x.token==='중간줄바꿈검출'&&x.lineCount>1));
  check('typography negative control detects tight centered overlapping line boxes',forId('ego-typo-tight').some(x=>x.token==='Wi'&&x.lineCount>1));
  check('typography negative control detects filename across inline nodes',forId('ego-typo-file').some(x=>x.token==='AGENTS.md'&&x.textNodeParts===2&&x.lineCount>1));
  check('typography negative control detects filename WBR and attached particle',forId('ego-typo-file-wbr').some(x=>x.token==='AGENTS.md로'&&x.textNodeParts===2&&x.lineCount>1));
  for(const id of ['ego-typo-nowrap','ego-typo-scroll','ego-typo-space','ego-typo-br','ego-typo-baseline','ego-typo-raised','ego-typo-path','ego-typo-delimiters'])check('typography positive control permits intact words',forId(id).length===0,{fixture:id});
  const delimiterWraps=await host.evaluate(()=>['ego-typo-path','ego-typo-delimiters'].map(id=>{const el=document.getElementById(id),range=document.createRange();range.selectNodeContents(el);const tops=[...range.getClientRects()].filter(r=>r.width>.5&&r.height>.5).map(r=>Math.round(r.top));return {id,lines:new Set(tops).size,width:el.clientWidth,content:el.scrollWidth};}));
  check('typography delimiter controls actually wrap between intact units',delimiterWraps.every(x=>x.lines>1&&x.content<=x.width+1),{delimiterWraps});
  const scrolling=await host.evaluate(()=>{const el=document.querySelector('#ego-typo-scroll'),before=el.scrollLeft;el.scrollLeft=el.scrollWidth-el.clientWidth;const after=el.scrollLeft;el.scrollLeft=before;return {width:el.clientWidth,content:el.scrollWidth,after};});
  check('typography scroll control contains an unbroken reachable filename',scrolling.content>scrolling.width&&scrolling.after>0,scrolling);
  check('typography controls all contain measurable text',fixtureIds.every(id=>audit.coverage.some(flow=>flow.element.includes('#'+id)&&flow.tokensMeasured>0)),{tokensMeasured:audit.tokensMeasured,fixtures:fixtureIds.length,coverage:audit.coverage});
  report.typographyControls={fixtures:fixtureIds,audit,scrolling,delimiterWraps};
 }finally{await host.evaluate(()=>document.querySelector('#ego-typography-controls')?.remove());}
}
