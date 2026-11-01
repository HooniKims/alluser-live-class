// A boundary belongs to the completed step, not to the next step.
export function stepTimeline(durations) {
  const starts=durations.map((_,i)=>durations.slice(0,i).reduce((a,b)=>a+b,0));
  const length=durations.reduce((a,b)=>a+b,0);
  const indexAt=p=>Math.max(0,Math.min(durations.length-1,starts.findLastIndex(start=>p>=start)));
  const endAt=i=>i===durations.length-1?length:starts[i]+durations[i]-.001;
  const sample=(position,elapsed=0,speed=1)=>Math.min(endAt(indexAt(position)),position+Math.max(0,elapsed)*speed);
  const boundary=(position,direction)=>direction<0&&indexAt(position)===0?-1:direction>0&&indexAt(position)===durations.length-1&&position>=endAt(durations.length-1)-.05?1:0;
  const staticPosition=(position,opening=false)=>opening?length:endAt(indexAt(position));
  return {starts,length,indexAt,endAt,sample,boundary,staticPosition};
}
export function demoKeyDirection(event) {
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.repeat)return 0;
  if(event.target?.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]'))return 0;
  if(event.key===' '&&event.target?.closest('button,a,summary,[role="button"]'))return 0;
  return event.key==='ArrowLeft'?-1:['ArrowRight',' '].includes(event.key)?1:0;
}
