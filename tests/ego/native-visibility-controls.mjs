// The caller owns the pages and class. Fixtures are always removed.
export async function runNativeVisibilityControls({host,foreground,typographyAudit,check,report}){
 const rootSelector='#ego-native-visibility-controls';
 await foreground(host);
 await host.evaluate(()=>{
  if(document.querySelector('#ego-native-visibility-controls'))throw Error('Native visibility control already exists');
  const root=document.createElement('div');root.id='ego-native-visibility-controls';
  Object.assign(root.style,{position:'fixed',top:'8px',left:'8px',width:'280px',zIndex:'2147483647',background:'white',color:'black',font:'20px/26px sans-serif',textAlign:'left',whiteSpace:'normal',wordBreak:'break-all',overflowWrap:'normal'});
  const make=(tag,id,parent=root)=>{const el=document.createElement(tag);el.id=id;Object.assign(el.style,{font:'inherit',lineHeight:'26px',letterSpacing:'normal',textTransform:'none',wordBreak:'break-all',overflowWrap:'normal',whiteSpace:'normal',margin:'0',padding:'0',border:'0'});parent.append(el);return el;};
  const details=make('details','ego-native-details');details.style.width='40px';
  const summary=make('summary','ego-native-summary',details);summary.textContent='Summary.md';
  const body=make('div','ego-native-body',details);body.textContent='AGENTS.md로';
  const hidden=make('div','ego-native-hidden');hidden.style.visibility='hidden';hidden.style.width='40px';
  const restored=make('span','ego-native-restored',hidden);restored.style.visibility='visible';restored.textContent='Restored.md';
  const contentsBox=make('div','ego-native-contents-box');contentsBox.style.width='40px';
  const contents=make('span','ego-native-contents',contentsBox);contents.style.display='contents';contents.textContent='Contents.md';
  const scroll=make('div','ego-native-scroll');Object.assign(scroll.style,{width:'40px',height:'130px',overflow:'auto'});
  const spacer=make('div','ego-native-spacer',scroll);spacer.style.height='5000px';
  const offscreen=make('div','ego-native-offscreen',scroll);offscreen.textContent='Offscreen.md';
  document.body.append(root);
 });
 const observe=()=>host.evaluate(()=>{
  const ids=['ego-native-summary','ego-native-body','ego-native-restored','ego-native-contents','ego-native-offscreen'];
  return {open:document.querySelector('#ego-native-details').open,items:ids.map(id=>{
   const el=document.getElementById(id),r=el.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(el);
   return {id,nativeVisible:el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),display:getComputedStyle(el).display,visibility:getComputedStyle(el).visibility,rect:{top:r.top,bottom:r.bottom,left:r.left,right:r.right},hasRanges:[...range.getClientRects()].some(r=>r.width>0&&r.height>0),outsideViewport:r.top>=innerHeight||r.bottom<=0};
  })};
 });
 try{
  await host.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});
  const closed=await observe(),closedAudit=await host.evaluate(typographyAudit,{rootSelector,includeCoverage:true});
  const item=(record,id)=>record.items.find(x=>x.id===id),fails=(audit,token)=>audit.failures.filter(x=>x.token===token);
  check('native visibility closed details body is not painted',!closed.open&&!item(closed,'ego-native-body').nativeVisible,{closed});
  check('native visibility closed summary remains measured and broken token fails',item(closed,'ego-native-summary').nativeVisible&&fails(closedAudit,'Summary.md').length>0,{closedAudit});
  check('native visibility hidden details content is absent from Range coverage',fails(closedAudit,'AGENTS.md로').length===0&&!closedAudit.coverage.some(x=>x.element.includes('#ego-native-body')),{closedAudit});
  check('native visibility restored descendant remains measured',item(closed,'ego-native-restored').nativeVisible&&fails(closedAudit,'Restored.md').length>0,{closedAudit});
  check('native visibility display contents text remains measured',item(closed,'ego-native-contents').display==='contents'&&item(closed,'ego-native-contents').hasRanges&&fails(closedAudit,'Contents.md').length>0,{closedAudit});
  check('native visibility offscreen scroll text remains measured',item(closed,'ego-native-offscreen').nativeVisible&&item(closed,'ego-native-offscreen').outsideViewport&&fails(closedAudit,'Offscreen.md').length>0,{closedAudit});
  await host.click('#ego-native-details>summary');
  await host.cdp('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true});
  const opened=await observe(),openAudit=await host.evaluate(typographyAudit,{rootSelector,includeCoverage:true});
  check('native visibility real summary click exposes the same broken filename',opened.open&&item(opened,'ego-native-body').nativeVisible&&fails(openAudit,'AGENTS.md로').length>0&&openAudit.coverage.some(x=>x.element.includes('#ego-native-body')&&x.tokensMeasured>0),{opened,openAudit});
  const scrolling=await host.evaluate(()=>{
   const el=document.querySelector('#ego-native-scroll'),text=document.querySelector('#ego-native-offscreen'),saved=el.scrollTop;
   el.scrollTop=el.scrollHeight-el.clientHeight;const r=text.getBoundingClientRect(),port=el.getBoundingClientRect(),end=el.scrollTop;
   const result={max:el.scrollHeight-el.clientHeight,end,intersectsPort:r.bottom>port.top&&r.top<port.bottom};el.scrollTop=saved;return result;
  });
  check('native visibility offscreen control remains reachable by real scroll',scrolling.max>4000&&Math.abs(scrolling.end-scrolling.max)<=1&&scrolling.intersectsPort,scrolling);
  report.nativeVisibilityControls={closed,closedAudit,opened,openAudit,scrolling,checks:8};
  return report.nativeVisibilityControls;
 }finally{await host.evaluate(()=>document.querySelector('#ego-native-visibility-controls')?.remove());}
}
