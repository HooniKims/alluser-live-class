// Exercise each intentional scroll box instead of excusing it solely by CSS.
// Positions are restored before returning; native wheel coverage is in suite.mjs.
export function scrollAudit(){
 const records=[];
 for(const el of document.querySelectorAll('.slide-scroll,.host-sidebar,.host-notes,.practice-copy pre,.demo-workspace,.demo-instruction')){
  if(!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
  const style=getComputedStyle(el),saved={top:el.scrollTop,left:el.scrollLeft};
  for(const [axis,overflow,max] of [['y',style.overflowY,el.scrollHeight-el.clientHeight],['x',style.overflowX,el.scrollWidth-el.clientWidth]]){
   if(max<=2)continue;
   const property=axis==='y'?'scrollTop':'scrollLeft',allowed=['auto','scroll'].includes(overflow);
   el[property]=max;const end=el[property];el[property]=0;const start=el[property];
   records.push({element:el.className||el.tagName,axis,overflow,max,end,start,reachable:allowed&&Math.abs(end-max)<=2&&Math.abs(start)<=1});
  }
  el.scrollTop=saved.top;el.scrollLeft=saved.left;
 }
 return records;
}
